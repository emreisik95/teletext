"use client";

import { CRTEffectMode, FASTTEXT_COLORS, FastTextLink } from "@/types/teletext";

export const CRT_LABELS: Record<CRTEffectMode, string> = {
  full: "TAM",
  scanlines: "ÇİZGİ",
  none: "KAPALI",
};

interface RemoteProps {
  fastText: FastTextLink[];
  subpages: number;
  held: boolean;
  mode: CRTEffectMode;
  onDigit: (digit: string) => void;
  onNavigate: (page: number) => void;
  onSubpage: (step: 1 | -1) => void;
  onPageStep: (step: 1 | -1) => void;
  onHold: () => void;
  onCrt: () => void;
}

/** The handset; on a wide window it stays away until it is asked for. */
export default function Remote(props: RemoteProps) {
  const { fastText, subpages, held, mode } = props;
  const single = subpages < 2;
  return (
    <section className="remote" aria-label="Uzaktan kumanda">
      <div className="remote-colors">
        {FASTTEXT_COLORS.map((color, index) => {
          const link = fastText[index];
          return (
            <button
              key={color}
              type="button"
              data-color={color}
              disabled={!link}
              onClick={() => link && props.onNavigate(link.page)}
            >
              {link?.label ?? "-"}
            </button>
          );
        })}
      </div>
      <div className="remote-keys">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button key={digit} type="button" onClick={() => props.onDigit(digit)}>
            {digit}
          </button>
        ))}
        <button type="button" aria-label="Önceki alt sayfa" disabled={single} onClick={() => props.onSubpage(-1)}>
          ‹
        </button>
        <button type="button" onClick={() => props.onDigit("0")}>
          0
        </button>
        <button type="button" aria-label="Sonraki alt sayfa" disabled={single} onClick={() => props.onSubpage(1)}>
          ›
        </button>
      </div>
      <div className="remote-functions">
        <button type="button" aria-label="Önceki sayfa" onClick={() => props.onPageStep(-1)}>
          SAYFA −
        </button>
        <button type="button" aria-label="Sonraki sayfa" onClick={() => props.onPageStep(1)}>
          SAYFA +
        </button>
        <button type="button" aria-pressed={held} disabled={single} onClick={props.onHold}>
          BEKLET
        </button>
        <button type="button" onClick={props.onCrt}>
          CRT {CRT_LABELS[mode]}
        </button>
      </div>
    </section>
  );
}
