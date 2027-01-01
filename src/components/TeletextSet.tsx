"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MelodyPlayer } from "@/lib/audio/synthesizer";
import { HOME_PAGE, isOnAir, neighbourPage, ON_AIR, parsePageNumber } from "@/lib/pages/directory";
import { unavailable } from "@/lib/pages/shared";
import { definePage, SubpageBuilder } from "@/lib/teletext/builder";
import { isMosaic } from "@/lib/teletext/font";
import { CRT_MODES, CRTEffectMode, TeletextPage } from "@/types/teletext";
import Remote, { CRT_LABELS } from "./Remote";
import Screen from "./Screen";

const CAROUSEL_STEP_MS = 28;
/** Pages that pass by before a requested page comes round. */
const CAROUSEL_LEAD = 20;
const SUBPAGE_MS = 15_000;
const DIGIT_TIMEOUT_MS = 4_000;
const COLOR_KEYS = ["k", "y", "s", "m"];

const HOME_LINKS = [
  { label: "Ana sayfa", page: HOME_PAGE },
  { label: "Haberler", page: 101 },
  { label: "Spor", page: 300 },
  { label: "Yardım", page: 899 },
];

function missingPage(number: number): TeletextPage {
  const page = new SubpageBuilder()
    .center(9, `SAYFA ${number}`, "yellow", { double: true })
    .center(12, "Bu sayfa yayında değil", "white")
    .center(14, "Ana sayfa için 100'ü tuşlayın", "cyan");
  return definePage(number, `Sayfa ${number} yayında değil`, page, HOME_LINKS);
}

function offlinePage(number: number): TeletextPage {
  return definePage(number, "Yayın alınamıyor", unavailable(new SubpageBuilder()), HOME_LINKS);
}

/* The CRT setting lives in localStorage, with a fallback when that is blocked. */
const CRT_KEY = "crtEffect";
const crtListeners = new Set<() => void>();
let crtFallback: CRTEffectMode = "full";

function readCrtMode(): CRTEffectMode {
  try {
    const saved = localStorage.getItem(CRT_KEY);
    return CRT_MODES.find((mode) => mode === saved) ?? crtFallback;
  } catch {
    return crtFallback;
  }
}

function nextCrtMode(): void {
  const next = CRT_MODES[(CRT_MODES.indexOf(readCrtMode()) + 1) % CRT_MODES.length];
  crtFallback = next;
  try {
    localStorage.setItem(CRT_KEY, next);
  } catch {
    // Private mode: the choice lasts until the page is closed.
  }
  crtListeners.forEach((listener) => listener());
}

function subscribeCrt(listener: () => void): () => void {
  crtListeners.add(listener);
  return () => crtListeners.delete(listener);
}

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    useCallback(
      (listener) => {
        const media = window.matchMedia(query);
        media.addEventListener("change", listener);
        return () => media.removeEventListener("change", listener);
      },
      [query],
    ),
    () => window.matchMedia(query).matches,
    () => false,
  );
}

function plainLines(page: TeletextPage): string[] {
  return page.subpages.flatMap((subpage) =>
    subpage.rows
      .map(({ spans }) =>
        spans
          .map((span) => span.text)
          .filter((text) => !isMosaic(text))
          .join(" ")
          .trim(),
      )
      .filter(Boolean),
  );
}

interface TeletextSetProps {
  number: number;
  /** Null when the requested page is not on air. */
  initialPage: TeletextPage | null;
}

