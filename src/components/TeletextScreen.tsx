"use client";

import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { TeletextPage, CRTEffectMode, GRID_COLS, GRID_ROWS } from "@/types/teletext";
import { getPageContent } from "@/lib/pages";
import { TeletextSynthesizer } from "@/lib/audio/synthesizer";

// Melody data for playback
const MELODY_NOTES: Record<number, string> = {
  701: "E5 D5 F#4 G#4 C#5 B4 D4 E4 B4 A4 C#4 E4 A4",
  702: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4",
  703: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4",
  704: "C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4",
  705: "G4 G4 A#4 G4 G4 F4 F#4 G4 G4 A#4 G4",
  706: "G3 G3 G3 C4 G4 F4 E4 D4 C5 G4",
  707: "B4 A4 G#4 A4 C5 A4 E4 E4 D4 C4",
  708: "A4 B4 C5 B4 A4 G4 F4 E4 D4",
  709: "E4 F#4 G4 A4 B4 A4 G4 F#4 E4",
  710: "G4 A4 B4 C5 D5 C5 B4 A4 G4",
};

// Valid page ranges
const isValidPage = (pageNum: number): boolean => {
  return (
    pageNum === 100 ||
    (pageNum >= 101 && pageNum <= 199) ||
    (pageNum >= 300 && pageNum <= 359) ||
    (pageNum >= 360 && pageNum <= 399) ||
    (pageNum >= 400 && pageNum <= 499) ||
    (pageNum >= 700 && pageNum <= 799) ||
    (pageNum >= 800 && pageNum <= 899)
  );
};

// Page titles for footer buttons
const PAGE_TITLES: Record<number, string> = {
  100: "ANA SAYFA",
  101: "HABERLER",
  102: "TÜRKİYE",
  110: "DÜNYA",
  120: "EKONOMİ",
  180: "HAVA",
  300: "SPOR",
  310: "FUTBOL",
  311: "FİKSTÜR",
  312: "CANLI",
  330: "BASKET",
  340: "TENİS",
  350: "F1",
  360: "KÜLTÜR",
  400: "EĞİTİM",
  700: "MELODİ",
  701: "NOKİA",
  702: "ELİSE",
  800: "NOSTALJİ",
  801: "TARİH",
};

const getPageLabel = (pageNum: number | null): string => {
  if (!pageNum) return "---";
  const title = PAGE_TITLES[pageNum];
  return title ? `${pageNum} ${title}` : `${pageNum}`;
};

interface TeletextScreenProps {
  initialPage: number;
}

