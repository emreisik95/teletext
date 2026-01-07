import { TeletextColor } from "@/types/teletext";

export const COLOR_MAP: Record<TeletextColor, string> = {
  black: "#000000",
  red: "#ff0000",
  green: "#00ff00",
  yellow: "#ffff00",
  blue: "#0000ff",
  magenta: "#ff00ff",
  cyan: "#00ffff",
  white: "#ffffff",
};

export const TRT_COLORS = {
  headerBg: "#cc0000",
  headerText: "#ffffff",
  screenBg: "#000011",
  highlight: "#ffcc00",
};

export function getColorStyle(color: TeletextColor): string {
  return COLOR_MAP[color];
}

export function createEmptyCell(): { char: string; fg: TeletextColor; bg: TeletextColor } {
  return { char: " ", fg: "white", bg: "black" };
}
