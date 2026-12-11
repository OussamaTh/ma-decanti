export function formatMAD(amount: number) {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} MAD`;
}

export function parseImages(raw: string): string[] {
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export const GENDERS = [
  { value: "homme", label: "Homme" },
  { value: "femme", label: "Femme" },
  { value: "mixte", label: "Mixte" },
] as const;

export function genderLabel(value: string) {
  return GENDERS.find((g) => g.value === value)?.label ?? "Mixte";
}

export function whatsappLink(message: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP ?? "";
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/* ---------- Packs ---------- */
export type PackItem = { productId: number; ml: 5 | 10 };

export function parsePackItems(raw: string): PackItem[] {
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.filter(
      (i) => Number.isInteger(i?.productId) && (i?.ml === 5 || i?.ml === 10)
    );
  } catch {
    return [];
  }
}

export function itemPrice(p: { price5: number | null; price10: number | null }, ml: number) {
  return ml === 5 ? p.price5 : p.price10;
}

/* ---------- Livraison ---------- */
// shipping    : null = rien à afficher (prix final), 0 = livraison incluse, >0 = frais ajoutés au prix
// shippingMax : (facultatif) borne haute d'une fourchette, ex. de 19 à 35 MAD
const num = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const hasRange = (min: number, max: number | null): max is number => max !== null && max > min;

const rangeMAD = (min: number, max: number | null) =>
  hasRange(min, max) ? `${num(min)} à ${num(max)} MAD` : formatMAD(min);
const rangeDH = (min: number, max: number | null) =>
  hasRange(min, max) ? `من ${num(min)} إلى ${num(max)} درهم` : `${num(min)} درهم`;

export function shippingShort(shipping: number | null, shippingMax: number | null = null) {
  if (shipping === null) return null;
  return shipping === 0 ? "Livraison incluse" : `+ ${rangeMAD(shipping, shippingMax)} de livraison`;
}

export function shippingTotalText(price: number, shipping: number | null, shippingMax: number | null = null) {
  if (shipping === null) return null;
  if (shipping === 0) return "Livraison incluse";
  const maxTotal = hasRange(shipping, shippingMax) ? price + shippingMax : null;
  return `+ ${rangeMAD(shipping, shippingMax)} de livraison · Total ${rangeMAD(price + shipping, maxTotal)}`;
}

/* ---------- Messages de commande WhatsApp (français + arabe) ---------- */
const rtl = (lines: string[]) => lines.map((l) => (l ? `\u200F${l}` : l)); // force l'affichage de droite à gauche
const SEPARATOR = "──────────";
const CONFIRM_FR = "Pour confirmer votre commande, envoyez « Confirmer ».";
const CONFIRM_AR = "لتأكيد طلبك، أرسل «تأكيد».";

function shippingLines(price: number, shipping: number | null, shippingMax: number | null) {
  if (shipping === null) return { fr: [] as string[], ar: [] as string[] };
  if (shipping === 0) return { fr: ["Livraison incluse"], ar: ["التوصيل مشمول"] };
  const maxTotal = hasRange(shipping, shippingMax) ? price + shippingMax : null;
  return {
    fr: [
      `Livraison : ${rangeMAD(shipping, shippingMax)}`,
      "",
      `Total : ${rangeMAD(price + shipping, maxTotal)}`,
    ],
    ar: [
      `التوصيل: ${rangeDH(shipping, shippingMax)}`,
      "",
      `المجموع: ${rangeDH(price + shipping, maxTotal)}`,
    ],
  };
}

export function productOrderMessage(
  name: string,
  ml: number,
  price: number,
  shipping: number | null,
  shippingMax: number | null = null
) {
  const ship = shippingLines(price, shipping, shippingMax);
  return [
    "Bonjour Ma Decanti, je souhaite commander ce décant :",
    "",
    `• ${name} (${ml} ml) — ${formatMAD(price)}`,
    ...ship.fr,
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      "مرحباً Ma Decanti، أريد طلب هذا الديكانت:",
      "",
      `• ${name} (${ml} مل) — ${num(price)} درهم`,
      ...ship.ar,
      "",
      CONFIRM_AR,
    ]),
  ].join("\n");
}

export function packOrderMessage(
  packName: string,
  items: { name: string; ml: number }[],
  price: number,
  shipping: number | null,
  shippingMax: number | null = null,
  gift: { name: string; ml: number } | null = null
) {
  const ship = shippingLines(price, shipping, shippingMax);
  return [
    `Bonjour Ma Decanti, je souhaite commander le pack « ${packName} » :`,
    "",
    ...items.map((i) => `• ${i.name} (${i.ml} ml)`),
    ...(gift ? [`• ${gift.name} (${gift.ml} ml) — offert`] : []),
    "",
    `Prix du pack : ${formatMAD(price)}`,
    ...ship.fr,
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      `مرحباً Ma Decanti، أريد طلب الباك «${packName}»:`,
      "",
      ...items.map((i) => `• ${i.name} (${i.ml} مل)`),
      ...(gift ? [`• ${gift.name} (${gift.ml} مل) — هدية مجانية`] : []),
      "",
      `ثمن الباك: ${num(price)} درهم`,
      ...ship.ar,
      "",
      CONFIRM_AR,
    ]),
  ].join("\n");
}