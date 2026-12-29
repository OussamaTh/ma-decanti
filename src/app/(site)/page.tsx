import Link from "next/link";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { GENDERS } from "@/lib/utils";
import { loadPacks } from "@/lib/packs";
import ProductCard from "@/components/ProductCard";
import PackCard from "@/components/PackCard";
import Carousel from "@/components/Carousel";
import Reveal from "@/components/Reveal";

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
      ...(q
        ? {
          OR: [
            { name: { contains: q, mode: "insensitive" as const } },
            { inspiredBy: { contains: q, mode: "insensitive" as const } },
            { notes: { contains: q, mode: "insensitive" as const } },
          ],
        }
        : {}),
    },
    orderBy: { createdAt: "asc" }, // oldest first, new products at the end
  });

  const packs = await loadPacks();
  const slides = await prisma.slide.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });

  const filters = [{ value: undefined, label: "Tous" }, ...GENDERS];

  return (
    <>
      {/* HERO */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-12 pt-14 md:grid-cols-[1.2fr_1fr] md:pt-20">
        <div>
          <h1 className="animate-fade-up font-display text-5xl leading-[1.05] tracking-tight sm:text-6xl">
            Décant de parfums de dupes 100% originale
          </h1>
          <p className="mt-6 max-w-md animate-fade-up text-lg leading-relaxed text-sage [animation-delay:150ms]">
            Vous allez trouver les décants des meilleurs parfums à un bon prix.
          </p>
          <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:300ms]">
            <Link href="#catalogue" className="btn btn-primary">Découvrir le catalogue</Link>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/9pm.jpg"
          alt="Décant de parfum Ma Decanti"
          className="mx-auto w-full max-w-xs animate-fade-up rounded-tl-[1rem] rounded-br-[1rem] [animation-delay:200ms] md:max-w-sm"
        />
      </section>

      {/* CARROUSEL (images gérées depuis l'admin) */}
      {slides.length > 0 && (
        <section className="mx-auto max-w-6xl px-5 pb-6">
          <Reveal>
            <Carousel slides={slides.map((s) => ({ id: s.id, image: s.image, title: s.title, link: s.link }))} />
          </Reveal>
        </section>
      )}

      {/* PACKS */}
      {packs.length > 0 && (
        <section id="packs" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-10">
          <Reveal>
            <h2 className="font-display text-4xl">Les packs</h2>
            <p className="mt-2 max-w-md text-sage">
              Plusieurs décants réunis à prix réduit, pour explorer une famille olfactive ou faire plaisir.
            </p>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {packs.map((d, i) => (
              <Reveal key={d.pack.id} delay={(i % 4) * 90}>
                <PackCard data={d} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* CATALOGUE */}
      <section id="catalogue" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-10">
        <Reveal>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <h2 className="font-display text-4xl">Le catalogue</h2>
            <form className="relative w-full md:w-72" action="/#catalogue">
              {genre && <input type="hidden" name="genre" value={genre} />}
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sage" />
              <input name="q" defaultValue={q} placeholder="Rechercher un parfum" className="field pl-10" aria-label="Rechercher un parfum" />
            </form>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {[...filters].reverse().map((f) => {
              const active = f.value === genre;
              const params = new URLSearchParams();
              if (f.value) params.set("genre", f.value);
              if (q) params.set("q", q);

              return (
                <Link
                  key={f.label}
                  href={`/?${params.toString()}#catalogue`}
                  aria-current={active ? "true" : undefined}
                  className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${active ? "border-ink bg-ink text-glass" : "border-line hover:border-ink"
                    }`}
                >
                  {f.label}
                </Link>
              );
            })}
          </div>
        </Reveal>

        {products.length === 0 ? (
          <p className="mt-16 rounded-xl bg-glass px-6 py-12 text-center text-sage">
            Aucun parfum ne correspond à votre recherche pour le moment.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {products.map((p, i) => (
              <Reveal key={p.id} delay={(i % 4) * 90}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        )}
      </section>
    </>
  );
}