import type { Pack, Product } from "@prisma/client";
import { prisma } from "./prisma";
import { itemPrice, parsePackItems, type PackItem } from "./utils";

export type HydratedPack = {
  pack: Pack;
  items: (PackItem & { product: Product })[];
  /** Décant offert (toujours en 10 ml), facultatif */
  gift: { product: Product } | null;
  /** Somme des prix des décants vendus séparément (cadeau inclus) */
  regular: number;
};

async function hydrate(packs: Pack[]): Promise<HydratedPack[]> {
  if (packs.length === 0) return [];
  const products = await prisma.product.findMany();
  const map = new Map(products.map((p) => [p.id, p]));

  return packs.map((pack) => {
    const items = parsePackItems(pack.items).flatMap((i) => {
      const product = map.get(i.productId);
      return product ? [{ ...i, product }] : [];
    });
    const giftProduct = pack.giftProductId ? map.get(pack.giftProductId) : undefined;
    const gift = giftProduct ? { product: giftProduct } : null;
    const regular =
      items.reduce((sum, i) => sum + (itemPrice(i.product, i.ml) ?? 0), 0) +
      (giftProduct ? giftProduct.price10 ?? 0 : 0);
    return { pack, items, gift, regular };
  });
}

export async function loadPacks() {
  return hydrate(await prisma.pack.findMany({ orderBy: { createdAt: "desc" } }));
}

export async function loadPackBySlug(slug: string) {
  const pack = await prisma.pack.findUnique({ where: { slug } });
  return pack ? (await hydrate([pack]))[0] : null;
}
