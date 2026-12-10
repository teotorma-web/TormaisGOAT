import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Prijava" };

export default function Page() {
  return (
    <main className="grid min-h-dvh place-items-center bg-green-950 px-5 py-12">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="flex flex-col items-center gap-3 text-center">
          <Image src="/brand/kk-koprivnica-logo.png" alt="" width={64} height={73} />
          <h1 className="font-display text-3xl font-extrabold text-green-950 uppercase">
            Prijava za djelatnike
          </h1>
          <p className="text-sm text-neutral-600">
            Pristup imaju samo djelatnici kluba kojima je administrator dodijelio ulogu.
          </p>
        </div>
        <div className="mt-8">
          <Suspense fallback={<div className="h-64" />}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mt-6 text-center text-sm">
          <Link href="/" className="text-green-700 underline underline-offset-4">
            Natrag na stranicu kluba
          </Link>
        </p>
      </div>
    </main>
  );
}
