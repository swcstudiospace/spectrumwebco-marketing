import { NextResponse } from "next/server";
import { canonicalOrigin, origin } from "@/lib/http";
import { confirm, isToken } from "@/lib/newsletter";

export async function GET(request: Request) {
  const base = origin(request);
  const token = new URL(request.url).searchParams.get("token");
  if (!isToken(token)) return NextResponse.redirect(`${base}/newsletter?status=invalid`);
  try {
    const ok = await confirm(token as string, canonicalOrigin());
    return NextResponse.redirect(`${base}/newsletter?status=${ok ? "confirmed" : "invalid"}`);
  } catch {
    return NextResponse.redirect(`${base}/newsletter?status=failed`);
  }
}
