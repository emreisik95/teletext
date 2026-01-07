export const BLOCK = {
  FULL: "█",
  UPPER: "▀",
  LOWER: "▄",
  LEFT: "▌",
  RIGHT: "▐",
  LIGHT: "░",
  MEDIUM: "▒",
  DARK: "▓",
  TOP_LEFT: "▘",
  TOP_RIGHT: "▝",
  BOTTOM_LEFT: "▖",
  BOTTOM_RIGHT: "▗",
  HORIZONTAL: "─",
  VERTICAL: "│",
  CORNER_TL: "┌",
  CORNER_TR: "┐",
  CORNER_BL: "└",
  CORNER_BR: "┘",
  T_DOWN: "┬",
  T_UP: "┴",
  T_RIGHT: "├",
  T_LEFT: "┤",
  CROSS: "┼",
};

export function createHorizontalLine(length: number): string {
  return BLOCK.HORIZONTAL.repeat(length);
}

export function createBox(width: number, height: number): string[] {
  const lines: string[] = [];
  lines.push(BLOCK.CORNER_TL + BLOCK.HORIZONTAL.repeat(width - 2) + BLOCK.CORNER_TR);
  for (let i = 1; i < height - 1; i++) {
    lines.push(BLOCK.VERTICAL + " ".repeat(width - 2) + BLOCK.VERTICAL);
  }
  lines.push(BLOCK.CORNER_BL + BLOCK.HORIZONTAL.repeat(width - 2) + BLOCK.CORNER_BR);
  return lines;
}