export default function TeletextSet({ number, initialPage }: TeletextSetProps) {
  const target = parsePageNumber(usePathname()) ?? number;
  const [page, setPage] = useState<TeletextPage>(() => initialPage ?? missingPage(number));
  const [subpage, setSubpage] = useState(0);
  const [digits, showDigits] = useState("");
  const [held, setHeld] = useState(false);
  const [remoteOpen, setRemoteOpen] = useState(false);
  const mode = useSyncExternalStore(subscribeCrt, readCrtMode, () => "full" as const);
  const compact = useMediaQuery("(max-aspect-ratio: 4/5)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  // Keys can arrive faster than React renders, so the ref is what counts.
  const entered = useRef("");
  const setDigits = useCallback((value: string) => {
    entered.current = value;
    showDigits(value);
  }, []);

  const carousel = useRef(number);
  const player = useRef<MelodyPlayer | null>(null);
  const isPlaying = useRef(false);
  const searching = page.number !== target;

  const stopMelody = useCallback(() => {
    isPlaying.current = false;
    player.current?.stop();
  }, []);

  useEffect(() => () => player.current?.dispose(), []);

  const navigate = useCallback(
    (next: number) => {
      setDigits("");
      if (next !== target) {
        window.history.pushState(null, "", `/${next}`);
        return;
      }
      if (!page.melody || page.number !== next) return;
      if (isPlaying.current) {
        stopMelody();
        return;
      }
      isPlaying.current = true;
      player.current ??= new MelodyPlayer();
      void player.current.play(page.melody.notes, page.melody.tempo).then(() => {
        isPlaying.current = false;
      });
    },
    [page, setDigits, stopMelody, target],
  );

  // Wait for the requested page to come round in the broadcast.
  useEffect(() => {
    if (page.number === target) {
      carousel.current = target;
      return;
    }
    stopMelody();
    const controller = new AbortController();
    let arrived: TeletextPage | null = null;
    fetch(`/api/pages/${target}`, { signal: controller.signal })
      .then(async (response) => {
        if (response.status === 404) arrived = missingPage(target);
        else if (response.ok) arrived = (await response.json()) as TeletextPage;
        else throw new Error(`HTTP ${response.status}`);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(`Page ${target}:`, error);
        arrived = offlinePage(target);
      });

    const known = isOnAir(target);
    const length = ON_AIR.length;
    let position = known ? ON_AIR.indexOf(target) - CAROUSEL_LEAD + length : 0;
    let steps = 0;
    const timer = setInterval(() => {
      position += 1;
      steps += 1;
      const passing = ON_AIR[position % length];
      carousel.current = passing;
      const caught = known ? passing === target || steps > length : steps >= length;
      if (!arrived || !caught) return;
      clearInterval(timer);
      carousel.current = target;
      setSubpage(0);
      setHeld(false);
      setPage(arrived);
    }, CAROUSEL_STEP_MS);

    return () => {
      controller.abort();
      clearInterval(timer);
    };
  }, [page.number, stopMelody, target]);

  // Subpages take turns until the viewer holds one.
  const count = page.subpages.length;
  useEffect(() => {
    if (count < 2 || held || searching || reducedMotion) return;
    const timer = setTimeout(() => setSubpage((index) => (index + 1) % count), SUBPAGE_MS);
    return () => clearTimeout(timer);
  }, [count, held, reducedMotion, searching, subpage, page]);

  useEffect(() => {
    if (!digits) return;
    const timer = setTimeout(() => setDigits(""), DIGIT_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [digits, setDigits]);

  const enterDigit = useCallback(
    (digit: string) => {
      // Magazines run from 1 to 8, so no page starts with another digit.
      if (!entered.current && !/[1-8]/.test(digit)) return;
      const request = entered.current + digit;
      if (request.length < 3) setDigits(request);
      else navigate(Number(request));
    },
    [navigate, setDigits],
  );

  const stepSubpage = useCallback(
    (step: 1 | -1) => {
      if (count < 2) return;
      setHeld(true);
      setSubpage((index) => (index + step + count) % count);
    },
    [count],
  );

  const stepPage = useCallback(
    (step: 1 | -1) => navigate(neighbourPage(target, step)),
    [navigate, target],
  );

  const cancel = useCallback(() => {
    setDigits("");
    if (searching) window.history.replaceState(null, "", `/${page.number}`);
  }, [page.number, searching, setDigits]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = event.key.toLocaleLowerCase("tr");
      const color = COLOR_KEYS.indexOf(key);
      if (/^\d$/.test(key)) enterDigit(key);
      else if (key === "arrowright") stepSubpage(1);
      else if (key === "arrowleft") stepSubpage(-1);
      else if (key === "arrowup") stepPage(1);
      else if (key === "arrowdown") stepPage(-1);
      else if (key === "escape") cancel();
      else if (key === "c") nextCrtMode();
      else if (key === " " && !(event.target instanceof HTMLButtonElement)) setHeld((value) => !value);
      else if (color >= 0 && page.fastText[color]) navigate(page.fastText[color].page);
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cancel, enterDigit, navigate, page, stepPage, stepSubpage]);

  useEffect(() => {
    document.title = `${page.number} ${page.title} - TELEGÜN`;
  }, [page]);

  return (
    <main className="set" data-mode={mode} data-remote={remoteOpen ? "open" : "closed"}>
      <Screen
        page={page}
        subpage={subpage}
        request={`P${digits ? digits.padEnd(3, "-") : target}`}
        carousel={carousel}
        searching={searching}
        mode={mode}
        compact={compact}
        onNavigate={navigate}
      />
      <article className="visually-hidden" aria-live="polite">
        <h1>
          Sayfa {page.number}: {page.title}
        </h1>
        {plainLines(page).map((line, index) => (
          <p key={index}>{line}</p>
        ))}
      </article>
      <Remote
        fastText={page.fastText}
        subpages={count}
        held={held}
        mode={mode}
        onDigit={enterDigit}
        onNavigate={navigate}
        onSubpage={stepSubpage}
        onPageStep={stepPage}
        onHold={() => setHeld((value) => !value)}
        onCrt={nextCrtMode}
      />
      <div className="cabinet">
        <button type="button" onClick={nextCrtMode}>
          CRT {CRT_LABELS[mode]}
        </button>
        <button type="button" aria-pressed={remoteOpen} onClick={() => setRemoteOpen((open) => !open)}>
          KUMANDA
        </button>
      </div>
    </main>
  );
}
