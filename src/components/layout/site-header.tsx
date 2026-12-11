"use client";

import { useEffect, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils/cn";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";

/** Fiksni header: proziran na vrhu stranice, tamnozelen nakon skrolanja. */
export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding] duration-300",
        scrolled
          ? "bg-green-950/95 py-2 shadow-lg shadow-black/20 backdrop-blur"
          : "bg-transparent py-4",
      )}
    >
      <Container className="flex items-center justify-between gap-6">
        <Logo compact={scrolled} />
        <nav aria-label="Glavna navigacija" className="hidden xl:block">
          <NavLinks />
        </nav>
        <div className="flex items-center gap-3">
          <ButtonLink href="/upisi" size="sm" className="hidden sm:inline-flex">
            Upiši dijete
          </ButtonLink>
          <MobileNav />
        </div>
      </Container>
    </header>
  );
}
