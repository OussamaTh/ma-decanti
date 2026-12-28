import Link from "next/link";
import { Instagram } from "lucide-react";
import Logo from "./Logo";
import { INSTAGRAM_URL } from "@/lib/utils";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-mist/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-5 text-sm font-medium sm:gap-6">
          <Link href="/#packs" className="transition-colors hover:text-amber-deep">Packs</Link>
          <Link href="/#catalogue" className="transition-colors hover:text-amber-deep">Catalogue</Link>
          <Link href="/#contact" className="transition-colors hover:text-amber-deep">Contact</Link>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Ma Decanti"
            className="rounded-full p-2 transition hover:bg-ink hover:text-glass"
          >
            <Instagram size={18} />
          </a>
        </nav>
      </div>
    </header>
  );
}
