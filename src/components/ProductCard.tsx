import Link from "next/link";
import type { Product } from "@prisma/client";
import { formatMAD, genderLabel, parseImages, shippingShort } from "@/lib/utils";

export default function ProductCard({ product }: { product: Product }) {
  const images = parseImages(product.images);
  const [first, second] = images;

  return (
    <Link href={`/produits/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-glass">
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={first}
            alt={product.name}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              second ? "group-hover:opacity-0" : ""
            }`}
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sage">Pas d’image</div>
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={second}
            alt=""
            aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}
        {images.length > 1 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-2.5 py-1 text-xs text-glass">
            {images.length} photos
          </span>
        )}
        {!product.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-glass px-3 py-1 text-xs font-semibold text-sage">
            Épuisé
          </span>
        )}
      </div>

      <div className="mt-4">
        <p className="text-xs text-sage">{genderLabel(product.gender)}{product.inspiredBy ? ` · ${product.inspiredBy}` : ""}</p>
        <h3 className="mt-1 font-display text-xl leading-snug group-hover:text-amber-deep">{product.name}</h3>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {product.price5 && (
            <span className="rounded-full border border-line px-3 py-1">
              5 ml <b className="ml-1 font-semibold">{formatMAD(product.price5)}</b>
            </span>
          )}
          {product.price10 && (
            <span className="rounded-full border border-line px-3 py-1">
              10 ml <b className="ml-1 font-semibold">{formatMAD(product.price10)}</b>
            </span>
          )}
        </div>
        {shippingShort(product.shipping) && (
          <p className="mt-2 text-xs text-sage">{shippingShort(product.shipping)}</p>
        )}
      </div>
    </Link>
  );
}
