"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { formatMAD, productOrderMessage, shippingTotalText, whatsappLink } from "@/lib/utils";

type Props = { name: string; price5: number | null; price10: number | null; shipping: number | null; inStock: boolean };

export default function ProductBuy({ name, price5, price10, shipping, inStock }: Props) {
  const sizes = [
    ...(price5 ? [{ ml: 5, price: price5 }] : []),
    ...(price10 ? [{ ml: 10, price: price10 }] : []),
  ];
  const [selected, setSelected] = useState(sizes[sizes.length - 1]?.ml ?? 5);
  const current = sizes.find((s) => s.ml === selected) ?? sizes[0];
  if (!current) return null;

  return (
    <div>
      <p className="text-sm font-semibold">Choisissez votre format</p>
      <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Format du décant">
        {sizes.map((s) => (
          <button
            key={s.ml}
            role="radio"
            aria-checked={s.ml === selected}
            onClick={() => setSelected(s.ml)}
            className={`rounded-xl border-2 px-4 py-3 text-left transition-colors ${
              s.ml === selected ? "border-ink bg-glass" : "border-line hover:border-sage"
            }`}
          >
            <span className="block font-display text-2xl">{s.ml} ml</span>
            <span className="text-sm text-sage">{formatMAD(s.price)}</span>
          </button>
        ))}
      </div>

      <p className="mt-8 font-display text-4xl">{formatMAD(current.price)}</p>
      {shippingTotalText(current.price, shipping) && (
        <p className="mt-1 text-sm text-sage">A partir de {shippingTotalText(current.price, shipping)}</p>
      )}

      {inStock ? (
        <a
          href={whatsappLink(productOrderMessage(name, current.ml, current.price, shipping))}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary mt-5 w-full sm:w-auto"
        >
          <MessageCircle size={18} /> Commander sur WhatsApp
        </a>
      ) : (
        <p className="mt-5 rounded-lg bg-glass px-4 py-3 text-sm text-sage">Ce parfum est momentanément épuisé.</p>
      )}
    </div>
  );
}
