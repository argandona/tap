import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Middleware edge-safe: usa authConfig (sin Prisma/bcrypt). El callback
// `authorized` decide el acceso por ruta y rol.
export default NextAuth(authConfig).auth;

export const config = {
  // Excluye assets estáticos; protege el resto según `authorized`.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.svg).*)"],
};
