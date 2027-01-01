import { describe, expect, it } from "vitest";
import { parseMelody } from "@/lib/audio/notation";
import { project } from "@/lib/crt/renderer";
import { MELODIES } from "@/lib/pages/melodies";
import { fitText, SubpageBuilder, wrapText } from "@/lib/teletext/builder";
import {
  CELL_H,
  CELL_W,
  dotsToMosaic,
  glyphBitmap,
  hasGlyph,
  MOSAIC_BASE,
  mosaicBitmap,
  toTeletextCharset,
} from "@/lib/teletext/font";

const TURKISH = "abcçdefgğhıijklmnoöprsştuüvyzABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ";

describe("character generator", () => {
  it("knows the whole Turkish alphabet, each letter with its own shape", () => {
    const shapes = new Set(Array.from(TURKISH, (char) => glyphBitmap(char).join("")));
    expect(Array.from(TURKISH).filter((char) => !hasGlyph(char))).toEqual([]);
    expect(shapes.size).toBe(TURKISH.length);
  });

  it("leaves the left edge of a letter empty", () => {
    for (const char of TURKISH) {
      const bitmap = glyphBitmap(char);
      for (let y = 0; y < CELL_H; y++) expect(bitmap[y * CELL_W]).toBe(0);
    }
  });

  it("replaces characters teletext does not have", () => {
    expect(toTeletextCharset("“Kış” – 5 €…")).toBe('"Kış" - 5 EUR...');
    expect(toTeletextCharset("São 🙂")).toBe("Sao ");
  });

  it("fills a cell with the full mosaic", () => {
    expect(mosaicBitmap(63).every((dot) => dot === 1)).toBe(true);
    expect(mosaicBitmap(63, true).some((dot) => dot === 0)).toBe(true);
    expect(dotsToMosaic(2, 3, () => true)).toEqual([String.fromCharCode(MOSAIC_BASE + 63)]);
  });
});

describe("page builder", () => {
  it("keeps a cell free for every colour change", () => {
    const { rows } = new SubpageBuilder()
      .line(5, [
        { text: "AB", fg: "red" },
        { text: "CD", fg: "red" },
        { text: "EF", fg: "cyan" },
      ])
      .build();
    expect(rows[0].spans.map((span) => span.col)).toEqual([1, 3, 6]);
  });

  it("refuses rows a double height line covers", () => {
    const page = new SubpageBuilder().line(5, [{ text: "A" }], { double: true });
    expect(() => page.text(6, "B")).toThrow();
    expect(() => page.text(24, "B")).toThrow(RangeError);
  });

  it("wraps and shortens text", () => {
    expect(wrapText("bir iki üç", 7)).toEqual(["bir iki", "üç"]);
    expect(wrapText("abcdefgh", 3)).toEqual(["abc", "def", "gh"]);
    expect(fitText("kısa", 10)).toBe("kısa");
    expect(fitText("çok daha uzun bir başlık", 15)).toBe("çok daha uzun..");
  });
});

describe("melodies", () => {
  it("gives every note its own length", () => {
    const beats = parseMelody("C4w C4h C4q C4e C4s C4 r re C4h-").map((note) => note.beats);
    expect(beats).toEqual([4, 2, 1, 0.5, 0.25, 1, 1, 0.5, 3]);
  });

  it("tunes A4 to 440 Hz", () => {
    const [a4, c4, rest] = parseMelody("A4 C4 r");
    expect(a4.frequency).toBeCloseTo(440);
    expect(c4.frequency).toBeCloseTo(261.63, 1);
    expect(rest.frequency).toBeNull();
    expect(() => parseMelody("H4q")).toThrow();
  });

  it("can play every melody on air", () => {
    for (const melody of MELODIES) expect(parseMelody(melody.notes).length).toBeGreaterThan(5);
  });
});

describe("curved tube", () => {
  it("leaves the centre and the flat modes alone", () => {
    expect(project(0.5, 0.5, "full")).toEqual([0.5, 0.5]);
    expect(project(0.1, 0.9, "none")[0]).toBeCloseTo(0.1);
  });

  it("finds the spot where the shader draws a point", () => {
    for (const [x, y] of [[0.05, 0.05], [0.9, 0.3], [0.5, 1]]) {
      const [screenX, screenY] = project(x, y, "full").map((value) => value * 2 - 1);
      // The same formula as bend() in the shader.
      expect((screenX * (1 + 0.028 * screenY ** 2) + 1) / 2).toBeCloseTo(x, 4);
      expect((screenY * (1 + 0.04 * screenX ** 2) + 1) / 2).toBeCloseTo(y, 4);
    }
  });
});
