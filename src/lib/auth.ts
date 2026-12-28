import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "ms_admin_session";
const SESSION_TTL_DAYS = Number(process.env.SESSION_TTL_DAYS || "7");

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const key = crypto.scryptSync(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, hashHex] = parts;
  if (!salt || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const derived = crypto.scryptSync(password, salt, expected.length, {
    N: 16384,
    r: 8,
    p: 1,
  });
  if (expected.length !== derived.length) return false;
  return crypto.timingSafeEqual(expected, derived);
}

function hashSessionToken(token: string): string {
  const secret = process.env.SESSION_SECRET || "local-dev-fallback-change-in-prod";
  return crypto.createHmac("sha256", secret).update(token).digest("hex");
}

function isRequestSecure(req?: Request | NextRequest): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto) return proto.split(",")[0].trim() === "https";
    return req.url.startsWith("https://");
  }
  return process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false;
}

export function verifyCsrfOrigin(req: Request | NextRequest): boolean {
  const method = req.method.toUpperCase();
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return true;

  const origin = req.headers.get("origin");
  const referer = req.headers.get("referer");
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());
  if (siteUrl) {
    try {
      allowedHosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // ignore invalid URL
    }
  }

  const candidate = origin || referer;
  if (!candidate) {
    // Allow non-browser local scripts only if sec-fetch-site isn't cross-site
    const fetchSite = req.headers.get("sec-fetch-site");
    return !fetchSite || fetchSite === "same-origin" || fetchSite === "none";
  }

  try {
    const candidateHost = new URL(candidate).host.toLowerCase();
    return allowedHosts.has(candidateHost);
  } catch {
    return false;
  }
}

export async function createAdminSession(
  userId: string,
  req?: Request | NextRequest
) {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  const ipAddress =
    req?.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req?.headers.get("x-real-ip") ||
    null;
  const userAgent = req?.headers.get("user-agent")?.slice(0, 300) || null;

  await prisma.adminSession.create({
    data: {
      tokenHash,
      userId,
      expiresAt,
      ipAddress,
      userAgent,
    },
  });

  // Best-effort cleanup of expired sessions
  prisma.adminSession
    .deleteMany({ where: { expiresAt: { lt: new Date() } } })
    .catch(() => {});

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isRequestSecure(req),
    path: "/",
    expires: expiresAt,
  });

  return { expiresAt };
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken || rawToken.length < 20) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.adminSession.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          avatarUrl: true,
        },
      },
    },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() <= Date.now()) {
    await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
    return null;
  }

  return { sessionId: session.id, user: session.user };
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    await prisma.adminSession
      .deleteMany({ where: { tokenHash } })
      .catch(() => {});
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAdminPage() {
  const session = await getSessionUser();
  if (!session) {
    const hdrs = await headers();
    const pathname = hdrs.get("x-invoke-path") || "/admin";
    redirect(`/admin/login?next=${encodeURIComponent(pathname)}`);
  }
  return session.user;
}

export async function requireAdminApi(req: Request | NextRequest) {
  if (!verifyCsrfOrigin(req)) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Invalid request origin (CSRF check failed)." },
        { status: 403 }
      ),
    };
  }

  const session = await getSessionUser();
  if (!session) {
    return {
      user: null,
      error: NextResponse.json(
        { error: "Unauthorized. Please sign in as admin." },
        { status: 401 }
      ),
    };
  }

  return { user: session.user, error: null };
}
