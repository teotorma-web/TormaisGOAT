"use client";

import { CheckCircle2, CircleAlert, Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { startTransition, useActionState } from "react";
import { initialState, type ActionState } from "@/lib/admin/action-state";
import { confirmNewsletter, unsubscribeAction } from "@/lib/forms/actions";

const actions = { potvrda: confirmNewsletter, odjava: unsubscribeAction } as const;

/**
 * Potvrda i odjava traže klik na gumb (ne događaju se samim otvaranjem
 * poveznice), jer programi za e-poštu znaju sami "posjetiti" poveznice.
 */
export function TokenAction({ kind, label }: { kind: keyof typeof actions; label: string }) {
  const token = useSearchParams().get("token") ?? "";
  const [state, run, pending] = useActionState<ActionState>(
    actions[kind].bind(null, token),
    initialState,
  );

  if (!token) {
    return (
      <p role="alert" className="flex items-center gap-2 font-semibold text-orange-700">
        <CircleAlert aria-hidden="true" className="size-5" />
        Poveznica nije potpuna. Otvorite je ponovno iz e-poruke.
      </p>
    );
  }
  if (state.message) {
    return (
      <p
        role={state.ok ? "status" : "alert"}
        className={`flex items-start gap-2 text-lg font-semibold ${state.ok ? "text-green-800" : "text-orange-700"}`}
      >
        {state.ok ? (
          <CheckCircle2 aria-hidden="true" className="mt-1 size-5 shrink-0" />
        ) : (
          <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
        )}
        {state.message}
      </p>
    );
  }
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(run)}
      className="inline-flex h-12 items-center gap-2 rounded-full bg-orange-500 px-6 font-display font-bold tracking-wider text-green-950 uppercase hover:bg-orange-300 disabled:opacity-60"
    >
      {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
      {label}
    </button>
  );
}
