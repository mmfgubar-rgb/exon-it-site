import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { restoreSite } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function POST() {
  if (!isAuthed()) {
    return NextResponse.json({ error: "Нужен вход" }, { status: 401 });
  }
  const data = await restoreSite();
  return NextResponse.json(data);
}
