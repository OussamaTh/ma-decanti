import Link from "next/link";
import { LogOut } from "lucide-react";
import Logo from "@/components/Logo";
import { logout } from "@/lib/actions";
import { getAdminUsername } from "@/lib/auth";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const username = await getAdminUsername();
  return (
    <>
      <header className="border-b border-line bg-glass">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-6">
            <Logo />
            <span className="rounded-full bg-ink px-3 py-0.5 text-xs text-glass">Admin</span>
            <nav className="flex gap-5 text-sm font-medium">
              <Link href="/admin" className="hover:text-amber-deep">Produits</Link>
              <Link href="/admin/packs" className="hover:text-amber-deep">Packs</Link>
              <Link href="/admin/carrousel" className="hover:text-amber-deep">Carrousel</Link>
            </nav>
          </div>
          <div className="flex items-center gap-5 text-sm font-medium">
            {username && <span className="hidden text-sage sm:inline">Connecté : {username}</span>}
            <Link href="/" target="_blank" className="hover:text-amber-deep">Voir le site</Link>
            <form action={logout}>
              <button className="inline-flex items-center gap-1.5 hover:text-amber-deep"><LogOut size={15} /> Déconnexion</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </>
  );
}
