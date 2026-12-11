"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { getLenis } from "@/lib/lenis-store";
import { mainNav } from "@/lib/navigation";
import { site } from "@/lib/site";

/**
 * Mobilni izbornik preko cijelog ekrana. Koristi nativni <dialog> (showModal),
 * koji sam zaključava fokus unutar izbornika, zatvara se na Esc i vraća fokus
 * na gumb koji ga je otvorio.
 */
export function MobileNav() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setOpen(false);
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      getLenis()?.stop();
      root.style.overflow = "hidden";
    } else {
      getLenis()?.start();
      root.style.overflow = "";
    }
  }, [open]);

  function show() {
    dialogRef.current?.showModal();
    setOpen(true);
  }

  function close() {
    dialogRef.current?.close();
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="mobilni-izbornik"
        className="inline-flex size-11 items-center justify-center rounded-full border-2 border-white/30 text-white transition-colors hover:border-white xl:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
        <span className="sr-only">Otvori izbornik</span>
      </button>

      <dialog
        ref={dialogRef}
        id="mobilni-izbornik"
        aria-label="Izbornik"
        data-lenis-prevent
        className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-green-950 text-white backdrop:bg-black/60 open:flex open:flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 sm:px-8">
          <span className="font-display text-xl font-extrabold tracking-wide uppercase">
            {site.name}
          </span>
          <button
            type="button"
            onClick={close}
            className="inline-flex size-11 items-center justify-center rounded-full border-2 border-white/30 transition-colors hover:border-white"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">Zatvori izbornik</span>
          </button>
        </div>

        <nav aria-label="Mobilna navigacija" className="flex-1 px-5 py-6 sm:px-8">
          <ul className="flex flex-col gap-1">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={close}
                  className="block border-b border-white/10 py-3 font-display text-4xl font-extrabold tracking-wide uppercase transition-colors hover:text-orange-500 sm:text-5xl"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 px-5 pb-8 sm:px-8">
          <ButtonLink href="/upisi" onClick={close} size="lg" className="w-full">
            Upiši dijete
          </ButtonLink>
          <ButtonLink
            href="/utakmice"
            onClick={close}
            size="lg"
            variant="outlineLight"
            className="w-full"
          >
            Raspored utakmica
          </ButtonLink>
        </div>
      </dialog>
    </>
  );
}
