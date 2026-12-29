import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { isSiteDocument, readSite, writeSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export function GET() {
  if (!isAuthed()) {
    return NextResponse.json({ error: "Нужен вход" }, { status: 401 });
  }
  return NextResponse.json(readSite());
}

export async function PUT(request: Request) {
  if (!isAuthed()) {
    return NextResponse.json({ error: "Нужен вход" }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  if (!isSiteDocument(body)) {
    return NextResponse.json({ error: "Проверьте адреса сайтов партнёров и идентификаторы продуктов и проектов. Адрес должен начинаться с https:// или http://." }, { status: 400 });
  }
  await writeSite(body);
  return NextResponse.json({ ok: true });
}
