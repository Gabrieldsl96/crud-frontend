import { NextResponse } from "next/server";
import { jwtVerify } from "jose";

const PUBLIC_ROUTES = ["/login", "/register"];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Ignora rotas públicas e assets estáticos
  if (
    PUBLIC_ROUTES.includes(pathname) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname === "/" ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|css|js|webp|avif)$/)
  ) {
    return NextResponse.next();
  }

  const token = request.cookies.get("accessToken")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) {
      // Em desenvolvimento sem secret configurado, permite passar
      return NextResponse.next();
    }
    await jwtVerify(token, new TextEncoder().encode(secret));
    return NextResponse.next();
  } catch {
    // Token inválido ou expirado — limpa o cookie e redireciona
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("token");
    return response;
  }
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
