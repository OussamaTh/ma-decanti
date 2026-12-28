import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { parseImages } from "@/lib/utils";
import ProductForm from "@/components/ProductForm";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: Number(params.id) } });
  if (!product) notFound();

  return (
    <>
      <h1 className="mb-8 font-display text-3xl">Modifier « {product.name} »</h1>
      <ProductForm
        product={{
          id: product.id,
          name: product.name,
          inspiredBy: product.inspiredBy,
          description: product.description,
          notes: product.notes,
          gender: product.gender,
          images: parseImages(product.images),
          price5: product.price5,
          price10: product.price10,
          shippingEnabled: product.shippingEnabled,
          inStock: product.inStock,
        }}
      />
    </>
  );
}
