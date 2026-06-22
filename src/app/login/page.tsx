import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  // Si ya hay sesión, reenviar según rol.
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "ADMIN" ? "/admin" : "/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-gray-900">TAP — Acceso</h1>
        <p className="mt-1 mb-6 text-sm text-gray-500">
          Ingresa con tu cuenta de administrador o de negocio.
        </p>
        <LoginForm />
      </div>
    </main>
  );
}
