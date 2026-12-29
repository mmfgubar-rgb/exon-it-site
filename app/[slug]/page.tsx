import { catalogMetadata, renderCatalog } from "@/lib/catalogPage";
import { readSite } from "@/lib/content";

export const dynamic = "force-dynamic";
function kindFor(slug: string) {
  const site = readSite();
  return Object.values(site.locales).some(copy => copy.products.items.some(item => item.id === slug)) ? "products" : "projects";
}
export function generateMetadata({ params }: { params: { slug: string } }) {
  return catalogMetadata(kindFor(params.slug), params.slug);
}
export default function Page({ params }: { params: { slug: string } }) {
  return renderCatalog(kindFor(params.slug), params.slug);
}
