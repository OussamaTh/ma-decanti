"use client";

import { useEffect, useRef, useState } from "react";
import { useFormState } from "react-dom";
import { ImagePlus } from "lucide-react";
import { addSlide, type FormState } from "@/lib/actions";
import { compressInputFiles } from "@/lib/compress";
import SubmitButton from "./SubmitButton";

export default function SlideForm() {
  const [state, action] = useFormState<FormState, FormData>(addSlide, undefined);
  const formRef = useRef<HTMLFormElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Après un ajout réussi, on vide le formulaire
  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
      setPreview(null);
    }
  }, [state]);

  return (
    <form ref={formRef} action={action} className="grid gap-6 rounded-xl bg-glass p-6 md:grid-cols-[1fr_1.2fr]">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-line bg-mist/50 text-center text-sm text-sage hover:border-amber">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Aperçu" className="aspect-[16/9] w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-2 px-4 py-10">
            <ImagePlus />
            Choisir une image (JPG, PNG, WebP)
          </span>
        )}
        <input
          type="file"
          name="image"
          required
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="sr-only"
          onChange={async (e) => {
            const files = await compressInputFiles(e.currentTarget, 2000);
            setPreview(files[0] ? URL.createObjectURL(files[0]) : null);
          }}
        />
      </label>

      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Texte sur l’image (facultatif)</span>
          <input name="title" maxLength={80} className="field" placeholder="Ex : Nouveaux arrivages" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Lien au clic (facultatif)</span>
          <input name="link" className="field" placeholder="/packs/mon-pack ou https://…" />
        </label>
        {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
        {state?.success && <p role="status" className="rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Image ajoutée au carrousel.</p>}
        <SubmitButton pending="Envoi…">Ajouter au carrousel</SubmitButton>
      </div>
    </form>
  );
}
