import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages, parsePackItems } from "@/lib/utils";
import PackForm from "@/components/PackForm";

export const dynamic = "force-dynamic";

export default async function EditPackPage({ params }: { params: { id: string } }) {
  const pack = await prisma.pack.findUnique({ where: { id: Number(params.id) } });
  if (!pack) notFound();

  const products = await prisma.product.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, price5: true, price10: true },
  });

  return (
    <>
      <h1 className="mb-8 font-display text-3xl">Modifier « {pack.name} »</h1>
      <PackForm
        products={products}
        pack={{
          id: pack.id,
          name: pack.name,
          description: pack.description,
          images: parseImages(pack.images),
          price: pack.price,
          shippingEnabled: pack.shippingEnabled,
          giftProductId: pack.giftProductId,
          items: parsePackItems(pack.items),
          inStock: pack.inStock,
        }}
      />
    </>
  );
}
