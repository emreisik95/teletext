"use client";

import { MouseEvent, useEffect, useLayoutEffect, useRef } from "react";
import { CrtRenderer, project } from "@/lib/crt/renderer";
import {
  clearFrame,
  createFrame,
  drawRow,
  FASTTEXT_ROW,
  FASTTEXT_WIDTH,
  fastTextSpans,
  headerSpans,
  TEXT_H,
  TEXT_W,
} from "@/lib/teletext/raster";
import {
  CRTEffectMode,
  FASTTEXT_COLORS,
  GRID_COLS,
  GRID_ROWS,
  PageLink,
  TeletextPage,
} from "@/types/teletext";

/** The teletext area fills this much less than the tube, as on a real set. */
const TV_BORDER = [592 / 480, 546 / 500] as const;
/** Small screens give up most of the border for larger characters. */
const COMPACT_BORDER = [1.05, 1.04] as const;

const FLASH_PERIOD_MS = 1000;
const POWER_ON_MS = 900;
const IDLE_FRAME_MS = 1000 / 30;
/** Rows a decoder fills per frame when a new page comes in. */
const ROWS_PER_FRAME = 6;
const MAX_CANVAS_WIDTH = 2600;

interface ScreenProps {
  page: TeletextPage;
  subpage: number;
  request: string;
  /** Page number shown by the rolling header; read on every frame. */
  carousel: { readonly current: number };
  searching: boolean;
  mode: CRTEffectMode;
  compact: boolean;
  onNavigate: (page: number) => void;
}

export default function Screen(props: ScreenProps) {
  const { page, subpage, mode, compact, onNavigate } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);

  useLayoutEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const frame = createFrame();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const startedAt = performance.now();
    let crt = CrtRenderer.create(canvas);
    const flat = crt ? null : canvas.getContext("2d");
    let scale = 1;
    let request = 0;
    let lastRender = -Infinity;
    let drawn = "";
    let drawnPage: TeletextPage | null = null;
    let drawnSubpage = -1;
    let drawnLook = "";
    let revealed = GRID_ROWS;
    let afterglowUntil = 0;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width === 0) return;
      const density = window.devicePixelRatio || 1;
      // Scan lines need a few pixels each, so low density screens supersample.
      const wanted = density < 1.75 ? density * 2 : density;
      scale = Math.min(wanted, MAX_CANVAS_WIDTH / width);
      canvas.width = crt ? Math.round(width * scale) : TEXT_W;
      canvas.height = crt ? Math.round(height * scale) : TEXT_H;
      drawnLook = "";
    };

    const paint = (now: number): boolean => {
      const state = latest.current;
      const still = reducedMotion.matches;
      const content = state.page.subpages[state.subpage] ?? state.page.subpages[0];
      if (state.page !== drawnPage || state.subpage !== drawnSubpage) {
        revealed = drawnPage === null || still ? GRID_ROWS : 0;
        drawnPage = state.page;
        drawnSubpage = state.subpage;
      }
      const revealing = revealed < GRID_ROWS;
      if (revealing) revealed = Math.min(GRID_ROWS, revealed + ROWS_PER_FRAME);

      const date = new Date();
      const flashOn = still || date.getTime() % FLASH_PERIOD_MS < FLASH_PERIOD_MS * 0.66;
      const key = [
        state.request,
        state.carousel.current,
        state.searching,
        Math.floor(date.getTime() / 1000),
        flashOn,
        revealed,
        state.subpage,
      ].join();
      if (key === drawn && !revealing) return false;
      drawn = key;

      clearFrame(frame);
      drawRow(
        frame,
        0,
        headerSpans({
          request: state.request,
          carousel: state.carousel.current,
          searching: state.searching,
          now: date,
        }),
      );
      for (const { row, spans } of content.rows) {
        if (row <= revealed) drawRow(frame, row, spans, flashOn);
      }
      if (revealed >= FASTTEXT_ROW) drawRow(frame, FASTTEXT_ROW, fastTextSpans(state.page.fastText));
      if (crt) crt.upload(frame);
      else flat?.putImageData(new ImageData(new Uint8ClampedArray(frame), TEXT_W, TEXT_H), 0, 0);
      afterglowUntil = now + 300;
      return true;
    };

    const tick = (now: number) => {
      request = requestAnimationFrame(tick);
      const state = latest.current;
      const still = reducedMotion.matches;
      const power = still ? 1 : Math.min(1, (now - startedAt) / POWER_ON_MS);
      const busy = power < 1 || now < afterglowUntil;
      if (!busy && now - lastRender < IDLE_FRAME_MS - 2) return;

      const changed = paint(now);
      const look = `${state.mode}${state.compact}`;
      const alive = state.mode === "full" && !still;
      if (!crt || (!changed && !busy && !alive && look === drawnLook)) return;
      drawnLook = look;
      lastRender = now;
      crt.render({
        mode: state.mode,
        geometry: { border: state.compact ? COMPACT_BORDER : TV_BORDER },
        scale,
        time: now / 1000,
        power,
        still,
      });
    };

    const onLost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(request);
    };
    const onRestored = () => {
      crt = CrtRenderer.create(canvas);
      drawn = "";
      request = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    request = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(request);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      crt?.dispose();
    };
  }, []);

  const border = compact ? COMPACT_BORDER : TV_BORDER;
  const position = (link: PageLink) => {
    const centre = project(
      ((link.col + link.width / 2) / GRID_COLS - 0.5) / border[0] + 0.5,
      ((link.row + link.height / 2) / GRID_ROWS - 0.5) / border[1] + 0.5,
      mode,
    );
    return {
      left: `${centre[0] * 100}%`,
      top: `${centre[1] * 100}%`,
      width: `${((link.width / GRID_COLS) * 100) / border[0]}%`,
      height: `${((link.height / GRID_ROWS) * 100) / border[1]}%`,
    };
  };

  const follow = (target: number) => (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    onNavigate(target);
  };

  const links = [
    ...(page.subpages[subpage] ?? page.subpages[0]).links.map((link) => ({ link, color: "" })),
    ...page.fastText.slice(0, FASTTEXT_COLORS.length).map((fast, index) => ({
      link: {
        row: FASTTEXT_ROW,
        col: index * FASTTEXT_WIDTH,
        width: FASTTEXT_WIDTH,
        height: 1,
        page: fast.page,
        label: `${fast.label}, sayfa ${fast.page}`,
      },
      color: FASTTEXT_COLORS[index],
    })),
  ];

  return (
    <div className="screen" data-compact={compact}>
      <canvas ref={canvasRef} aria-hidden="true" />
      <nav aria-label="Sayfadaki bağlantılar">
        {links.map(({ link, color }, index) =>
          link.page === page.number ? (
            <button
              key={index}
              type="button"
              className="hotspot"
              style={position(link)}
              onClick={() => onNavigate(link.page)}
            >
              {link.label}
            </button>
          ) : (
            <a
              key={index}
              className="hotspot"
              data-fasttext={color || undefined}
              href={`/${link.page}`}
              style={position(link)}
              onClick={follow(link.page)}
            >
              {link.label}
            </a>
          ),
        )}
      </nav>
    </div>
  );
}
