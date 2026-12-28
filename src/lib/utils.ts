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

export const INSTAGRAM_URL = "https://www.instagram.com/ma_decanti/";

/* ---------- Livraison ---------- */
// Phrase affichée quand la livraison est activée sur un parfum ou un pack (modifiable ici)
export const SHIPPING_TEXT = "Livraison partout au Maroc à partir de 29 DH";
export const SHIPPING_TEXT_AR = "التوصيل إلى جميع أنحاء المغرب ابتداءً من 29 درهم";

/* ---------- Messages de commande WhatsApp (français + arabe) ---------- */
const formatDH = (n: number) => `${n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} درهم`;
const rtl = (lines: string[]) => lines.map((l) => (l ? `\u200F${l}` : l)); // force l'affichage de droite à gauche
const SEPARATOR = "──────────";
const CONFIRM_FR = "Pour confirmer votre commande, envoyez « Confirmer ».";
const CONFIRM_AR = "لتأكيد طلبك، أرسل «تأكيد».";

export function productOrderMessage(name: string, ml: number, price: number, shippingEnabled: boolean) {
  return [
    "Bonjour Ma Decanti, je souhaite commander ce décant :",
    "",
    `• ${name} (${ml} ml) — ${formatMAD(price)}`,
    ...(shippingEnabled ? [SHIPPING_TEXT] : []),
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      "مرحباً Ma Decanti، أريد طلب هذا الديكانت:",
      "",
      `• ${name} (${ml} مل) — ${formatDH(price)}`,
      ...(shippingEnabled ? [SHIPPING_TEXT_AR] : []),
      "",
      CONFIRM_AR,
    ]),
  ].join("\n");
}

export function packOrderMessage(
  packName: string,
  items: { name: string; ml: number }[],
  price: number,
  shippingEnabled: boolean,
  gift: { name: string } | null = null
) {
  return [
    `Bonjour Ma Decanti, je souhaite commander le pack « ${packName} » :`,
    "",
    ...items.map((i) => `• ${i.name} (${i.ml} ml)`),
    ...(gift ? [`• ${gift.name} (10 ml) — offert`] : []),
    "",
    `Prix du pack : ${formatMAD(price)}`,
    ...(shippingEnabled ? [SHIPPING_TEXT] : []),
    "",
    CONFIRM_FR,
    "",
    SEPARATOR,
    "",
    ...rtl([
      `مرحباً Ma Decanti، أريد طلب الباك «${packName}»:`,
      "",
      ...items.map((i) => `• ${i.name} (${i.ml} مل)`),
      ...(gift ? [`• ${gift.name} (10 مل) — هدية مجانية`] : []),
      "",
      `ثمن الباك: ${formatDH(price)}`,
      ...(shippingEnabled ? [SHIPPING_TEXT_AR] : []),
      "",
      CONFIRM_AR,
    ]),
  ].join("\n");
}
