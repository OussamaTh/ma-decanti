import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { GENDERS } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";
import Vial from "@/components/Vial";
import PackCard from "@/components/PackCard";
import { loadPacks } from "@/lib/packs";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: { genre?: string; q?: string };
}) {
  const genre = GENDERS.some((g) => g.value === searchParams.genre) ? searchParams.genre : undefined;
  const q = searchParams.q?.trim();

  const products = await prisma.product.findMany({
    where: {
      ...(genre ? { gender: genre } : {}),
      ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { inspiredBy: { contains: q, mode: "insensitive" } }, { notes: { contains: q, mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
  });

  const packs = await loadPacks();

  const filters = [{ value: undefined, label: "Tous" }, ...GENDERS];

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-14 md:grid-cols-[1.2fr_1fr] md:pt-20">
        <div>
          <h1 className="font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Les grandes signatures, en petit flacon.
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-sage">
            Des décants de parfums inspirés des fragrances que vous aimez, en 5 ml ou 10 ml. Changez de parfum aussi souvent que d’humeur.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="#catalogue" className="btn btn-primary">Découvrir le catalogue</Link>
            <Link href="#formats" className="btn btn-ghost">Nos formats</Link>
          </div>
        </div>
        <img src="./9pm.jpg" className="mx-auto w-full max-w-xs md:max-w-sm rounded-t-l-[1rem] rounded-b-r-[1rem] " />
      </section>

      {/* PACKS */}
      {packs.length > 0 && (
        <section id="packs" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-10">
          <h2 className="font-display text-4xl">Les packs</h2>
          <p className="mt-2 max-w-md text-sage">Plusieurs décants réunis à prix réduit, pour explorer une famille olfactive ou faire plaisir.</p>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {packs.map((d) => (
              <PackCard key={d.pack.id} data={d} />
            ))}
          </div>
        </section>
      )}

      {/* CATALOGUE */}
      <section id="catalogue" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <h2 className="font-display text-4xl">Le catalogue</h2>
          <form className="relative w-full md:w-72" action="/#catalogue">
            {genre && <input type="hidden" name="genre" value={genre} />}
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sage" />
            <input name="q" defaultValue={q} placeholder="Rechercher un parfum" className="field pl-10" aria-label="Rechercher un parfum" />
          </form>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {filters.map((f) => {
            const active = f.value === genre;
            const params = new URLSearchParams();
            if (f.value) params.set("genre", f.value);
            if (q) params.set("q", q);
            return (
              <Link
                key={f.label}
                href={`/?${params.toString()}#catalogue`}
                className={`rounded-full border px-4 py-1.5 text-sm ${active ? "border-ink bg-ink text-glass" : "border-line hover:border-ink"
                  }`}
              >
                {f.label}
              </Link>
            );
          })}
        </div>

        {products.length === 0 ? (
          <p className="mt-16 rounded-xl bg-glass px-6 py-12 text-center text-sage">
            Aucun parfum ne correspond à votre recherche pour le moment.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* FORMATS */}
      <section id="formats" className="mx-auto mt-16 max-w-6xl scroll-mt-20 px-5">
        <div className="grid gap-10 rounded-2xl bg-glass p-8 md:grid-cols-3 md:p-12">
          <div>
            <h2 className="font-display text-3xl leading-tight">Essayez sans vous engager.</h2>
          </div>
          <div>
            <h3 className="font-display text-xl">5 ml</h3>
            <p className="mt-2 text-sm leading-relaxed text-sage">Le format idéal pour découvrir un parfum et le porter pendant plusieurs semaines.</p>
          </div>
          <div>
            <h3 className="font-display text-xl">10 ml</h3>
            <p className="mt-2 text-sm leading-relaxed text-sage">Pour les coups de cœur : assez de jus pour l’adopter, assez petit pour le glisser dans une poche.</p>
          </div>
        </div>
      </section>
    </>
  );
}
