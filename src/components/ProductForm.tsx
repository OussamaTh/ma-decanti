"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { ImagePlus, X } from "lucide-react";
import { saveProduct, type FormState } from "@/lib/actions";
import { GENDERS } from "@/lib/utils";
import { compressInputFiles } from "@/lib/compress";
import SubmitButton from "./SubmitButton";

export type ProductFormData = {
  id: number;
  name: string;
  inspiredBy: string;
  description: string;
  notes: string;
  gender: string;
  images: string[];
  price5: number | null;
  price10: number | null;
  shipping: number | null;
  shippingMax: number | null;
  inStock: boolean;
};

export default function ProductForm({ product }: { product?: ProductFormData }) {
  const [state, action] = useFormState<FormState, FormData>(saveProduct, undefined);
  const [kept, setKept] = useState<string[]>(product?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {product && <input type="hidden" name="id" value={product.id} />}
      {kept.map((src) => <input key={src} type="hidden" name="keep" value={src} />)}

      <div className="space-y-5">
        <Field label="Nom du parfum *">
          <input name="name" required defaultValue={product?.name} className="field" placeholder="Ex : Nuit d’Ambre" />
        </Field>
        <Field label="Inspiré de">
          <input name="inspiredBy" defaultValue={product?.inspiredBy} className="field" placeholder="Ex : Inspiré de Sauvage" />
        </Field>
        <Field label="Notes olfactives (séparées par des virgules)">
          <input name="notes" defaultValue={product?.notes} className="field" placeholder="Bergamote, Ambre, Vanille" />
        </Field>
        <Field label="Description">
          <textarea name="description" rows={5} defaultValue={product?.description} className="field" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Prix du décant 5 ml (MAD)">
            <input name="price5" type="number" min={1} defaultValue={product?.price5 ?? ""} className="field" placeholder="Ex : 60" />
          </Field>
          <Field label="Prix du décant 10 ml (MAD)">
            <input name="price10" type="number" min={1} defaultValue={product?.price10 ?? ""} className="field" placeholder="Ex : 100" />
          </Field>
        </div>
        <p className="-mt-2 text-xs text-sage">Laissez un prix vide si ce format n’est pas proposé.</p>

        <div>
          <p className="mb-1.5 text-sm font-medium">Frais de livraison (MAD)</p>
          <div className="grid grid-cols-2 gap-4">
            <input name="shipping" type="number" min={0} defaultValue={product?.shipping ?? ""} className="field" placeholder="À partir de : 19" aria-label="Frais de livraison minimum" />
            <input name="shippingMax" type="number" min={0} defaultValue={product?.shippingMax ?? ""} className="field" placeholder="Jusqu’à : 35" aria-label="Frais de livraison maximum" />
          </div>
          <p className="mt-1.5 text-xs text-sage">
            Vide : le prix affiché est final. 0 : « Livraison incluse ». Un montant : il s’ajoute au prix. Avec un second montant, le client voit une fourchette (ex : 19 à 35 MAD).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Genre">
            <select name="gender" defaultValue={product?.gender ?? "mixte"} className="field">
              {GENDERS.map((g) => <option key={g.value} value={g.value}>{g.label}</option>)}
            </select>
          </Field>
          <label className="flex items-end gap-3 pb-2.5 text-sm font-medium">
            <input type="checkbox" name="inStock" defaultChecked={product?.inStock ?? true} className="h-4 w-4 accent-[#C98A2E]" />
            En stock
          </label>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-semibold">Images *</p>

        {kept.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {kept.map((src) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-md bg-glass">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="h-full w-full object-cover" />
                <button type="button" onClick={() => setKept(kept.filter((k) => k !== src))}
                  className="absolute right-1 top-1 rounded-full bg-ink/80 p-1 text-glass hover:bg-red-700" aria-label="Retirer cette image">
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {previews.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="aspect-square rounded-md object-cover ring-2 ring-amber" />
            ))}
          </div>
        )}

        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-line bg-glass px-4 py-8 text-center text-sm text-sage hover:border-amber">
          <ImagePlus />
          <span>Ajouter des images (JPG, PNG, WebP — 5 Mo max)</span>
          <input
            type="file" name="images" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only"
            onChange={async (e) => {
              const files = await compressInputFiles(e.currentTarget);
              setPreviews(files.map((f) => URL.createObjectURL(f)));
            }}
          />
        </label>

        {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}

        <SubmitButton>{product ? "Enregistrer les modifications" : "Ajouter le parfum"}</SubmitButton>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}