import type { DefaultSession } from "next-auth";

type AppRole = "ADMIN" | "CLIENT";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: AppRole;
      businessId: string | null;
    } & DefaultSession["user"];
  }

  interface User {
    role: AppRole;
    businessId: string | null;
  }
}

// next-auth/jwt solo re-exporta @auth/core/jwt; hay que augmentar el origen.
declare module "@auth/core/jwt" {
  interface JWT {
    role: AppRole;
    businessId: string | null;
  }
}
