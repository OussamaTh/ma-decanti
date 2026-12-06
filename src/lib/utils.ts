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
// shipping : null = rien à afficher (le prix est final), 0 = livraison incluse, >0 = frais ajoutés au prix
export function shippingShort(shipping: number | null) {
  if (shipping === null) return null;
  return shipping === 0 ? "Livraison incluse" : `+ ${formatMAD(shipping)} de livraison`;
}

export function shippingTotalText(price: number, shipping: number | null) {
  if (shipping === null) return null;
  return shipping === 0 ? "Livraison incluse" : `+ ${formatMAD(shipping)} de livraison · Total ${formatMAD(price + shipping)}`;
}

/* ---------- Messages de commande WhatsApp (français + arabe) ---------- */
const formatDH = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} درهم`;
const rtl = (lines: string[]) => lines.map((l) => (l ? `\u200F${l}` : l)); // force l'affichage de droite à gauche
const SEPARATOR = "──────────";
const CONFIRM_FR = "Pour confirmer votre commande, envoyez « Confirmer ».";
const CONFIRM_AR = "لتأكيد طلبك، أرسل «تأكيد».";

function shippingLines(price: number, shipping: number | null) {
  if (shipping === null) return { fr: [] as string[], ar: [] as string[] };
  if (shipping === 0) return { fr: ["Livraison incluse"], ar: ["التوصيل مشمول"] };
  return {
    fr: [`Livraison : ${formatMAD(shipping)}`, "", `Total : ${formatMAD(price + shipping)}`],
    ar: [`التوصيل: ${formatDH(shipping)}`, "", `المجموع: ${formatDH(price + shipping)}`],
  };
}

export function productOrderMessage(name: string, ml: number, price: number, shipping: number | null) {
  const ship = shippingLines(price, shipping);
  return [
    "Bonjour My Decanti, je souhaite commander ce décant :",
    "",
    `• ${name} (${ml} ml) — ${formatMAD(price)}`,
    ...ship.fr,
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      "مرحباً My Decanti، أريد طلب هذا الديكانت:",
      "",
      `• ${name} (${ml} مل) — ${formatDH(price)}`,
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
  shipping: number | null
) {
  const ship = shippingLines(price, shipping);
  return [
    `Bonjour My Decanti, je souhaite commander le pack « ${packName} » :`,
    "",
    ...items.map((i) => `• ${i.name} (${i.ml} ml)`),
    "",
    `Prix du pack : ${formatMAD(price)}`,
    ...ship.fr,
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      `مرحباً My Decanti، أريد طلب الباك «${packName}»:`,
      "",
      ...items.map((i) => `• ${i.name} (${i.ml} مل)`),
      "",
      `ثمن الباك: ${formatDH(price)}`,
      ...ship.ar,
      "",
      CONFIRM_AR,
    ]),
  ].join("\n");
}
