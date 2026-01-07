import { TeletextPage, GRID_COLS, GRID_ROWS } from "@/types/teletext";
import { createEmptyGrid, setRow, formatDate, formatTime, centerText } from "@/lib/teletext/renderer";
import { generateIndexPage } from "./p100-index";
import { generateNewsPage } from "./p101-news";
import { generateSportsPage } from "./p300-sports";
import { generateCulturePage } from "./p360-culture";
import { generateEducationPage } from "./p400-education";
import { generateMelodyPage } from "./p700-melodies";
import { generateNostalgiaPage } from "./p800-nostalgia";

export async function getPageContent(pageNum: number): Promise<TeletextPage> {
  // Add header to all pages
  const addHeader = (page: TeletextPage): TeletextPage => {
    const grid = page.rows;

    // Row 0: TELEGÜN header bar
    for (let col = 0; col < GRID_COLS; col++) {
      grid[0][col] = { char: " ", fg: "white", bg: "red" };
    }
    setRow(grid, 0, " TELEGUN", "yellow", "red");

    // Add page number on right
    const pageStr = `P${pageNum}`;
    for (let i = 0; i < pageStr.length; i++) {
      grid[0][GRID_COLS - pageStr.length - 1 + i] = { char: pageStr[i], fg: "white", bg: "red" };
    }

    // Row 1: Date and time
    const dateTime = `${formatDate()}  ${formatTime()}`;
    setRow(grid, 1, dateTime, "yellow", "black");

    // Title row
    const titleText = centerText(page.title);
    setRow(grid, 2, titleText, "cyan", "black");

    return { ...page, rows: grid };
  };

  // Route to appropriate generator
  if (pageNum === 100) {
    return addHeader(await generateIndexPage());
  } else if (pageNum >= 101 && pageNum <= 199) {
    return addHeader(await generateNewsPage(pageNum));
  } else if (pageNum >= 300 && pageNum <= 359) {
    return addHeader(await generateSportsPage(pageNum));
  } else if (pageNum >= 360 && pageNum <= 399) {
    return addHeader(await generateCulturePage(pageNum));
  } else if (pageNum >= 400 && pageNum <= 499) {
    return addHeader(await generateEducationPage(pageNum));
  } else if (pageNum >= 700 && pageNum <= 799) {
    return addHeader(await generateMelodyPage(pageNum));
  } else if (pageNum >= 800 && pageNum <= 899) {
    return addHeader(await generateNostalgiaPage(pageNum));
  }

  // Page not found
  return addHeader(generateNotFoundPage(pageNum));
}

function generateNotFoundPage(pageNum: number): TeletextPage {
  const grid = createEmptyGrid();

  setRow(grid, 8, centerText("SAYFA BULUNAMADI"), "red", "black");
  setRow(grid, 10, centerText(`Sayfa ${pageNum} mevcut değil`), "yellow", "black");
  setRow(grid, 12, centerText("Ana sayfaya dönmek için 100 tuşlayın"), "cyan", "black");

  return {
    number: pageNum,
    title: "HATA",
    rows: grid,
    fastText: { red: 100, green: null, yellow: null, cyan: null },
  };
}
