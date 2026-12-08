"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { isActive, mainNav } from "@/lib/navigation";
import { cn } from "@/lib/utils/cn";

function NavList({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-1">
      {mainNav.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative block px-3 py-2 font-display text-base font-semibold tracking-wider uppercase transition-colors",
                "after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:origin-left after:bg-orange-500 after:transition-transform after:duration-300",
                active
                  ? "text-white after:scale-x-100"
                  : "text-white/75 after:scale-x-0 hover:text-white hover:after:scale-x-100",
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveNavList() {
  return <NavList pathname={usePathname()} />;
}

/**
 * usePathname uz cacheComponents može suspendirati na dinamičkim rutama,
 * pa je aktivno stanje u Suspense granici; fallback su isti linkovi bez oznake.
 */
export function NavLinks() {
  return (
    <Suspense fallback={<NavList pathname={null} />}>
      <ActiveNavList />
    </Suspense>
  );
}