export default function TeletextScreen({ initialPage }: TeletextScreenProps) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [pageData, setPageData] = useState<TeletextPage | null>(null);
  const [inputBuffer, setInputBuffer] = useState("");
  const [crtEffect, setCrtEffect] = useState<CRTEffectMode>("full");
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const synthRef = useRef<TeletextSynthesizer | null>(null);

  // Spinning page number state
  const [spinningPage, setSpinningPage] = useState(100);
  const [targetPage, setTargetPage] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // Load page content
  useEffect(() => {
    async function loadPage() {
      setIsLoading(true);
      try {
        const content = await getPageContent(currentPage);
        setPageData(content);
      } catch (error) {
        console.error("Failed to load page:", error);
      } finally {
        setIsLoading(false);
      }
    }
    loadPage();
  }, [currentPage]);

  // Load CRT preference from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("crtEffect") as CRTEffectMode;
      if (saved) setCrtEffect(saved);
    }
  }, []);

  // Spinning page number effect - only when input is active or searching
  useEffect(() => {
    if (!inputBuffer && !isSearching) return;

    const interval = setInterval(() => {
      setSpinningPage((prev) => {
        const next = prev + 3; // Jump by 3 for even faster appearance
        return next > 899 ? 100 : next;
      });
    }, 1); // Ultra fast spinning

    return () => clearInterval(interval);
  }, [inputBuffer, isSearching]);

  // Check if spinning page matches target (with tolerance for fast spinning)
  useEffect(() => {
    if (isSearching && targetPage !== null) {
      // Check if we're close enough (within jump range)
      const diff = Math.abs(spinningPage - targetPage);
      if (diff <= 3 || spinningPage === targetPage) {
        // Only stop if the page exists
        if (isValidPage(targetPage)) {
          setIsSearching(false);
          setCurrentPage(targetPage);
          window.history.pushState({}, "", `/${targetPage}`);
          setTargetPage(null);
        }
        // If page doesn't exist, keep spinning forever
      }
    }
  }, [spinningPage, targetPage, isSearching]);

  // Update the header row with spinning page number when input active or searching
  useEffect(() => {
    if (pageData && pageData.rows[0] && (inputBuffer || isSearching)) {
      const pageStr = `P${spinningPage}`;
      const newRows = [...pageData.rows];
      const headerRow = [...newRows[0]];

      // Update page number in header (right side)
      for (let i = 0; i < pageStr.length; i++) {
        const col = GRID_COLS - pageStr.length - 1 + i;
        if (headerRow[col]) {
          headerRow[col] = { ...headerRow[col], char: pageStr[i] };
        }
      }
      newRows[0] = headerRow;
      setPageData({ ...pageData, rows: newRows });
    }
  }, [spinningPage, inputBuffer, isSearching]);

  // Handle keyboard input
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        const newBuffer = inputBuffer + e.key;
        setInputBuffer(newBuffer);

        if (newBuffer.length === 3) {
          const pageNum = parseInt(newBuffer, 10);
          if (pageNum >= 100 && pageNum <= 899) {
            // Start searching - spinning will stop when it matches
            setTargetPage(pageNum);
            setIsSearching(true);
          }
          setTimeout(() => setInputBuffer(""), 300);
        }
      } else if (e.key === "Escape") {
        setInputBuffer("");
        setIsSearching(false);
        setTargetPage(null);
      }
    },
    [inputBuffer]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  // Handle remote control key press (for mobile)
  const handleRemoteKey = useCallback(
    (key: string) => {
      const newBuffer = inputBuffer + key;
      setInputBuffer(newBuffer);

      if (newBuffer.length === 3) {
        const pageNum = parseInt(newBuffer, 10);
        if (pageNum >= 100 && pageNum <= 899) {
          setTargetPage(pageNum);
          setIsSearching(true);
        }
        setTimeout(() => setInputBuffer(""), 300);
      }
    },
    [inputBuffer]
  );

  // Play melody
  const playMelody = useCallback(async (pageNum: number) => {
    const notes = MELODY_NOTES[pageNum];
    if (!notes) return;

    if (!synthRef.current) {
      synthRef.current = new TeletextSynthesizer();
    }

    if (isPlaying) {
      synthRef.current.stop();
      setIsPlaying(false);
      return;
    }

    setIsPlaying(true);
    await synthRef.current.playMelody(notes);
    setIsPlaying(false);
  }, [isPlaying]);

  // Handle FastText navigation
  const handleFastText = useCallback(
    (color: "red" | "green" | "yellow" | "cyan") => {
      if (!pageData?.fastText) return;
      const target = pageData.fastText[color];
      if (target) {
        setTargetPage(target);
        setIsSearching(true);
      }
    },
    [pageData]
  );

  // Handle cell click (for linked cells and melody play)
  const handleCellClick = useCallback(
    (link: number | undefined) => {
      if (!link) return;

      // If clicking on a melody page's play button (self-link)
      if (link === currentPage && MELODY_NOTES[link]) {
        playMelody(link);
        return;
      }

      // Navigate to linked page with search animation
      setTargetPage(link);
      setIsSearching(true);
    },
    [currentPage, playMelody]
  );

  // CRT effect class
  const crtClass = crtEffect === "full" ? "crt-full" : crtEffect === "scanlines" ? "crt-scanlines" : "";

  const toggleCrtEffect = () => {
    const modes: CRTEffectMode[] = ["full", "scanlines", "none"];
    const currentIndex = modes.indexOf(crtEffect);
    const newMode = modes[(currentIndex + 1) % modes.length];
    setCrtEffect(newMode);
    if (typeof window !== "undefined") {
      localStorage.setItem("crtEffect", newMode);
    }
  };

  return (
    <div className="teletext-container">
      <div className={`teletext-screen ${crtClass}`}>
        {/* Settings panel - fades in on hover */}
        <div className="settings-panel">
          <button className="settings-button" onClick={toggleCrtEffect}>
            CRT: {crtEffect === "full" ? "Tam" : crtEffect === "scanlines" ? "Çizgi" : "Kapalı"}
          </button>
        </div>

        {/* Page input display */}
        {inputBuffer && (
          <div className="page-input-display">
            P{inputBuffer.padEnd(3, "_")}
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && <div className="loading-indicator">Yükleniyor...</div>}

        {/* Melody playing indicator */}
        {isPlaying && <div className="melody-indicator">♪ Çalınıyor... ♪</div>}

        {/* Main grid */}
        <div className="teletext-grid">
          {pageData?.rows.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`teletext-cell fg-${cell.fg} bg-${cell.bg} ${cell.flash ? "flash" : ""} ${cell.link ? "clickable" : ""}`}
                onClick={() => handleCellClick(cell.link)}
              >
                {cell.char}
              </div>
            ))
          )}
          {!pageData &&
            !isLoading &&
            Array.from({ length: GRID_ROWS * GRID_COLS }).map((_, i) => (
              <div key={i} className="teletext-cell fg-white bg-black">
                {" "}
              </div>
            ))}
        </div>

        {/* FastText footer */}
        <div className="fasttext-footer">
          <button
            className="fasttext-button red"
            onClick={() => handleFastText("red")}
            disabled={!pageData?.fastText?.red}
          >
            {getPageLabel(pageData?.fastText?.red ?? null)}
          </button>
          <button
            className="fasttext-button green"
            onClick={() => handleFastText("green")}
            disabled={!pageData?.fastText?.green}
          >
            {getPageLabel(pageData?.fastText?.green ?? null)}
          </button>
          <button
            className="fasttext-button yellow"
            onClick={() => handleFastText("yellow")}
            disabled={!pageData?.fastText?.yellow}
          >
            {getPageLabel(pageData?.fastText?.yellow ?? null)}
          </button>
          <button
            className="fasttext-button cyan"
            onClick={() => handleFastText("cyan")}
            disabled={!pageData?.fastText?.cyan}
          >
            {getPageLabel(pageData?.fastText?.cyan ?? null)}
          </button>
        </div>
      </div>

      {/* Mobile Remote Control */}
      <div className="remote-control">
        {/* FastText buttons */}
        <div className="remote-fasttext">
          <button
            className="red"
            onClick={() => handleFastText("red")}
            disabled={!pageData?.fastText?.red}
          >
            {getPageLabel(pageData?.fastText?.red ?? null)}
          </button>
          <button
            className="green"
            onClick={() => handleFastText("green")}
            disabled={!pageData?.fastText?.green}
          >
            {getPageLabel(pageData?.fastText?.green ?? null)}
          </button>
          <button
            className="yellow"
            onClick={() => handleFastText("yellow")}
            disabled={!pageData?.fastText?.yellow}
          >
            {getPageLabel(pageData?.fastText?.yellow ?? null)}
          </button>
          <button
            className="cyan"
            onClick={() => handleFastText("cyan")}
            disabled={!pageData?.fastText?.cyan}
          >
            {getPageLabel(pageData?.fastText?.cyan ?? null)}
          </button>
        </div>

        {/* Numeric keypad */}
        <div className="remote-keypad">
          <button onClick={() => handleRemoteKey("1")}>1</button>
          <button onClick={() => handleRemoteKey("2")}>2</button>
          <button onClick={() => handleRemoteKey("3")}>3</button>
          <button onClick={() => handleRemoteKey("4")}>4</button>
          <button onClick={() => handleRemoteKey("5")}>5</button>
          <button onClick={() => handleRemoteKey("6")}>6</button>
          <button onClick={() => handleRemoteKey("7")}>7</button>
          <button onClick={() => handleRemoteKey("8")}>8</button>
          <button onClick={() => handleRemoteKey("9")}>9</button>
          <button className="zero" onClick={() => handleRemoteKey("0")}>0</button>
        </div>
      </div>
    </div>
  );
}
