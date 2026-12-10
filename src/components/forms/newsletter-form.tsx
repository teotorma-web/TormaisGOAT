"use client";

import Link from "next/link";
import { subscribeNewsletter } from "@/lib/forms/actions";
import { PublicConsent, PublicForm, PublicInput, PublicSubmit } from "./public-form";

export function NewsletterForm() {
  return (
    <PublicForm
      action={subscribeNewsletter}
      dark
      className="mt-4 flex flex-col gap-3"
      successExtra={
        <p className="mt-1 text-sm text-green-100">
          Ne vidite je? Provjerite mapu neželjene pošte.
        </p>
      }
    >
      <PublicInput
        name="email"
        type="email"
        label="E-mail adresa"
        hideLabel
        required
        autoComplete="email"
        placeholder="vas@email.hr"
        maxLength={254}
      />
      <PublicConsent name="privola">
        Želim primati vijesti kluba e-poštom. Odjava je moguća u svakoj poruci.{" "}
        <Link href="/privatnost" className="underline underline-offset-2 hover:text-white">
          Privatnost
        </Link>
      </PublicConsent>
      <PublicSubmit>Prijavi se</PublicSubmit>
    </PublicForm>
  );
}
