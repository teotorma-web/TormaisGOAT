"use client";

import Link from "next/link";
import { sendContactMessage } from "@/lib/forms/actions";
import { PublicConsent, PublicForm, PublicInput, PublicSubmit } from "./public-form";

export function ContactForm() {
  return (
    <PublicForm action={sendContactMessage} dark className="mt-6 flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <PublicInput
          name="name"
          label="Ime i prezime"
          required
          autoComplete="name"
          maxLength={120}
        />
        <PublicInput
          name="email"
          type="email"
          label="E-mail adresa"
          required
          autoComplete="email"
          maxLength={254}
        />
      </div>
      <PublicInput
        name="subject"
        label="Tema"
        maxLength={160}
        placeholder="npr. suradnja, sponzorstvo, utakmice"
      />
      <PublicInput name="message" label="Poruka" required multiline maxLength={5000} />
      <PublicConsent name="privola">
        Pristajem da klub koristi moje podatke samo za odgovor na ovaj upit (
        <Link href="/privatnost" className="underline underline-offset-2 hover:text-white">
          pravila privatnosti
        </Link>
        ).
      </PublicConsent>
      <p className="text-sm text-green-100">
        Za upis djeteta u školu košarke koristite obrazac na stranici{" "}
        <Link href="/upisi" className="underline underline-offset-2 hover:text-white">
          Upiši dijete
        </Link>
        .
      </p>
      <div>
        <PublicSubmit>Pošalji poruku</PublicSubmit>
      </div>
    </PublicForm>
  );
}
