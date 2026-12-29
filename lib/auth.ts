import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "exon_session";

function expectedToken() {
  const secret = process.env.ADMIN_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  if (!secret || !password) return null;
  return createHmac("sha256", secret).update(`exon-admin:${password}`).digest("hex");
}

export function adminConfigured() {
  return Boolean(process.env.ADMIN_SECRET && process.env.ADMIN_PASSWORD);
}

export function isAuthed() {
  const token = expectedToken();
  const got = cookies().get(COOKIE)?.value;
  if (!token || !got || token.length !== got.length) return false;
  return timingSafeEqual(Buffer.from(token), Buffer.from(got));
}

export function sessionCookie() {
  const token = expectedToken();
  if (!token) return null;
  return {
    name: COOKIE,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    },
  };
}

export function passwordMatches(input: string) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return false;
  const a = Buffer.from(input);
  const b = Buffer.from(password);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
