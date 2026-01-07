import { TeletextPage } from "@/types/teletext";
import { createEmptyGrid, setRow } from "@/lib/teletext/renderer";
import { BLOCK } from "@/lib/teletext/graphics";

export async function generateIndexPage(): Promise<TeletextPage> {
  const grid = createEmptyGrid();

  // Decorative line under header
  setRow(grid, 3, BLOCK.HORIZONTAL.repeat(40), "red", "black");

  // Left column - Main categories
  setRow(grid, 5, "HABER", "white", "black");
  setRow(grid, 5, "101", "yellow", "black", 14);

  setRow(grid, 6, "HAVA DURUMU", "white", "black");
  setRow(grid, 6, "180", "yellow", "black", 14);

  setRow(grid, 7, "SPOR", "white", "black");
  setRow(grid, 7, "300", "yellow", "black", 14);

  setRow(grid, 8, "EKONOMI", "white", "black");
  setRow(grid, 8, "120", "yellow", "black", 14);

  // Right column - More categories
  setRow(grid, 5, "KULTUR-SANAT", "white", "black", 22);
  setRow(grid, 5, "360", "cyan", "black", 36);

  setRow(grid, 6, "EGITIM", "white", "black", 22);
  setRow(grid, 6, "400", "cyan", "black", 36);

  setRow(grid, 7, "NOSTALJI", "white", "black", 22);
  setRow(grid, 7, "800", "cyan", "black", 36);

  setRow(grid, 8, "ZIL SESLERI", "white", "black", 22);
  setRow(grid, 8, "700", "cyan", "black", 36);

  // Green section divider
  for (let col = 0; col < 40; col++) {
    grid[10][col] = { char: " ", fg: "black", bg: "green" };
  }

  // Subcategories - Left
  setRow(grid, 12, "Turkiye", "red", "black");
  setRow(grid, 12, "102", "white", "black", 14);

  setRow(grid, 13, "Dunya", "red", "black");
  setRow(grid, 13, "110", "white", "black", 14);

  setRow(grid, 14, "Ekonomi", "red", "black");
  setRow(grid, 14, "120", "white", "black", 14);

  setRow(grid, 15, "Spor", "red", "black");
  setRow(grid, 15, "300", "white", "black", 14);

  setRow(grid, 16, "Futbol", "red", "black");
  setRow(grid, 16, "310", "white", "black", 14);

  setRow(grid, 17, "Kultur-Sanat", "red", "black");
  setRow(grid, 17, "360", "white", "black", 14);

  // Subcategories - Right
  setRow(grid, 12, "Melodiler", "green", "black", 22);
  setRow(grid, 12, "700", "white", "black", 36);

  setRow(grid, 13, "Nokia Tune", "green", "black", 22);
  setRow(grid, 13, "701", "white", "black", 36);

  setRow(grid, 14, "Fur Elise", "green", "black", 22);
  setRow(grid, 14, "702", "white", "black", 36);

  setRow(grid, 15, "Nostalji", "green", "black", 22);
  setRow(grid, 15, "800", "white", "black", 36);

  setRow(grid, 16, "Teletext Tarihi", "green", "black", 22);
  setRow(grid, 16, "801", "white", "black", 36);

  setRow(grid, 17, "90'lar", "green", "black", 22);
  setRow(grid, 17, "803", "white", "black", 36);

  // Add clickable links
  for (let col = 14; col < 17; col++) {
    grid[5][col].link = 101;
    grid[6][col].link = 180;
    grid[7][col].link = 300;
    grid[8][col].link = 120;
  }
  for (let col = 36; col < 39; col++) {
    grid[5][col].link = 360;
    grid[6][col].link = 400;
    grid[7][col].link = 800;
    grid[8][col].link = 700;
  }

  // Bottom info
  setRow(grid, 20, BLOCK.HORIZONTAL.repeat(40), "cyan", "black");
  setRow(grid, 22, "Sayfa numarasini tuslayin", "cyan", "black", 7);

  return {
    number: 100,
    title: "ANA SAYFA",
    rows: grid,
    fastText: {
      red: 101,
      green: 300,
      yellow: 700,
      cyan: 800,
    },
  };
}
