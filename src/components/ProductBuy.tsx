"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { formatMAD, productOrderMessage, whatsappLink } from "@/lib/utils";
import ShippingNote from "./ShippingNote";

type Props = {
  name: string;
  price5: number | null;
  price10: number | null;
  shippingEnabled: boolean;
  inStock: boolean;
};

export default function ProductBuy({ name, price5, price10, shippingEnabled, inStock }: Props) {
  const sizes = [
    ...(price10 ? [{ ml: 10, price: price10 }] : []),
    ...(price5 ? [{ ml: 5, price: price5 }] : []),
  ];
  const [selected, setSelected] = useState(sizes[0]?.ml ?? 10);
  const current = sizes.find((s) => s.ml === selected) ?? sizes[0];
  if (!current) return null;

  return (
    <div>
      {sizes.length > 1 ? (
        <>
          <p className="text-sm font-semibold">Choisissez votre format</p>
          <div className="mt-3 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Format du décant">
            {sizes.map((s) => (
              <button
                key={s.ml}
                role="radio"
                aria-checked={s.ml === selected}
                onClick={() => setSelected(s.ml)}
                className={`rounded-xl border-2 px-4 py-3 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                  s.ml === selected ? "border-ink bg-glass" : "border-line hover:border-sage"
                }`}
              >
                <span className="block font-display text-2xl">{s.ml} ml</span>
                <span className="text-sm text-sage">{formatMAD(s.price)}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <p className="inline-block rounded-full border border-line px-4 py-1.5 text-sm font-semibold">
          Décant {current.ml} ml
        </p>
      )}

      <p className="mt-6 font-display text-4xl">{formatMAD(current.price)}</p>
      {shippingEnabled && <ShippingNote className="mt-2 text-sm" />}

      {inStock ? (
        <a
          href={whatsappLink(productOrderMessage(name, current.ml, current.price, shippingEnabled))}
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
