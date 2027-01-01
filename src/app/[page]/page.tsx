import type { Metadata } from "next";
import { redirect } from "next/navigation";
import TeletextSet from "@/components/TeletextSet";
import { getPage } from "@/lib/pages";
import { HOME_PAGE, parsePageNumber } from "@/lib/pages/directory";

/** Live pages are rebuilt at most once a minute. */
export const revalidate = 60;

interface PageProps {
  params: Promise<{ page: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const number = parsePageNumber((await params).page);
  const page = number === null ? null : await getPage(number);
  if (!page) return { robots: { index: false } };
  return { title: `${page.number} ${page.title} - TELEGÜN` };
}

export default async function TeletextPageRoute({ params }: PageProps) {
  const number = parsePageNumber((await params).page);
  if (number === null) redirect(`/${HOME_PAGE}`);
  return <TeletextSet number={number} initialPage={await getPage(number)} />;
}

/** Only pages without live data, so a build never depends on other sites. */
export function generateStaticParams() {
  const pages = [300, 400, 401, 402, 403, 406, 700, 701, 702, 703, 704, 705, 706, 707, 708, 709, 710, 800, 801, 802, 803, 804, 805, 899];
  return pages.map((page) => ({ page: String(page) }));
}