import { MessageCircle } from "lucide-react";
import Logo from "./Logo";
import { whatsappLink } from "@/lib/utils";

export default function Footer() {
  return (
    <footer id="contact" className="mt-24 bg-ink text-glass">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 md:grid-cols-2">
        <div>
          <Logo className="text-3xl" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-glass/70">
            Des décants de parfums de dupes 100% Originales et Authentics, pour sentir bon sans vider votre portefeuille.
          </p>
        </div>
        <div className="md:text-right">
          <p className="font-display text-2xl">Une question, une recommandation ?</p>
          <a href={whatsappLink("Bonjour Ma Decanti, j'ai une question.")} target="_blank" rel="noopener noreferrer"
             className="btn mt-5 bg-amber text-ink hover:bg-glass">
            <MessageCircle size={18} /> Écrire sur WhatsApp
          </a>
        </div>
      </div>
      <div className="space-y-2 border-t border-glass/15 px-5 py-6 text-center text-xs text-glass/55">
        <p>Ce site ne collecte aucune donnée sur ses visiteurs. Les commandes se font par message direct sur WhatsApp.</p>
        <p>© {new Date().getFullYear()} Ma Decanti. Les parfums « inspirés de » sont des créations indépendantes, non affiliées aux marques citées.</p>
      </div>
    </footer>
  );
}
