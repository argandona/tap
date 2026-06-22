"use server";

import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";

export type LoginState = { error: string | null };

export async function authenticate(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  try {
    // redirectTo "/" → la raíz reenvía según rol. Lanza NEXT_REDIRECT (re-throw).
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirectTo: "/",
    });
    return { error: null };
  } catch (error) {
    if (error instanceof AuthError) {
      return { error: "Email o contraseña incorrectos." };
    }
    // Redirect u otros errores deben propagarse.
    throw error;
  }
}

export async function logout() {
  await signOut({ redirectTo: "/login" });
}
