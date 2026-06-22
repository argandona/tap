import type { NextAuthConfig } from "next-auth";

// Config edge-safe (sin Prisma/bcrypt): la usa el middleware.
// El provider Credentials (Node) se agrega en auth.ts.
export const authConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.businessId = user.businessId ?? null;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role = token.role;
        session.user.businessId = token.businessId ?? null;
      }
      return session;
    },
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;

      // Rutas públicas: login, landing pública y endpoints de Auth.js.
      const isPublic =
        pathname === "/login" ||
        pathname.startsWith("/d/") ||
        pathname.startsWith("/api/auth");
      if (isPublic) return true;

      // Solo ADMIN. Si está logueado pero es cliente, va a su dashboard.
      if (pathname.startsWith("/admin")) {
        if (!isLoggedIn) return false;
        if (role !== "ADMIN") {
          return Response.redirect(new URL("/dashboard", request.nextUrl));
        }
        return true;
      }

      // Cualquier usuario autenticado.
      if (pathname.startsWith("/dashboard") || pathname === "/") {
        return isLoggedIn;
      }

      return true;
    },
  },
} satisfies NextAuthConfig;
