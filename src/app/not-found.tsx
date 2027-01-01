import TeletextSet from "@/components/TeletextSet";

/** Next.js keeps /404 for itself, so no page in the broadcast has that number. */
export default function NotFound() {
  return <TeletextSet number={404} initialPage={null} />;
}
