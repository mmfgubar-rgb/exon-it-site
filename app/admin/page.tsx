import type { Metadata } from "next";
import { ContentEditor } from "@/components/admin/ContentEditor";

export const metadata: Metadata = {
  title: "Содержание — EXONIT",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ContentEditor />;
}
