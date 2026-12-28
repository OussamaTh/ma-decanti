import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { genderLabel, parseImages } from "@/lib/utils";
import ProductGallery from "@/components/ProductGallery";
import ProductBuy from "@/components/ProductBuy";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const p = await prisma.product.findUnique({ where: { slug: params.slug } });
  return { title: p ? `${p.name} — Ma Decanti` : "Parfum introuvable — Ma Decanti" };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } });
  if (!product) notFound();

  const images = parseImages(product.images);
  const notes = product.notes.split(",").map((n) => n.trim()).filter(Boolean);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <Link href="/#catalogue" className="inline-flex items-center gap-2 text-sm text-sage hover:text-ink">
        <ArrowLeft size={16} /> Retour au catalogue
      </Link>

      <div className="mt-8 grid animate-fade-up gap-10 md:grid-cols-2 lg:gap-16">
        <ProductGallery images={images} alt={product.name} />

        <div>
          <p className="text-sm text-sage">
            {genderLabel(product.gender)}{product.inspiredBy ? ` · ${product.inspiredBy}` : ""}
          </p>
          <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>

          {notes.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {notes.map((n) => (
                <span key={n} className="rounded-full bg-glass px-3 py-1 text-sm">{n}</span>
              ))}
            </div>
          )}

          {product.description && (
            <p className="mt-6 max-w-prose whitespace-pre-line leading-relaxed text-sage">{product.description}</p>
          )}

          <div className="mt-10 border-t border-line pt-8">
            <ProductBuy
              name={product.name}
              price5={product.price5}
              price10={product.price10}
              shippingEnabled={product.shippingEnabled}
              inStock={product.inStock}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
