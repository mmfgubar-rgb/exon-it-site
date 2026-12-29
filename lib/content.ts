import fs from "fs";
import path from "path";
import type { SiteDocument } from "./types";
import { safeWebsite } from "./website";

const file = path.join(process.cwd(), "content", "site.json");
const fallback = path.join(process.cwd(), "content", "site.default.json");

export function readSite(): SiteDocument {
  const raw = fs.readFileSync(file, "utf8");
  return JSON.parse(raw) as SiteDocument;
}

export async function writeSite(data: SiteDocument) {
  const tmp = `${file}.tmp`;
  await fs.promises.writeFile(tmp, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await fs.promises.rename(tmp, file);
}

export async function restoreSite() {
  const raw = await fs.promises.readFile(fallback, "utf8");
  const data = JSON.parse(raw) as SiteDocument;
  await writeSite(data);
  return data;
}

export function isSiteDocument(value: unknown): value is SiteDocument {
  if (!value || typeof value !== "object") return false;
  const doc = value as SiteDocument;
  if (!doc.locales?.ru || !doc.locales?.en || !doc.brand) return false;
  for (const locale of ["ru", "en"] as const) {
    const copy = doc.locales[locale];
    if (!Array.isArray(copy.products?.items) || !Array.isArray(copy.cases?.items)) return false;
    const validIds = (items: Array<{ id: string }>) =>
      items.every(item => item && typeof item.id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id)) &&
      new Set(items.map(item => item.id)).size === items.length;
    if (!validIds(copy.products.items) || !validIds(copy.cases.items)) return false;
    const reserved = new Set(["products", "projects", "privacy", "admin", "api"]);
    if (copy.products.items.some(item => reserved.has(item.id))) return false;
    if (copy.cases.items.some(item => reserved.has(item.id) || copy.products.items.some(product => product.id === item.id))) return false;
    const projectIds = new Set(copy.cases.items.map(item => item.id));
    if (!copy.products.items.every(item => Array.isArray(item.points) && Array.isArray(item.modules) &&
      item.modules.every(module => Array.isArray(module.points)) && Array.isArray(item.projectIds) &&
      item.projectIds.every(id => projectIds.has(id)))) return false;
    if (!copy.cases.items.every(item => Array.isArray(item.points) && Array.isArray(item.technologies))) return false;
    if (!Array.isArray(copy.cases.partners) || copy.cases.partners.some(partner =>
      partner.website != null && (typeof partner.website !== "string" || (partner.website.trim() !== "" && !safeWebsite(partner.website)))
    )) return false;
  }
  const productIds = new Set(Object.values(doc.locales).flatMap(copy => copy.products.items.map(item => item.id)));
  if (Object.values(doc.locales).some(copy => copy.cases.items.some(item => productIds.has(item.id)))) return false;
  return true;
}
