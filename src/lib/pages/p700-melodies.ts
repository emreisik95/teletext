import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

interface Melody {
  id: number;
  name: string;
  composer?: string;
  notes: string;
  category: string;
}

const MELODIES: Melody[] = [
  { id: 701, name: "Nokia Tune", notes: "E5 D5 F#4 G#4 C#5 B4 D4 E4 B4 A4 C#4 E4 A4", category: "Klasik" },
  { id: 702, name: "Für Elise", composer: "Beethoven", notes: "E5 D#5 E5 D#5 E5 B4 D5 C5 A4", category: "Klasik" },
  { id: 703, name: "Ode to Joy", composer: "Beethoven", notes: "E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4", category: "Klasik" },
  { id: 704, name: "Twinkle Twinkle", notes: "C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4", category: "Çocuk" },
  { id: 705, name: "Mission Impossible", notes: "G4 G4 A#4 G4 G4 F4 F#4 G4 G4 A#4 G4", category: "Film" },
  { id: 706, name: "Star Wars", composer: "J. Williams", notes: "G3 G3 G3 C4 G4 F4 E4 D4 C5 G4", category: "Film" },
  { id: 707, name: "Türk Marşı", composer: "Mozart", notes: "B4 A4 G#4 A4 C5 A4 E4 E4 D4 C4", category: "Klasik" },
  { id: 708, name: "Kara Sevda", notes: "A4 B4 C5 B4 A4 G4 F4 E4 D4", category: "Türk" },
  { id: 709, name: "Sarı Gelin", notes: "E4 F#4 G4 A4 B4 A4 G4 F#4 E4", category: "Türk" },
  { id: 710, name: "Üsküdar'a Gider İken", notes: "G4 A4 B4 C5 D5 C5 B4 A4 G4", category: "Türk" },
];

export async function generateMelodyPage(pageNum: number): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  if (pageNum === 700) {
    // Melody Index
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 4, centerText("ZİL SESLERİ VE MELODİLER"), "yellow", "black");

    setRow(grid, 6, " Melodi seçmek için sayfa numarasını", "cyan", "black");
    setRow(grid, 7, " tuşlayın veya aşağıdan seçin:", "cyan", "black");

    let currentRow = 9;
    for (const melody of MELODIES) {
      const categoryColor = melody.category === "Türk" ? "red" :
                           melody.category === "Klasik" ? "yellow" :
                           melody.category === "Film" ? "cyan" : "green";

      setRow(grid, currentRow, ` ${melody.id}  ${melody.name}`, "white", "black");
      setRow(grid, currentRow, `[${melody.category}]`, categoryColor, "black", 30);

      // Make the page number clickable
      for (let col = 1; col < 4; col++) {
        grid[currentRow][col].link = melody.id;
        grid[currentRow][col].fg = "green";
      }

      currentRow++;
    }

    setRow(grid, 21, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 22, " Melodiyi çalmak için sayfaya gidin", "cyan", "black");
    setRow(grid, 23, " ve ÇALMAK için tıklayın", "cyan", "black");

    return {
      number: 700,
      title: "MELODİLER",
      rows: grid,
      fastText: { red: 100, green: 701, yellow: 708, cyan: 300 },
    };
  }

  // Individual melody page
  const melody = MELODIES.find(m => m.id === pageNum);

  if (melody) {
    setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "yellow", "black");
    setRow(grid, 5, centerText(melody.name.toUpperCase()), "yellow", "black");

    if (melody.composer) {
      setRow(grid, 7, centerText(`Besteci: ${melody.composer}`), "cyan", "black");
    }

    setRow(grid, 9, ` Kategori: ${melody.category}`, "white", "black");
    setRow(grid, 11, BLOCK.HORIZONTAL.repeat(40), "green", "black");

    setRow(grid, 13, " Notalar:", "cyan", "black");

    // Display notes in a formatted way
    const notes = melody.notes.split(" ");
    let noteRow = 14;
    let currentLine = " ";

    for (const note of notes) {
      if (currentLine.length + note.length + 1 > 38) {
        setRow(grid, noteRow, currentLine, "yellow", "black");
        noteRow++;
        currentLine = " ";
      }
      currentLine += note + " ";
    }
    if (currentLine.trim()) {
      setRow(grid, noteRow, currentLine, "yellow", "black");
    }

    setRow(grid, 19, BLOCK.HORIZONTAL.repeat(40), "green", "black");

    // Play button hint
    setRow(grid, 21, centerText("▶ ÇALMAK İÇİN TIKLAYIN"), "green", "black");

    // Make the play area clickable (this would trigger Web Audio in the component)
    for (let col = 10; col < 30; col++) {
      grid[21][col].link = pageNum; // Self-link triggers play
      grid[21][col].flash = true;
    }

    const prevMelody = MELODIES.find(m => m.id < pageNum);
    const nextMelody = MELODIES.find(m => m.id > pageNum);

    return {
      number: pageNum,
      title: melody.name.toUpperCase(),
      rows: grid,
      fastText: {
        red: 700,
        green: nextMelody?.id || 701,
        yellow: prevMelody?.id || 710,
        cyan: 100,
      },
    };
  }

  // Melody not found - redirect to index
  return generateMelodyPage(700);
}
