import { ArrowDown, ArrowUp } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { moveSlide } from "@/lib/actions";
import DeleteButton from "@/components/DeleteButton";
import SlideForm from "@/components/SlideForm";

export const dynamic = "force-dynamic";

export default async function AdminCarouselPage() {
  const slides = await prisma.slide.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });

  return (
    <>
      <div>
        <h1 className="font-display text-3xl">Carrousel</h1>
        <p className="mt-1 text-sm text-sage">
          Les images ci-dessous défilent sur la page d’accueil, dans cet ordre. Format conseillé : horizontal (16/9).
        </p>
      </div>

      <div className="mt-8">
        <SlideForm />
      </div>

      <h2 className="mt-12 font-display text-2xl">Images actuelles ({slides.length})</h2>
      {slides.length === 0 ? (
        <p className="mt-4 rounded-xl bg-glass px-6 py-10 text-center text-sage">
          Aucune image pour l’instant : le carrousel n’apparaît pas sur le site.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-line rounded-xl bg-glass">
          {slides.map((s, i) => (
            <li key={s.id} className="flex items-center gap-4 p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.image} alt="" className="h-16 w-28 shrink-0 rounded-md object-cover" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-semibold">{s.title || "Sans texte"}</p>
                <p className="truncate text-xs text-sage">{s.link || "Sans lien"}</p>
              </div>
              <div className="flex items-center gap-1">
                <form action={moveSlide.bind(null, s.id, "up")}>
                  <button disabled={i === 0} className="rounded-md p-2 hover:bg-mist disabled:opacity-30" aria-label="Monter" title="Monter">
                    <ArrowUp size={16} />
                  </button>
                </form>
                <form action={moveSlide.bind(null, s.id, "down")}>
                  <button disabled={i === slides.length - 1} className="rounded-md p-2 hover:bg-mist disabled:opacity-30" aria-label="Descendre" title="Descendre">
                    <ArrowDown size={16} />
                  </button>
                </form>
                <DeleteButton id={s.id} name={s.title || "cette image"} kind="slide" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
