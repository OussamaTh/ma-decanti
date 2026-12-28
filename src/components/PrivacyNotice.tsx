"use client";

import { useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";

const STORAGE_KEY = "decanti-privacy-seen";

export default function PrivacyNotice() {
  const [visible, setVisible] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Affiché uniquement à la première visite
  useEffect(() => {
    try {
      if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  useEffect(() => {
    if (visible) buttonRef.current?.focus();
  }, [visible]);

  const dismiss = () => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setVisible(false);
  };

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[60] grid animate-fade-in place-items-center bg-ink/60 px-5" role="dialog" aria-modal="true" aria-labelledby="privacy-title">
      <div className="w-full max-w-md animate-pop rounded-2xl bg-glass p-7 shadow-2xl">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-amber"><ShieldCheck size={22} /></span>

        <h2 id="privacy-title" className="mt-5 font-display text-3xl leading-tight">Votre vie privée, simplement.</h2>
        <p className="mt-3 leading-relaxed text-sage">
          Ma Decanti ne collecte aucune donnée sur vous : pas de compte, pas de formulaire, pas de suivi.
          Passer commande, c’est simplement envoyer un message WhatsApp avec le détail de votre article (nom, format et prix).
          Vous restez libre de confirmer ou non.
        </p>

        <p lang="ar" dir="rtl" className="mt-4 border-t border-line pt-4 leading-relaxed text-sage">
          لا يجمع هذا الموقع أي بيانات عنك. الطلب مجرد رسالة واتساب بسيطة تتضمن تفاصيل المنتج (الاسم، الحجم، الثمن).
          وأنت من يقرر تأكيد الطلب أو لا.
        </p>

        <button ref={buttonRef} onClick={dismiss} className="btn btn-primary mt-6 w-full">J’ai compris · فهمت</button>
      </div>
    </div>
  );
}
