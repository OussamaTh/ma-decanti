import Link from "next/link";
import type { HydratedPack } from "@/lib/packs";
import { formatMAD, parseImages, shippingShort } from "@/lib/utils";

export default function PackCard({ data }: { data: HydratedPack }) {
  const { pack, items, regular } = data;
  const [first, second] = parseImages(pack.images);
  const saving = regular - pack.price;

  return (
    <Link href={`/packs/${pack.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-glass">
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={first} alt={pack.name}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${second ? "group-hover:opacity-0" : ""}`} />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sage">Pas d’image</div>
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={second} alt="" aria-hidden
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        )}
        {saving > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber px-3 py-1 text-xs font-semibold text-ink">
            −{formatMAD(saving)}
          </span>
        )}
        {!pack.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-glass px-3 py-1 text-xs font-semibold text-sage">Épuisé</span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-xs text-sage">{items.length} décant{items.length > 1 ? "s" : ""}</p>
        <h3 className="mt-1 font-display text-xl leading-snug group-hover:text-amber-deep">{pack.name}</h3>
        <p className="mt-2 text-sm">
          <b className="font-semibold">{formatMAD(pack.price)}</b>
          {saving > 0 && <span className="ml-2 text-sage line-through">{formatMAD(regular)}</span>}
        </p>
        {shippingShort(pack.shipping) && <p className="mt-1 text-xs text-sage">{shippingShort(pack.shipping)}</p>}
      </div>
    </Link>
  );
}
