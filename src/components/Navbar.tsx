import Link from "next/link";
import Logo from "./Logo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-mist/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="flex items-center gap-5 text-sm font-medium sm:gap-6">
          <Link href="/#packs" className="hover:text-amber-deep">Packs</Link>
          <Link href="/#catalogue" className="hover:text-amber-deep">Catalogue</Link>
  {/*         <Link href="/#formats" className="hidden hover:text-amber-deep sm:inline">Nos formats</Link> */}
          <Link href="/#contact" className="hover:text-amber-deep">Contact</Link>
        </nav>
      </div>
    </header>
  );
}
