"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { ImagePlus, Plus, X } from "lucide-react";
import { savePack, type FormState } from "@/lib/actions";
import { formatMAD } from "@/lib/utils";
import { compressInputFiles } from "@/lib/compress";
import SubmitButton from "./SubmitButton";

type ProductOption = { id: number; name: string; price5: number | null; price10: number | null };
type Row = { productId: number; ml: number };
export type PackFormData = {
  id: number; name: string; description: string; images: string[];
  price: number; shipping: number | null; items: Row[]; inStock: boolean;
};

export default function PackForm({ pack, products }: { pack?: PackFormData; products: ProductOption[] }) {
  const [state, action] = useFormState<FormState, FormData>(savePack, undefined);
  const [kept, setKept] = useState<string[]>(pack?.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>(pack?.items ?? []);

  const byId = (id: number) => products.find((p) => p.id === id);
  const sizesOf = (id: number, current?: number) => {
    const p = byId(id);
    const sizes = [...(p?.price5 ? [5] : []), ...(p?.price10 ? [10] : [])];
    if (current && !sizes.includes(current)) sizes.push(current);
    return sizes;
  };
  const priceOf = (r: Row) => {
    const p = byId(r.productId);
    return (r.ml === 5 ? p?.price5 : p?.price10) ?? 0;
  };
  const regular = rows.reduce((s, r) => s + priceOf(r), 0);

  const update = (i: number, patch: Partial<Row>) =>
    setRows(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const addRow = () => {
    const p = products[0];
    if (p) setRows([...rows, { productId: p.id, ml: sizesOf(p.id)[0] ?? 5 }]);
  };

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      {pack && <input type="hidden" name="id" value={pack.id} />}
      {kept.map((src) => <input key={src} type="hidden" name="keep" value={src} />)}
      {rows.map((r, i) => <input key={i} type="hidden" name="item" value={`${r.productId}:${r.ml}`} />)}

      <div className="space-y-5">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Nom du pack *</span>
          <input name="name" required defaultValue={pack?.name} className="field" placeholder="Ex : Pack Découverte Ambre" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Description</span>
          <textarea name="description" rows={4} defaultValue={pack?.description} className="field" />
        </label>

        <div>
          <p className="mb-2 text-sm font-medium">Décants du pack *</p>
          {products.length === 0 ? (
            <p className="rounded-lg bg-glass px-4 py-3 text-sm text-sage">Ajoutez d’abord des parfums pour pouvoir créer un pack.</p>
          ) : (
            <div className="space-y-2">
              {rows.map((r, i) => (
                <div key={i} className="flex gap-2">
                  <select
                    value={r.productId}
                    onChange={(e) => {
                      const id = Number(e.target.value);
                      update(i, { productId: id, ml: sizesOf(id)[0] ?? 5 });
                    }}
                    className="field flex-1" aria-label="Parfum"
                  >
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                  <select value={r.ml} onChange={(e) => update(i, { ml: Number(e.target.value) })} className="field w-28" aria-label="Format">
                    {sizesOf(r.productId, r.ml).map((ml) => <option key={ml} value={ml}>{ml} ml</option>)}
                  </select>
                  <button type="button" onClick={() => setRows(rows.filter((_, idx) => idx !== i))}
                    className="rounded-md p-2 text-red-700 hover:bg-red-50" aria-label="Retirer ce décant"><X size={16} /></button>
                </div>
              ))}
              <button type="button" onClick={addRow} className="btn btn-ghost !py-2">
                <Plus size={16} /> Ajouter un décant
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">Prix du pack (MAD) *</span>
            <input name="price" type="number" min={1} required defaultValue={pack?.price} className="field" />
          </label>
          <div className="flex flex-col justify-end pb-2.5 text-sm">
            <span className="text-sage">Prix séparés</span>
            <b>{formatMAD(regular)}</b>
          </div>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Frais de livraison (MAD)</span>
          <input name="shipping" type="number" min={0} defaultValue={pack?.shipping ?? ""} className="field" placeholder="Ex : 19" />
          <span className="mt-1.5 block text-xs text-sage">
            Vide : le prix affiché est final. 0 : « Livraison incluse ». Sinon : le montant s’ajoute au prix (ex : 40 + 19).
          </span>
        </label>
        <label className="flex items-center gap-3 text-sm font-medium">
          <input type="checkbox" name="inStock" defaultChecked={pack?.inStock ?? true} className="h-4 w-4 accent-[#C98A2E]" />
          En stock
        </label>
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
          <input type="file" name="images" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only"
            onChange={async (e) => {
              const files = await compressInputFiles(e.currentTarget);
              setPreviews(files.map((f) => URL.createObjectURL(f)));
            }} />
        </label>

        {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{state.error}</p>}
        <SubmitButton>{pack ? "Enregistrer les modifications" : "Créer le pack"}</SubmitButton>
      </div>
    </form>
  );
}
