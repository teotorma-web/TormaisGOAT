"use server";

import { z } from "zod";
import {
  dbFailure,
  failure,
  formObject,
  success,
  zodFailure,
  type ActionState,
} from "@/lib/admin/form";
import { ADMINS, AuthError, requireActionRole } from "@/lib/auth";

const schema = z.object({
  full_name: z.preprocess(
    (v) => (typeof v === "string" ? v.trim() : v),
    z.string().max(120, "Najviše 120 znakova."),
  ),
  role: z.enum(["", "admin", "urednik", "fotograf"], { error: "Odaberite ulogu." }),
});

export async function saveUser(
  userId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const { user, supabase } = await requireActionRole(ADMINS);
    const parsed = schema.safeParse(formObject(formData));
    if (!parsed.success) return zodFailure(parsed.error);
    const role = parsed.data.role || null;

    // Administrator ne može sam sebi oduzeti pristup (inače nitko ne bi mogao vratiti ovlasti).
    if (userId === user.id && role !== "admin") {
      return failure("Ne možete sami sebi oduzeti ulogu administratora.", {
        role: "Zamolite drugog administratora.",
      });
    }

    const { error } = await supabase
      .from("profiles")
      .update({ full_name: parsed.data.full_name || null, role })
      .eq("id", userId);
    if (error) return dbFailure(error);
    return success("Korisnik je spremljen.");
  } catch (e) {
    if (e instanceof AuthError) return failure(e.message);
    throw e;
  }
}
