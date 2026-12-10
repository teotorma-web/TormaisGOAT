"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { failure, success, zodFailure, type ActionState } from "@/lib/admin/form";
import { getCurrentUser } from "@/lib/auth";
import { createSessionClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.email("Unesite valjanu e-mail adresu."),
  password: z.string().min(1, "Unesite lozinku."),
  next: z.string().optional(),
});

/** Dopušta preusmjeravanje samo unutar admina (sprječava otvoreno preusmjeravanje). */
function safeNext(next: string | undefined) {
  return next && /^\/admin(\/[\w\-/]*)?$/.test(next) ? next : "/admin";
}

export async function signIn(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) return zodFailure(parsed.error);

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    // Ista poruka za krivi e-mail i krivu lozinku (ne otkrivamo koji računi postoje).
    if (error.status === 429) return failure("Previše pokušaja. Pričekajte nekoliko minuta.");
    return failure("E-mail ili lozinka nisu točni.");
  }
  redirect(safeNext(parsed.data.next));
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut();
  redirect("/admin/prijava");
}

const passwordSchema = z
  .object({
    password: z
      .string()
      .min(12, "Lozinka mora imati najmanje 12 znakova.")
      .max(128, "Lozinka smije imati najviše 128 znakova."),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    path: ["confirm"],
    message: "Lozinke se ne podudaraju.",
  });

export async function changePassword(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return failure("Niste prijavljeni.");

  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return zodFailure(parsed.error);

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    console.error("[admin] promjena lozinke:", error.code, error.message);
    if (error.code === "same_password")
      return failure("Nova lozinka mora biti drugačija od stare.");
    if (error.code === "weak_password")
      return failure("Lozinka je preslaba. Odaberite dužu lozinku.");
    return failure("Promjena lozinke nije uspjela.");
  }
  return success("Lozinka je promijenjena.");
}
