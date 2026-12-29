"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Instagram, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { INSTAGRAM_URL } from "@/lib/utils";

const links = [
  { href: "/#packs", label: "Packs" },
  { href: "/#catalogue", label: "Catalogue" },
  { href: "/#contact", label: "Contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-mist/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <div onClick={() => setOpen(false)}>
          <Logo />
        </div>

        <div className="flex items-center gap-2 sm:gap-6">
          {/* Desktop links */}
          <nav className="hidden items-center gap-6 text-sm font-medium sm:flex">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="transition-colors hover:text-amber-deep">
                {l.label}
              </Link>
            ))}
          </nav>

          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Ma Decanti"
            className="rounded-full p-2 transition hover:bg-ink hover:text-glass"
          >
            <Instagram size={18} />
          </a>

          {/* Hamburger button (small screens) */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="rounded-full p-2 sm:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <nav id="mobile-menu" className="border-t border-line px-5 py-2 sm:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3 text-base font-medium transition-colors hover:text-amber-deep"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}