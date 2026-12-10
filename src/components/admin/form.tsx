"use client";

import { CheckCircle2, Loader2, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  Fragment,
  startTransition,
  use,
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import { initialState, type ActionState } from "@/lib/admin/action-state";
import { cn } from "@/lib/utils/cn";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

export const StateContext = createContext<ActionState>(initialState);
export const PendingContext = createContext(false);

/**
 * Forma vezana uz Server Action. Šalje podatke ručno (ne prazni polja nakon
 * slanja, pa se unos ne izgubi kod greške), prikazuje poruku uspjeha/greške
 * (najavljuje je čitačima ekrana) i greške po poljima.
 */
export function ActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  version,
  confirm,
}: {
  action: Action;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  /**
   * Mijenja se kad se zapis u bazi promijeni (npr. updated_at). Polja se tada
   * ponovno iscrtaju sa stvarnim vrijednostima (server je možda nešto ispravio),
   * a poruka o spremanju ostaje.
   */
  version?: string;
  /** Ako je zadano, traži potvrdu prije slanja (npr. brisanje). */
  confirm?: string;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();

  // Nakon uspješnog dodavanja polja se iscrtaju ispočetka (i ona sa stanjem,
  // npr. učitana slika), a poruka o uspjehu ostaje.
  const [resetAt, setResetAt] = useState<number | undefined>();
  if (resetOnSuccess && state.ok && state.at !== resetAt) setResetAt(state.at);

  useEffect(() => {
    if (state.ok && state.redirectTo) router.push(state.redirectTo);
  }, [state, router]);

  return (
    <StateContext value={state}>
      <PendingContext value={pending}>
        <form
          ref={ref}
          noValidate
          className={className}
          onSubmit={(e) => {
            e.preventDefault();
            if (pending) return;
            if (confirm && !window.confirm(confirm)) return;
            const submitter = (e.nativeEvent as SubmitEvent).submitter;
            const data = new FormData(e.currentTarget, submitter);
            startTransition(() => formAction(data));
          }}
        >
          <Fragment key={`${version ?? ""}:${resetAt ?? ""}`}>{children}</Fragment>
        </form>
      </PendingContext>
    </StateContext>
  );
}

export function FormMessage({ className }: { className?: string }) {
  const state = use(StateContext);
  return (
    <div role="status" aria-live="polite" className={className}>
      {state.message && (
        <p
          key={state.at}
          className={cn(
            "flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium",
            state.ok ? "bg-green-50 text-green-800" : "bg-orange-100 text-orange-700",
          )}
        >
          {state.ok ? (
            <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          ) : (
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          )}
          {state.message}
        </p>
      )}
    </div>
  );
}

export function SubmitButton({
  children,
  variant = "primary",
  className,
  name,
  value,
}: {
  children: ReactNode;
  variant?: "primary" | "danger" | "secondary";
  className?: string;
  name?: string;
  value?: string;
}) {
  const pending = use(PendingContext);
  return (
    <button
      type="submit"
      name={name}
      value={value}
      disabled={pending}
      aria-disabled={pending}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 font-display text-sm font-bold tracking-wider uppercase transition-colors disabled:opacity-60",
        variant === "primary" && "bg-green-700 text-white hover:bg-green-800",
        variant === "secondary" &&
          "border-2 border-green-900/20 text-green-900 hover:border-green-900",
        variant === "danger" && "border-2 border-orange-700/30 text-orange-700 hover:bg-orange-100",
        className,
      )}
    >
      {pending && <Loader2 aria-hidden="true" className="size-4 animate-spin" />}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ polja */

const control =
  "w-full rounded-xl border border-neutral-300 bg-white px-3.5 py-2.5 text-base text-neutral-900 shadow-xs transition-colors placeholder:text-neutral-400 hover:border-neutral-400 aria-invalid:border-orange-700";

type FieldProps = {
  name: string;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
};

function useFieldError(name: string) {
  return use(StateContext).fieldErrors?.[name];
}

function Field({
  id,
  label,
  hint,
  required,
  error,
  className,
  children,
}: {
  id: string;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-neutral-800">
        {label}
        {required && (
          <span aria-hidden="true" className="text-orange-700">
            {" "}
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-neutral-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-orange-700">
          {error}
        </p>
      )}
    </div>
  );
}

function describedBy(id: string, hint: unknown, error: unknown) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export function TextField({
  name,
  label,
  hint,
  required,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"input">, "name">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      required={required}
      error={error}
      className={className}
    >
      <input
        id={id}
        name={name}
        required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, hint, error)}
        className={control}
        {...props}
      />
    </Field>
  );
}

export function TextArea({
  name,
  label,
  hint,
  required,
  className,
  ...props
}: FieldProps & Omit<ComponentProps<"textarea">, "name">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      required={required}
      error={error}
      className={className}
    >
      <textarea
        id={id}
        name={name}
        required={required}
        rows={4}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, hint, error)}
        className={cn(control, "min-h-24")}
        {...props}
      />
    </Field>
  );
}

export function SelectField({
  name,
  label,
  hint,
  required,
  className,
  options,
  placeholder,
  ...props
}: FieldProps &
  Omit<ComponentProps<"select">, "name"> & {
    options: { value: string; label: string }[];
    placeholder?: string;
  }) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <Field
      id={id}
      label={label}
      hint={hint}
      required={required}
      error={error}
      className={className}
    >
      <select
        id={id}
        name={name}
        required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, hint, error)}
        className={control}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Checkbox({
  name,
  label,
  hint,
  className,
  ...props
}: Omit<FieldProps, "required"> & Omit<ComponentProps<"input">, "name" | "type">) {
  const id = useId();
  const error = useFieldError(name);
  return (
    <div className={cn("flex gap-3", className)}>
      <input
        id={id}
        name={name}
        type="checkbox"
        aria-describedby={describedBy(id, hint, error)}
        className="mt-0.5 size-5 shrink-0 rounded accent-green-700"
        {...props}
      />
      <div>
        <label htmlFor={id} className="text-sm font-semibold text-neutral-800">
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-xs text-neutral-600">
            {hint}
          </p>
        )}
        {error && (
          <p id={`${id}-error`} className="text-sm font-medium text-orange-700">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

/** Grupa polja s naslovom (fieldset + legend). */
export function FieldGroup({
  legend,
  children,
  className,
}: {
  legend: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset
      className={cn("rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6", className)}
    >
      <legend className="px-1 font-display text-lg font-bold text-green-900 uppercase">
        {legend}
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}
