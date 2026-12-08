import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "gatherly_token";

/**
 * Fast guard for /dashboard routes.
 * Full JWT and active-account verification still runs in requireServerSession().
 */
export function proxy(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/dashboard") && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
