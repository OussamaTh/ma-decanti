import Link from "next/link";
import { Gift } from "lucide-react";
import type { HydratedPack } from "@/lib/packs";
import { formatMAD, parseImages } from "@/lib/utils";
import ShippingNote from "./ShippingNote";

export default function PackCard({ data }: { data: HydratedPack }) {
  const { pack, items, gift, regular } = data;
  const [first, second] = parseImages(pack.images);
  const saving = regular - pack.price;

  return (
    <Link href={`/packs/${pack.slug}`} className="group block transition-transform duration-300 hover:-translate-y-1 motion-reduce:transform-none">
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-glass shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
        {first ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={first} alt={pack.name}
            className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105 motion-reduce:transform-none ${second ? "group-hover:opacity-0" : ""}`} />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-sage">Pas d’image</div>
        )}
        {second && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={second} alt="" aria-hidden
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-0 transition duration-700 group-hover:scale-100 group-hover:opacity-100 motion-reduce:transform-none" />
        )}
        {saving > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber px-3 py-1 text-xs font-semibold text-ink">
            −{formatMAD(saving)}
          </span>
        )}
        {gift && (
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-glass px-3 py-1 text-xs font-semibold text-ink">
            <Gift size={13} className="text-amber-deep" aria-hidden /> 1 décant offert
          </span>
        )}
        {!pack.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-glass px-3 py-1 text-xs font-semibold text-sage">Épuisé</span>
        )}
      </div>
      <div className="mt-4">
        <p className="text-xs text-sage">{items.length} décant{items.length > 1 ? "s" : ""}{gift ? " + 1 offert" : ""}</p>
        <h3 className="mt-1 font-display text-xl leading-snug transition-colors group-hover:text-amber-deep">{pack.name}</h3>
        <p className="mt-2 text-sm">
          <b className="font-semibold">{formatMAD(pack.price)}</b>
          {saving > 0 && <span className="ml-2 text-sage line-through">{formatMAD(regular)}</span>}
        </p>
        {pack.shippingEnabled && <ShippingNote className="mt-2" />}
      </div>
    </Link>
  );
}
