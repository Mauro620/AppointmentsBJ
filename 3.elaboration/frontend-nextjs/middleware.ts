import { NextRequest, NextResponse } from "next/server";

const PRIVATE_ROUTES = ["/dashboard", "/reports"];

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPrivateRoute = PRIVATE_ROUTES.some((route) => path.startsWith(route));

  if (!isPrivateRoute) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get("access_token")?.value;
  if (!accessToken) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/reports/:path*"],
};
