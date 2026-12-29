import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Gift, MessageCircle } from "lucide-react";
import { loadPackBySlug } from "@/lib/packs";
import { formatMAD, itemPrice, packOrderMessage, parseImages, whatsappLink } from "@/lib/utils";
import ProductGallery from "@/components/ProductGallery";
import ShippingNote from "@/components/ShippingNote";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const data = await loadPackBySlug(params.slug);
  return { title: data ? `${data.pack.name} — Ma Decanti` : "Pack introuvable — Ma Decanti" };
}

export default async function PackPage({ params }: { params: { slug: string } }) {
  const data = await loadPackBySlug(params.slug);
  if (!data) notFound();

  const { pack, items, gift, regular } = data;
  const saving = regular - pack.price;
  const message = packOrderMessage(
    pack.name,
    items.map((i) => ({ name: i.product.name, ml: i.ml })),
    pack.price,
    pack.shippingEnabled,
    gift ? { name: gift.product.name } : null
  );

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/#packs" className="inline-flex items-center gap-2 text-sm text-sage hover:text-ink">
        <ArrowLeft size={16} /> Retour aux packs
      </Link>

      <div className="mt-8 grid animate-fade-up gap-10 md:grid-cols-2 lg:gap-16">
        <ProductGallery images={parseImages(pack.images)} alt={pack.name} />

        <div>
          <p className="text-sm text-sage">
            Pack de {items.length} décant{items.length > 1 ? "s" : ""}{gift ? " + 1 offert" : ""}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{pack.name}</h1>

          {pack.description && (
            <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-sage">{pack.description}</p>
          )}

          <div className="mt-8">
            <p className="text-sm font-semibold">Dans ce pack</p>
            <ul className="mt-3 divide-y divide-line overflow-hidden rounded-xl bg-glass">
              {items.map((i, idx) => (
                <li key={idx}>
                  <Link href={`/produits/${i.product.slug}`} className="flex items-center justify-between px-4 py-3 text-sm transition-colors hover:bg-mist hover:text-amber-deep">
                    <span><b className="font-semibold">{i.product.name}</b> <span className="text-sage">· {i.ml} ml</span></span>
                    {/* <span className="text-sage">{formatMAD(itemPrice(i.product, i.ml) ?? 0)}</span> */}
                  </Link>
                </li>
              ))}
              {gift && (
                <li>
                  <Link href={`/produits/${gift.product.slug}`} className="flex items-center justify-between bg-amber/15 px-4 py-3 text-sm transition-colors hover:bg-amber/25">
                    <span className="flex items-center gap-2">
                      <Gift size={16} className="text-amber-deep" aria-hidden />
                      <b className="font-semibold">{gift.product.name}</b>
                      <span className="text-sage">· 10 ml</span>
                    </span>
                    <span className="rounded-full bg-amber px-2.5 py-0.5 text-xs font-semibold text-ink">Offert</span>
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="mt-10 border-t border-line pt-8">
            <p className="font-display text-4xl">
              {formatMAD(pack.price)}
              {saving > 0 && <span className="ml-3 text-lg text-sage line-through">{formatMAD(regular)}</span>}
            </p>
            {saving > 0 && <p className="mt-2 text-sm font-semibold text-amber-deep">Vous économisez {formatMAD(saving)}</p>}
            {pack.shippingEnabled && <ShippingNote className="mt-2 text-sm" />}

            {pack.inStock ? (
              <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-5 w-full sm:w-auto">
                <MessageCircle size={18} /> Commander ce pack sur WhatsApp
              </a>
            ) : (
              <p className="mt-5 rounded-lg bg-glass px-4 py-3 text-sm text-sage">Ce pack est momentanément épuisé.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
