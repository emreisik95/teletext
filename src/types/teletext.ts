export type TeletextColor =
  | "black"
  | "red"
  | "green"
  | "yellow"
  | "blue"
  | "magenta"
  | "cyan"
  | "white";

export interface TeletextCell {
  char: string;
  fg: TeletextColor;
  bg: TeletextColor;
  doubleHeight?: boolean;
  flash?: boolean;
  link?: number;
}

export interface FastTextLinks {
  red: number | null;
  green: number | null;
  yellow: number | null;
  cyan: number | null;
}

export interface TeletextPage {
  number: number;
  title: string;
  rows: TeletextCell[][];
  fastText: FastTextLinks;
  subPages?: number;
  currentSubPage?: number;
}

export type CRTEffectMode = "full" | "scanlines" | "none";

export interface TeletextState {
  currentPage: number;
  inputBuffer: string;
  crtEffect: CRTEffectMode;
  isLoading: boolean;
}

export const GRID_COLS = 40;
export const GRID_ROWS = 25;
