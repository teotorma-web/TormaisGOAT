"use client";

import Link from "next/link";
import { sendEnrollmentRequest } from "@/lib/forms/actions";
import { AGE_GROUPS } from "@/lib/forms/enrollment";
import { PublicConsent, PublicForm, PublicInput, PublicSelect, PublicSubmit } from "./public-form";

export function EnrollmentForm() {
  return (
    <PublicForm action={sendEnrollmentRequest} dark className="mt-6 flex flex-col gap-4">
      <PublicInput
        name="name"
        label="Ime i prezime roditelja"
        required
        autoComplete="name"
        maxLength={120}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <PublicInput
          name="email"
          type="email"
          label="E-mail adresa"
          required
          autoComplete="email"
          maxLength={254}
        />
        <PublicInput
          name="phone"
          type="tel"
          label="Telefon (nije obavezno)"
          autoComplete="tel"
          maxLength={30}
        />
      </div>
      <PublicSelect name="age_group" label="Dob djeteta" options={AGE_GROUPS} required />
      <PublicInput
        name="message"
        label="Pitanje ili napomena (nije obavezno)"
        multiline
        maxLength={2000}
      />
      <PublicConsent name="privola">
        Pristajem da klub koristi ove podatke samo za dogovor oko upisa i probnog treninga (
        <Link href="/privatnost" className="underline underline-offset-2 hover:text-white">
          pravila privatnosti
        </Link>
        ).
      </PublicConsent>
      <p className="text-sm text-green-100">
        Ime i ostale podatke o djetetu ne upisujte ovdje – dogovorit ćemo ih osobno na treningu.
      </p>
      <div>
        <PublicSubmit>Pošalji upit</PublicSubmit>
      </div>
    </PublicForm>
  );
}
