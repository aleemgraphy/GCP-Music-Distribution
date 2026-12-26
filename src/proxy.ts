import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextFetchEvent, NextRequest, NextResponse } from "next/server";

const protectedRoutes = createRouteMatcher(["/dashboard(.*)", "/admin(.*)", "/account(.*)"]);
const clerkMiddlewareHandler = clerkMiddleware(async (auth, request) => {
  if (protectedRoutes(request)) {
    const session = await auth();
    if (!session.userId) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("redirect_url", request.url);
      return NextResponse.redirect(signInUrl);
    }
  }
});

export function proxy(request: NextRequest, event: NextFetchEvent) {
  if (!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
    if (process.env.NODE_ENV === "production" && protectedRoutes(request)) {
      return new NextResponse("Authentication is not configured.", { status: 503 });
    }
    return NextResponse.next();
  }
  return clerkMiddlewareHandler(request, event);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
