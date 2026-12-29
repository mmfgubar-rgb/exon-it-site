import { permanentRedirect } from "next/navigation";
export default function Page({ params }: { params: { slug: string } }) {
  permanentRedirect(`/${encodeURIComponent(params.slug)}`);
}
