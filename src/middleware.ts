import { NextResponse, type NextRequest } from "next/server";

const publicPaths = ["/", "/login", "/search", "/devices", "/help"];
const publicApiPaths = ["/api/auth", "/api/health"];
const publicReadApiPaths = ["/api/devices", "/api/reviews"];
const sessionCookie = "better-auth.session_token";

function isPublicPath(pathname: string) {
  return publicPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isPublicApiPath(pathname: string) {
  return publicApiPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isPublicReadApiPath(pathname: string, method: string) {
  return (
    method === "GET" &&
    publicReadApiPaths.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  );
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(sessionCookie)?.value);

  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api")) {
    if (isPublicApiPath(pathname) || isPublicReadApiPath(pathname, request.method) || hasSession) {
      return NextResponse.next();
    }
    return NextResponse.json({ error: { message: "Authentication required" } }, { status: 401 });
  }

  if (!hasSession) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
