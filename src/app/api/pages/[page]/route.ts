import { getPage } from "@/lib/pages";
import { parsePageNumber } from "@/lib/pages/directory";

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const number = parsePageNumber((await params).page);
  const page = number === null ? null : await getPage(number);
  if (!page) return Response.json({ error: "Not on air" }, { status: 404 });
  return Response.json(page, {
    headers: { "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=300" },
  });
}