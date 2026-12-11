"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import {
  createContext,
  startTransition,
  use,
  useActionState,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from "react";
import { initialState, type ActionState } from "@/lib/admin/action-state";
import { HONEYPOT, STARTED } from "@/lib/forms/spam";
import { cn } from "@/lib/utils/cn";

type Action = (prev: ActionState, data: FormData) => Promise<ActionState>;

const FormCtx = createContext<{ state: ActionState; pending: boolean; dark: boolean }>({
  state: initialState,
  pending: false,
  dark: false,
});

/**
 * Javni obrazac: radi i bez čekanja hidracije (progressive enhancement),
 * najavljuje poruke čitačima ekrana i nakon uspjeha skriva polja.
 */
export function PublicForm({
  action,
  children,
  dark = false,
  className,
  successExtra,
}: {
  action: Action;
  children: ReactNode;
  dark?: boolean;
  className?: string;
  successExtra?: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  // Kad je obrazac postao interaktivan (botovi ga šalju odmah).
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  const messageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.ok && state.at) messageRef.current?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div
        ref={messageRef}
        tabIndex={-1}
        role="status"
        className={cn(
          "flex items-start gap-3 rounded-2xl p-5 outline-none",
          dark ? "bg-white/10 text-white" : "bg-green-50 text-green-950",
        )}
      >
        <CheckCircle2
          aria-hidden="true"
          className={cn("mt-0.5 size-6 shrink-0", dark ? "text-yellow-400" : "text-green-700")}
        />
        <div>
          <p className="font-semibold">{state.message}</p>
          {successExtra}
        </div>
      </div>
    );
  }

  return (
    <FormCtx value={{ state, pending, dark }}>
      <form
        action={formAction}
        noValidate
        className={className}
        onSubmit={(e) => {
          // Ručno slanje: React inače nakon slanja isprazni polja, pa bi se
          // kod greške izgubio upisani tekst.
          e.preventDefault();
          if (pending) return;
          const data = new FormData(e.currentTarget);
          data.set(STARTED, String(startedAt.current));
          startTransition(() => formAction(data));
        }}
      >
        {/* Zamka za botove: ljudi ovo polje ne vide i ne ispunjavaju. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Web stranica
            <input type="text" name={HONEYPOT} tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        {children}
        {state.message && !state.ok && (
          <p
            role="alert"
            className={cn("text-sm font-semibold", dark ? "text-orange-300" : "text-orange-700")}
          >
            {state.message}
          </p>
        )}
      </form>
    </FormCtx>
  );
}

function useField(name: string) {
  const { state, dark } = use(FormCtx);
  return { error: state.fieldErrors?.[name], dark };
}

const inputBase =
  "w-full rounded-2xl border px-4 py-3 text-base transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-orange-500";

export function PublicInput({
  name,
  label,
  type = "text",
  required,
  autoComplete,
  multiline,
  hideLabel,
  placeholder,
  maxLength,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  multiline?: boolean;
  hideLabel?: boolean;
  placeholder?: string;
  maxLength?: number;
}) {
  const id = useId();
  const { error, dark } = useField(name);
  const cls = cn(
    inputBase,
    dark
      ? "border-white/25 bg-white/5 text-white placeholder:text-white/50"
      : "border-neutral-300 bg-white text-neutral-900 placeholder:text-neutral-500",
    error && (dark ? "border-orange-300" : "border-orange-700"),
  );
  const common = {
    id,
    name,
    required,
    placeholder,
    maxLength,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-e` : undefined,
    className: cls,
  };
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn(
          "text-sm font-semibold",
          hideLabel && "sr-only",
          dark ? "text-white" : "text-neutral-800",
        )}
      >
        {label}
        {required && (
          <span aria-hidden="true" className={dark ? "text-orange-300" : "text-orange-700"}>
            {" "}
            *
          </span>
        )}
      </label>
      {multiline ? (
        <textarea rows={6} {...common} />
      ) : (
        <input type={type} autoComplete={autoComplete} {...common} />
      )}
      {error && (
        <p
          id={`${id}-e`}
          className={cn("text-sm font-medium", dark ? "text-orange-300" : "text-orange-700")}
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function PublicConsent({ name, children }: { name: string; children: ReactNode }) {
  const id = useId();
  const { error, dark } = useField(name);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-e` : undefined}
          className="mt-1 size-5 shrink-0 accent-orange-500"
        />
        <label htmlFor={id} className={cn("text-sm", dark ? "text-green-100" : "text-neutral-700")}>
          {children}
        </label>
      </div>
      {error && (
        <p
          id={`${id}-e`}
          className={cn("text-sm font-medium", dark ? "text-orange-300" : "text-orange-700")}
        >
          {error}
        </p>
      )}
    </div>
  );
}

export function PublicSubmit({ children, className }: { children: ReactNode; className?: string }) {
  const { pending } = use(FormCtx);
  return (
    <button
      type="submit"
      disabled={pending}
      aria-disabled={pending}
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-6 font-display font-bold tracking-wider text-green-950 uppercase transition-colors hover:bg-orange-300 disabled:opacity-60",
        className,
      )}
    >
      {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
      {pending ? "Šaljem…" : children}
    </button>
  );
}

export function PublicSelect({
  name,
  label,
  options,
  required,
}: {
  name: string;
  label: string;
  options: readonly string[];
  required?: boolean;
}) {
  const id = useId();
  const { error, dark } = useField(name);
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={cn("text-sm font-semibold", dark ? "text-white" : "text-neutral-800")}
      >
        {label}
        {required && (
          <span aria-hidden="true" className={dark ? "text-orange-300" : "text-orange-700"}>
            {" "}
            *
          </span>
        )}
      </label>
      <select
        id={id}
        name={name}
        required={required}
        defaultValue=""
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-e` : undefined}
        className={cn(
          inputBase,
          "appearance-auto",
          dark
            ? "border-white/25 bg-green-950 text-white"
            : "border-neutral-300 bg-white text-neutral-900",
          error && (dark ? "border-orange-300" : "border-orange-700"),
        )}
      >
        <option value="" disabled>
          Odaberite…
        </option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
      {error && (
        <p
          id={`${id}-e`}
          className={cn("text-sm font-medium", dark ? "text-orange-300" : "text-orange-700")}
        >
          {error}
        </p>
      )}
    </div>
  );
}
