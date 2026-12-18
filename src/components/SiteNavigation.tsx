"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { signOut } from "next-auth/react";

type Props = { authenticated: boolean; role?: string };

export default function SiteNavigation({ authenticated, role }: Props) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const links = authenticated
    ? [
        { href: "/", label: "Dashboard" },
        { href: "/daily-entry", label: "Daily Entry" },
        { href: "/reports", label: "Saved Reports" },
        ...(role === "ADMIN" ? [{ href: "/admin/users", label: "User Management" }] : []),
      ]
    : [{ href: "/login", label: "Sign in" }, { href: "/setup", label: "Initial setup" }];

  const linkClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
      pathname === href
        ? "bg-emerald-50 text-emerald-900"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href={authenticated ? "/" : "/login"} className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-800 text-sm font-black text-white">BR</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-slate-950 sm:text-base">BRAC Microfinance</span>
            <span className="block text-xs text-slate-500">Daily Report</span>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} className={linkClass(link.href)}>
              {link.label}
            </Link>
          ))}
          {authenticated ? (
            <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="ml-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Sign out
            </button>
          ) : null}
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          {authenticated ? (
            <button type="button" onClick={() => signOut({ callbackUrl: "/login" })} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700">
              Sign out
            </button>
          ) : null}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            <span aria-hidden="true" className="text-xl leading-none">{menuOpen ? "×" : "☰"}</span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav id="mobile-navigation" aria-label="Mobile navigation" className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined} onClick={() => setMenuOpen(false)} className={linkClass(link.href)}>
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}

export function SiteFooter({ authenticated, role }: Props) {
  const links = authenticated
    ? [
        { href: "/", label: "Dashboard" },
        { href: "/daily-entry", label: "Daily Entry" },
        { href: "/reports", label: "Saved Reports" },
        ...(role === "ADMIN" ? [{ href: "/admin/users", label: "User Management" }] : []),
      ]
    : [{ href: "/login", label: "Sign in" }, { href: "/setup", label: "Initial setup" }];

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div>
          <p className="text-sm font-bold text-slate-900">BRAC Microfinance Daily Report</p>
          <p className="mt-1 text-xs text-slate-500">Daily reporting and record management.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-4 gap-y-2">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm text-slate-600 underline-offset-4 hover:text-emerald-800 hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} BRAC Microfinance</p>
      </div>
    </footer>
  );
}
