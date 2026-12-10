import { ShieldCheck } from "lucide-react";
import Link from "next/link";

/** Napomena o fotografijama maloljetnika i zahtjevu za uklanjanje. */
export function PhotoPrivacyNote() {
  return (
    <aside className="flex gap-4 rounded-2xl border border-green-100 bg-green-50 p-5 text-green-950 sm:p-6">
      <ShieldCheck aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-green-700" />
      <div className="text-sm leading-relaxed sm:text-base">
        <p className="font-semibold">Zaštita privatnosti djece</p>
        <p className="mt-1">
          Fotografije na kojima su maloljetni igrači objavljujemo isključivo uz pisanu privolu
          roditelja ili skrbnika. Ako želite da uklonimo neku fotografiju,{" "}
          <Link
            href="/kontakt"
            className="font-semibold text-green-700 underline underline-offset-4"
          >
            javite nam se
          </Link>{" "}
          i uklonit ćemo je bez odgađanja.
        </p>
      </div>
    </aside>
  );
}
