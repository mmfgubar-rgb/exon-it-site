import { NextResponse } from "next/server";
import { adminConfigured, isAuthed, passwordMatches, sessionCookie } from "@/lib/auth";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ok: isAuthed() });
}

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "ADMIN_PASSWORD не задан" }, { status: 503 });
  }
  const body = (await request.json().catch(() => null)) as { password?: string } | null;
  if (!body?.password || !passwordMatches(body.password)) {
    return NextResponse.json({ error: "Неверный пароль" }, { status: 401 });
  }
  const cookie = sessionCookie();
  if (!cookie) {
    return NextResponse.json({ error: "ADMIN_SECRET не задан" }, { status: 503 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie.name, cookie.value, cookie.options);
  return response;
}

export function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set("exon_session", "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
