"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const LINKS = [
  { href: "/#servizi", label: "Servizi" },
  { href: "/#progetti", label: "Progetti" },
  { href: "/blog", label: "Blog" },
  { href: "/chi-sono", label: "Chi sono" },
  { href: "/faq", label: "FAQ" },
];

export default function Nav() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const onScroll = () => setSettled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <header
      /* The border is always there and only its colour changes. Added on
         settle instead, it starts from currentColor — the near-white ink — and
         flashes a white rule under the bar before the transition darkens it. */
      className={`sticky top-0 z-[300] border-b transition-colors duration-200 ${
        settled
          ? "border-rule bg-base/92 backdrop-saturate-150"
          : "border-transparent bg-transparent"
      }`}
      style={{ ["--banner-height" as string]: "72px" }}
    >
      <div className="container flex h-[72px] items-center gap-lg">
        <Link
          href="/"
          aria-label="IN THE BOX STUDIO, torna alla home"
          className="mr-auto flex shrink-0 items-center gap-2.5"
        >
          <Image
            src="/logo-bianco.png"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 object-contain"
            priority
          />
          <span className="font-display text-[15px] leading-none tracking-[-0.01em] text-ink">
            In the Box Studio
          </span>
        </Link>

        <nav aria-label="Principale" className="hidden items-center gap-xl lg:flex">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-ink-2 transition-colors duration-200 hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/contatti" className="btn hidden h-11 min-h-11 lg:inline-flex">
          Parliamone
        </Link>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls="menu-mobile"
          aria-label={menuOpen ? "Chiudi il menu" : "Apri il menu"}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-rule bg-base-3/80 text-ink lg:hidden"
        >
          <span aria-hidden="true" className="relative block h-3 w-4">
            <span
              className={`absolute left-0 block h-px w-4 bg-ink transition-transform duration-200 ${
                menuOpen ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-4 bg-ink transition-transform duration-200 ${
                menuOpen ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </div>

      {menuOpen && (
        <div
          id="menu-mobile"
          className="border-t border-rule bg-base px-[var(--gutter)] py-lg lg:hidden"
        >
          <nav aria-label="Principale, mobile" className="flex flex-col">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="border-b border-rule-2 py-3.5 text-lg text-ink last:border-b-0"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/contatti"
            onClick={() => setMenuOpen(false)}
            className="btn mt-lg w-full justify-center"
          >
            Parliamone
          </Link>
        </div>
      )}
    </header>
  );
}
