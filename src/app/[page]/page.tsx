import TeletextScreen from "@/components/TeletextScreen";
import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ page: string }>;
}

export default async function TeletextPage({ params }: PageProps) {
  const { page } = await params;
  const pageNum = parseInt(page, 10);

  // Validate page number
  if (isNaN(pageNum) || pageNum < 100 || pageNum > 899) {
    redirect("/100");
  }

  return <TeletextScreen initialPage={pageNum} />;
}

export async function generateStaticParams() {
  // Pre-generate main pages for faster loading
  const pages = [
    100, 101, 110, 120,
    300, 310, 311, 312, 330, 340, 350,
    700, 701, 702, 703, 704, 705, 706, 707, 708, 709, 710,
    800, 801, 802, 803, 804, 805,
  ];

  return pages.map((page) => ({ page: page.toString() }));
}
