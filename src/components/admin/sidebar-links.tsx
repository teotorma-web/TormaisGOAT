"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AdminNavItem } from "./nav-items";
import { cn } from "@/lib/utils/cn";

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
}

export function SidebarLinks({ groups }: { groups: { group: string; items: AdminNavItem[] }[] }) {
  const pathname = usePathname();
  return (
    <>
      {groups.map((g) => (
        <div key={g.group}>
          <p className="px-3 pb-1 text-xs font-semibold tracking-widest text-green-300 uppercase">
            {g.group}
          </p>
          <ul className="flex flex-col gap-0.5">
            {g.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      active ? "bg-white text-green-950" : "text-green-50 hover:bg-white/10",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </>
  );
}
