import { definePage, SubpageBuilder, wrapText } from "@/lib/teletext/builder";
import type { FastTextLink, TeletextColor, TeletextPage } from "@/types/teletext";

interface MelodyEntry {
  page: number;
  name: string;
  composer?: string;
  category: "Klasik" | "Çocuk" | "Film" | "Türk";
  /** Quarter notes per minute. */
  tempo: number;
  notes: string;
}

export const MELODIES: MelodyEntry[] = [
  {
    page: 701,
    name: "Nokia Tune",
    composer: "F. Tárrega",
    category: "Klasik",
    tempo: 225,
    notes: "E6e D6e F#5q G#5q C#6e B5e D5q E5q B5e A5e C#5q E5q A5h",
  },
  {
    page: 702,
    name: "Für Elise",
    composer: "L. van Beethoven",
    category: "Klasik",
    tempo: 72,
    notes: "E5s D#5s E5s D#5s E5s B4s D5s C5s A4e rs C4s E4s A4s B4e rs E4s G#4s B4s C5e",
  },
  {
    page: 703,
    name: "Neşeye Övgü",
    composer: "L. van Beethoven",
    category: "Klasik",
    tempo: 132,
    notes: "E4q E4q F4q G4q G4q F4q E4q D4q C4q C4q D4q E4q E4q- D4e D4h",
  },
  {
    page: 704,
    name: "Küçük Yıldız",
    category: "Çocuk",
    tempo: 120,
    notes: "C4q C4q G4q G4q A4q A4q G4h F4q F4q E4q E4q D4q D4q C4h",
  },
  {
    page: 705,
    name: "Mission Impossible",
    category: "Film",
    tempo: 320,
    notes: "G4h r G4q A#4q G4h r G4q F4q r F#4h G4h r G4q A#4q G4w",
  },
  {
    page: 706,
    name: "Star Wars",
    composer: "J. Williams",
    category: "Film",
    tempo: 300,
    notes: "G3q G3q G3q C4h- r G4h F4q E4q D4q C5w r G4h",
  },
  {
    page: 707,
    name: "Türk Marşı",
    composer: "W. A. Mozart",
    category: "Klasik",
    tempo: 120,
    notes:
      "B4s A4s G#4s A4s C5e re D5s C5s B4s C5s E5e re F5s E5s D#5s E5s B5s A5s G#5s A5s B5s A5s G#5s A5s C6q",
  },
  {
    page: 708,
    name: "Kara Sevda",
    category: "Türk",
    tempo: 180,
    notes: "A4h r B4q C5q r B4h A4q G4q r F4q E4q D4w r",
  },
  {
    page: 709,
    name: "Sarı Gelin",
    category: "Türk",
    tempo: 180,
    notes: "E4q F#4q r G4h A4q B4q r A4h G4q F#4q E4w",
  },
  {
    page: 710,
    name: "Üsküdar'a Gider İken",
    category: "Türk",
    tempo: 180,
    notes: "G4q r A4q B4q r C5h D5q r C5q B4q A4q G4w",
  },
];

const CATEGORY_COLORS: Record<MelodyEntry["category"], TeletextColor> = {
  Klasik: "yellow",
  Çocuk: "green",
  Film: "cyan",
  Türk: "red",
};

function melodyBase(): SubpageBuilder {
  return new SubpageBuilder().banner(1, "MELODİ", "yellow", "magenta");
}

export function melodyIndexPage(): TeletextPage {
  const page = melodyBase().text(5, "ZİL SESLERİ VE MELODİLER", "cyan");
  MELODIES.forEach((melody, index) => {
    const row = 7 + index;
    page.entry(row, melody.page, melody.name);
    page.text(row, melody.category, CATEGORY_COLORS[melody.category], 31);
  });
  page
    .text(19, "Melodinin sayfasına gidin, ÇAL'a basın", "cyan")
    .text(23, "Sayfa numarasını tuşlayın", "green");
  return definePage(700, "MELODİLER", page, [
    { label: "Ana sayfa", page: 100 },
    { label: "Nokia", page: 701 },
    { label: "Sarı Gelin", page: 709 },
    { label: "Nostalji", page: 800 },
  ]);
}

export function melodyPage(number: number): TeletextPage | null {
  const index = MELODIES.findIndex((melody) => melody.page === number);
  if (index < 0) return null;
  const melody = MELODIES[index];
  const next = MELODIES[(index + 1) % MELODIES.length];
  const previous = MELODIES[(index + MELODIES.length - 1) % MELODIES.length];

  const page = melodyBase().center(5, melody.name, "yellow", {
    double: true,
  });
  if (melody.composer) page.center(8, melody.composer, "cyan");
  page.text(10, "NOTALAR", "cyan");
  wrapText(melody.notes, 37).forEach((line, offset) => page.text(11 + offset, line));
  page
    .text(15, "w=4  h=2  q=1  e=1/2  s=1/4 vuruş", "green")
    .text(16, "r=sus  -=uzatma", "green")
    .line(19, [{ text: "♪ ÇAL", fg: "yellow", col: 17, flash: true, page: number }], {
      double: true,
    })
    .center(22, "Durdurmak için yeniden basın", "cyan");

  const fastText: FastTextLink[] = [
    { label: "Liste", page: 700 },
    { label: "Sonraki", page: next.page },
    { label: "Önceki", page: previous.page },
    { label: "Ana sayfa", page: 100 },
  ];
  return {
    ...definePage(number, melody.name, page, fastText),
    melody: { notes: melody.notes, tempo: melody.tempo },
  };
}
