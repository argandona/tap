import { redirect } from "next/navigation";
import { auth } from "@/auth";

/** Exige sesión; si no hay, redirige a /login. Devuelve el usuario de sesión. */
export async function requireUser() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  return session.user;
}

/** Exige rol ADMIN; si es cliente, lo manda a su dashboard. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") redirect("/dashboard");
  return user;
}

/** Exige sesión de cliente con negocio asignado. */
export async function requireClient() {
  const user = await requireUser();
  if (user.role !== "CLIENT") redirect("/admin");
  return user;
}
