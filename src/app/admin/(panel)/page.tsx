import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { toggleStock } from "@/lib/actions";
import { formatMAD, parseImages } from "@/lib/utils";
import DeleteButton from "@/components/DeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const products = await prisma.product.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl">Produits</h1>
          <p className="mt-1 text-sm text-sage">{products.length} parfum{products.length > 1 ? "s" : ""} au catalogue</p>
        </div>
        <Link href="/admin/produits/nouveau" className="btn btn-primary"><Plus size={16} /> Ajouter un parfum</Link>
      </div>

      {products.length === 0 ? (
        <p className="mt-10 rounded-xl bg-glass px-6 py-12 text-center text-sage">
          Aucun parfum pour l’instant. Ajoutez votre premier décant pour l’afficher sur le site.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl bg-glass">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-sage">
              <tr>
                <th className="p-4 font-medium">Parfum</th>
                <th className="p-4 font-medium">5 ml</th>
                <th className="p-4 font-medium">10 ml</th>
                <th className="p-4 font-medium">Stock</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const img = parseImages(p.images)[0];
                return (
                  <tr key={p.id} className="border-b border-line/60 last:border-0">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {img ? <img src={img} alt="" className="h-12 w-12 rounded-md object-cover" /> : <div className="h-12 w-12 rounded-md bg-mist" />}
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="text-xs text-sage">{p.inspiredBy}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{p.price5 ? formatMAD(p.price5) : "—"}</td>
                    <td className="p-4">{p.price10 ? formatMAD(p.price10) : "—"}</td>
                    <td className="p-4">
                      <form action={toggleStock.bind(null, p.id)}>
                        <button className={`rounded-full px-3 py-1 text-xs font-semibold ${p.inStock ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                          {p.inStock ? "En stock" : "Épuisé"}
                        </button>
                      </form>
                    </td>
                    <td className="p-4">
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/produits/${p.id}`} className="rounded-md p-2 hover:bg-mist" aria-label={`Modifier ${p.name}`} title="Modifier"><Pencil size={16} /></Link>
                        <DeleteButton id={p.id} name={p.name} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
