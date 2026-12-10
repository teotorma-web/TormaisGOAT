import { ExternalLink, LogOut, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { adminNav } from "@/components/admin/nav-items";
import { SidebarLinks } from "@/components/admin/sidebar-links";
import { getCurrentUser, roleLabels } from "@/lib/auth";
import { signOut } from "../auth-actions";

/** Izbornik prema ulozi prijavljenog korisnika (čita sesiju, pa je u Suspenseu). */
async function Navigation() {
  const user = await getCurrentUser();
  const role = user?.role;
  const groups = adminNav
    .map((g) => ({ ...g, items: g.items.filter((i) => role && i.roles.includes(role)) }))
    .filter((g) => g.items.length > 0);

  return (
    <>
      <nav aria-label="Admin izbornik" className="flex flex-col gap-5">
        {groups.length ? (
          <SidebarLinks groups={groups} />
        ) : (
          <p className="px-3 text-sm text-green-100">
            Vaš račun još nema dodijeljenu ulogu. Javite se administratoru kluba.
          </p>
        )}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-4">
        <p className="truncate px-3 text-sm font-semibold text-white">
          {user?.fullName ?? user?.email}
        </p>
        <p className="px-3 text-xs text-green-200">{role ? roleLabels[role] : "Bez uloge"}</p>
        <form action={signOut} className="mt-3">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-green-50 hover:bg-white/10"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Odjava
          </button>
        </form>
      </div>
    </>
  );
}

function NavFallback() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col gap-2 motion-reduce:animate-none"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className="h-8 rounded-lg bg-white/10" />
      ))}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-3">
      <Image src="/brand/kk-koprivnica-logo.png" alt="" width={36} height={41} />
      <span className="font-display text-lg leading-none font-extrabold text-white uppercase">
        KK Koprivnica
        <span className="block text-xs font-semibold tracking-widest text-yellow-400">Admin</span>
      </span>
    </Link>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16rem_1fr]">
      <a
        href="#admin-sadrzaj"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2"
      >
        Preskoči na sadržaj
      </a>

      {/* Mobitel: gornja traka s izbornikom na rasklapanje */}
      <details className="group sticky top-0 z-40 bg-green-950 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 [&::-webkit-details-marker]:hidden">
          <Brand />
          <span className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-white ring-1 ring-white/20">
            <Menu aria-hidden="true" className="size-4" />
            Izbornik
          </span>
        </summary>
        <div className="flex max-h-[80dvh] flex-col gap-5 overflow-y-auto px-4 pb-5">
          <Suspense fallback={<NavFallback />}>
            <Navigation />
          </Suspense>
        </div>
      </details>

      {/* Računalo: stalni bočni izbornik */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto bg-green-950 p-4 lg:flex">
        <Brand />
        <Suspense fallback={<NavFallback />}>
          <Navigation />
        </Suspense>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 px-3 text-xs text-green-200 hover:text-white"
        >
          <ExternalLink aria-hidden="true" className="size-3.5" />
          Otvori javnu stranicu
        </Link>
      </aside>

      <main id="admin-sadrzaj" tabIndex={-1} className="min-w-0 px-4 py-8 sm:px-8 lg:py-10">
        {children}
      </main>
    </div>
  );
}
