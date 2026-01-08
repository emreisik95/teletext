import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow, centerText } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

interface Melody {
  id: number;
  name: string;
  composer?: string;
  notes: string; // Format: Note+Duration (q=quarter, h=half, w=whole, r=rest)
  category: string;
}

// Notasyon: C4q = Do4 çeyrek, C4h = Do4 yarım, C4w = Do4 tam, r = sus
// Uzatma: - işareti (C4q- = uzatmalı çeyrek)
const MELODIES: Melody[] = [
  { id: 701, name: "Nokia Tune", notes: "E5h D5h r F#4q G#4q r C#5h B4h r D4q E4q r B4h A4h r C#4q E4q A4w", category: "Klasik" },
  { id: 702, name: "Für Elise", composer: "Beethoven", notes: "E5q D#5q E5q D#5q E5q r B4q D5q C5q A4h- r", category: "Klasik" },
  { id: 703, name: "Ode to Joy", composer: "Beethoven", notes: "E4q E4q F4q G4q r G4q F4q E4q D4q r C4q C4q D4q E4h- r", category: "Klasik" },
  { id: 704, name: "Twinkle Twinkle", notes: "C4q C4q G4q G4q r A4q A4q G4h r F4q F4q E4q E4q r D4q D4q C4w", category: "Çocuk" },
  { id: 705, name: "Mission Impossible", notes: "G4h r G4q A#4q G4h r G4q F4q r F#4h G4h r G4q A#4q G4w", category: "Film" },
  { id: 706, name: "Star Wars", composer: "J. Williams", notes: "G3q G3q G3q C4h- r G4h F4q E4q D4q C5w r G4h", category: "Film" },
  { id: 707, name: "Türk Marşı", composer: "Mozart", notes: "B4q A4q G#4q A4q r C5h r A4q E4q E4q r D4q C4h-", category: "Klasik" },
  { id: 708, name: "Kara Sevda", notes: "A4h r B4q C5q r B4h A4q G4q r F4q E4q D4w r", category: "Türk" },
  { id: 709, name: "Sarı Gelin", notes: "E4q F#4q r G4h A4q B4q r A4h G4q F#4q E4w", category: "Türk" },
  { id: 710, name: "Üsküdar'a Gider İken", notes: "G4q r A4q B4q r C5h D5q r C5q B4q A4q G4w", category: "Türk" },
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

    // Legend for notation
    setRow(grid, 12, " q=♩ h=♩♩ w=𝅝 r=𝄽 -=uzatma", "cyan", "black");

    setRow(grid, 14, " Notalar:", "cyan", "black");

    // Display notes in a formatted way with visual indicators
    const notes = melody.notes.split(" ");
    let noteRow = 15;
    let currentLine = " ";

    for (const note of notes) {
      // Format note for display
      let displayNote = note;

      // Replace rest with visual symbol
      if (note === "r") {
        displayNote = "𝄽";
      } else if (note.includes("-")) {
        // Tied note - add tie symbol
        displayNote = note.replace("-", "~");
      }

      if (currentLine.length + displayNote.length + 1 > 38) {
        setRow(grid, noteRow, currentLine, "yellow", "black");
        noteRow++;
        currentLine = " ";
      }
      currentLine += displayNote + " ";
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
