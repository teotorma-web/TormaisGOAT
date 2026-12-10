import Link from "next/link";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Container } from "@/components/ui/container";
import { footerNav } from "@/lib/navigation";
import { site } from "@/lib/site";
import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-green-950 text-white">
      <div
        aria-hidden="true"
        className="h-1 bg-gradient-to-r from-green-500 via-orange-500 to-yellow-400"
      />

      <Container className="grid gap-12 py-16 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-5 max-w-xs text-green-100">
            Službena stranica Košarkaškog kluba Koprivnica.
          </p>
          <p className="mt-2 font-display text-sm font-semibold tracking-[0.3em] text-yellow-400 uppercase">
            Od {site.foundedYear}.
          </p>
        </div>

        <nav aria-label="Podnožje" className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
          {footerNav.map((group) => (
            <div key={group.title}>
              <h2 className="font-display text-sm font-bold tracking-[0.2em] text-white/60 uppercase">
                {group.title}
              </h2>
              <ul className="mt-4 space-y-2">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-green-100 transition-colors hover:text-orange-500"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="lg:col-span-3">
          <h2 className="font-display text-sm font-bold tracking-[0.2em] text-white/60 uppercase">
            Newsletter
          </h2>
          <p className="mt-4 text-green-100">Vijesti i rasporedi utakmica na vaš e-mail.</p>
          <NewsletterForm />
        </div>
      </Container>

      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-6 text-sm text-white/60 sm:flex-row sm:justify-between">
          <p>© {site.name}. Sva prava pridržana.</p>
          <Link href="/privatnost" className="transition-colors hover:text-white">
            Pravila privatnosti
          </Link>
        </Container>
      </div>
    </footer>
  );
}
