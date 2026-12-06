import { prisma } from "@/lib/prisma";
import PackForm from "@/components/PackForm";

export const dynamic = "force-dynamic";

export default async function NewPackPage() {
  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, price5: true, price10: true },
  });
  return (
    <>
      <h1 className="mb-8 font-display text-3xl">Créer un pack</h1>
      <PackForm products={products} />
    </>
  );
}
