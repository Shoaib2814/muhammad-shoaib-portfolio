import { NextResponse } from "next/server";
import { destroyAdminSession, verifyCsrfOrigin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!verifyCsrfOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  await destroyAdminSession();
  return NextResponse.json({ ok: true });
}
