/** The eight colours of a Level 1 teletext decoder. */
export type TeletextColor =
  | "black"
  | "red"
  | "green"
  | "yellow"
  | "blue"
  | "magenta"
  | "cyan"
  | "white";

export const GRID_COLS = 40;
export const GRID_ROWS = 25;

/** A run of characters that share the same attributes. */
export interface Span {
  col: number;
  text: string;
  fg: TeletextColor;
  bg: TeletextColor;
  double?: boolean;
  flash?: boolean;
}

export interface PageLink {
  row: number;
  col: number;
  width: number;
  height: number;
  page: number;
  label: string;
}

export interface Subpage {
  rows: { row: number; spans: Span[] }[];
  links: PageLink[];
}

export type FastTextColor = "red" | "green" | "yellow" | "cyan";

export const FASTTEXT_COLORS: readonly FastTextColor[] = ["red", "green", "yellow", "cyan"];

export interface FastTextLink {
  label: string;
  page: number;
}

/** Plain data, so a page can be rendered on the server and sent as JSON. */
export interface TeletextPage {
  number: number;
  title: string;
  subpages: Subpage[];
  /** Red, green, yellow and cyan prompts, in that order. */
  fastText: FastTextLink[];
  /** Present on melody pages; a link to the page itself plays it. */
  melody?: { notes: string; tempo: number };
}

export const CRT_MODES = ["full", "scanlines", "none"] as const;

export type CRTEffectMode = (typeof CRT_MODES)[number];
