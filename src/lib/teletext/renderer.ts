import { TeletextCell, TeletextColor, GRID_COLS, GRID_ROWS } from "@/types/teletext";

export function createEmptyGrid(): TeletextCell[][] {
  const grid: TeletextCell[][] = [];
  for (let row = 0; row < GRID_ROWS; row++) {
    const rowCells: TeletextCell[] = [];
    for (let col = 0; col < GRID_COLS; col++) {
      rowCells.push({ char: " ", fg: "white", bg: "black" });
    }
    grid.push(rowCells);
  }
  return grid;
}

export function setRow(
  grid: TeletextCell[][],
  rowIndex: number,
  text: string,
  fg: TeletextColor = "white",
  bg: TeletextColor = "black",
  startCol: number = 0
): void {
  if (rowIndex < 0 || rowIndex >= GRID_ROWS) return;
  const chars = Array.from(text);
  for (let i = 0; i < chars.length && startCol + i < GRID_COLS; i++) {
    grid[rowIndex][startCol + i] = { char: chars[i], fg, bg };
  }
}

export function setCell(
  grid: TeletextCell[][],
  row: number,
  col: number,
  char: string,
  fg: TeletextColor = "white",
  bg: TeletextColor = "black",
  options?: { flash?: boolean; link?: number }
): void {
  if (row < 0 || row >= GRID_ROWS || col < 0 || col >= GRID_COLS) return;
  grid[row][col] = { char, fg, bg, ...options };
}

export function centerText(text: string, width: number = GRID_COLS): string {
  const padding = Math.max(0, Math.floor((width - text.length) / 2));
  return " ".repeat(padding) + text;
}

export function padRight(text: string, width: number): string {
  return text.slice(0, width).padEnd(width);
}

export function padLeft(text: string, width: number): string {
  return text.slice(0, width).padStart(width);
}

export function wrapText(text: string, maxWidth: number = GRID_COLS): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    if (currentLine.length + word.length + 1 <= maxWidth) {
      currentLine += (currentLine ? " " : "") + word;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word.slice(0, maxWidth);
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

export function formatPageNumber(num: number): string {
  return `P${num.toString().padStart(3, "0")}`;
}

export function formatDate(): string {
  const now = new Date();
  const days = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const day = days[now.getDay()];
  const date = now.getDate().toString().padStart(2, "0");
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  return `${day} ${date}/${month}`;
}

export function formatTime(): string {
  const now = new Date();
  const hours = now.getHours().toString().padStart(2, "0");
  const mins = now.getMinutes().toString().padStart(2, "0");
  return `${hours}:${mins}`;
}
