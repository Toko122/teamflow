import jwt from "jsonwebtoken";
import { NextRequest, NextResponse } from "next/server";

const APP_HOME = "/features/dashboard";
const LOGIN_PAGE = "/features/auth/pages/login";

const GUEST_ONLY = [
    "/",
    "/features/pricing/page",
    "/features/auth/pages",
];

const matches = (pathname: string, route: string) =>
    pathname === route || (route !== "/" && pathname.startsWith(`${route}/`));

function isValidToken(token?: string) {
    if (!token) return false;

    try {
        jwt.verify(token, process.env.JWT!);
        return true;
    } catch {
        return false;
    }
}

export function proxy(req: NextRequest) {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get("token")?.value;
    const isLoggedIn = isValidToken(token);

    if (isLoggedIn && GUEST_ONLY.some((route) => matches(pathname, route))) {
        return NextResponse.redirect(new URL(APP_HOME, req.url));
    }

    if (!isLoggedIn && matches(pathname, APP_HOME)) {
        const response = NextResponse.redirect(new URL(LOGIN_PAGE, req.url));
        if (token) response.cookies.delete("token");
        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!_next|.*\\..*|features/auth/api).*)"],
};