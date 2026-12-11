"use server";

import { promises as fs } from "fs";
import path from "path";
import { createHash, randomUUID, timingSafeEqual } from "crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { del, put } from "@vercel/blob";
import { revalidatePath } from "next/cache";
import { prisma } from "./prisma";
import { createSession, destroySession, isAdmin } from "./auth";
import { parseImages, slugify } from "./utils";

export type FormState = { error?: string } | undefined;

/* ---------- Authentification ---------- */

const sha = (v: string) => createHash("sha256").update(v).digest();
const safeEqual = (a: string, b: string) => timingSafeEqual(sha(a), sha(b));

// Limite les tentatives : 5 essais par IP toutes les 15 minutes (mémoire du serveur)
const attempts = new Map<string, { count: number; reset: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export async function login(_: FormState, formData: FormData): Promise<FormState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const { ADMIN_USERNAME, ADMIN_PASSWORD, AUTH_SECRET } = process.env;
  if (!ADMIN_USERNAME || !ADMIN_PASSWORD || !AUTH_SECRET) {
    return { error: "Configuration manquante : ADMIN_USERNAME, ADMIN_PASSWORD et AUTH_SECRET doivent être définis dans .env." };
  }

  const ip = headers().get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const record = attempts.get(ip);
  if (record && record.reset > now && record.count >= MAX_ATTEMPTS) {
    return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
  }

  // Les deux comparaisons sont toujours exécutées (temps constant)
  const okUser = safeEqual(username, ADMIN_USERNAME);
  const okPass = safeEqual(password, ADMIN_PASSWORD);

  if (!(okUser && okPass)) {
    const fresh = !record || record.reset <= now;
    attempts.set(ip, { count: fresh ? 1 : record.count + 1, reset: fresh ? now + WINDOW_MS : record.reset });
    return { error: "Identifiant ou mot de passe incorrect." };
  }

  attempts.delete(ip);
  await createSession(username);
  redirect("/admin");
}

export async function logout() {
  destroySession();
  redirect("/admin/login");
}

/* ---------- Images (stockées dans /public/uploads) ---------- */

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};
const MAX_SIZE = 5 * 1024 * 1024; // 5 Mo par image
const USE_BLOB = !!process.env.BLOB_READ_WRITE_TOKEN;

async function saveFiles(files: File[]) {
  if (!USE_BLOB) await fs.mkdir(UPLOAD_DIR, { recursive: true });
  const saved: string[] = [];
  for (const file of files) {
    const ext = EXT[file.type];
    if (!ext || file.size > MAX_SIZE) continue;
    const name = `${randomUUID()}.${ext}`;
    if (USE_BLOB) {
      // En ligne (Vercel) : l'image va dans Vercel Blob, l'URL complète est enregistrée en base
      const blob = await put(`images/${name}`, file, { access: "public", addRandomSuffix: false });
      saved.push(blob.url);
    } else {
      // En local : l'image va dans public/uploads, le chemin est enregistré en base
      await fs.writeFile(path.join(UPLOAD_DIR, name), Buffer.from(await file.arrayBuffer()));
      saved.push(`/uploads/${name}`);
    }
  }
  return saved;
}

async function trySaveFiles(files: File[]): Promise<{ added: string[] } | { error: string }> {
  if (files.length === 0) return { added: [] };
  if (process.env.VERCEL && !USE_BLOB) {
    return { error: "Stockage d'images non configuré : connectez un store Vercel Blob au projet (variable BLOB_READ_WRITE_TOKEN manquante), puis redéployez." };
  }
  try {
    return { added: await saveFiles(files) };
  } catch (e) {
    console.error("Échec de l'envoi des images :", e);
    const detail = e instanceof Error ? e.message : "erreur inconnue";
    return { error: `Échec de l'envoi des images : ${detail}` };
  }
}

async function removeFiles(paths: string[]) {
  for (const p of paths) {
    if (p.startsWith("http")) {
      await del(p).catch(() => {});
      continue;
    }
    const name = path.basename(p);
    await fs.unlink(path.join(UPLOAD_DIR, name)).catch(() => {});
  }
}

/* ---------- Produits ---------- */

function parsePrice(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const n = Math.round(Number(s));
  return Number.isFinite(n) && n > 0 ? n : null;
}

// Frais de livraison : vide = non mentionnés (null), 0 = livraison incluse
function parseShipping(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const n = Math.round(Number(s));
  return Number.isFinite(n) && n >= 0 ? n : null;
}

// Fourchette de livraison : "shipping" = minimum, "shippingMax" = maximum (ignoré s'il n'est pas supérieur au minimum)
function parseShippingPair(fd: FormData) {
  const shipping = parseShipping(fd.get("shipping"));
  let shippingMax = parseShipping(fd.get("shippingMax"));
  if (shipping === null || shippingMax === null || shippingMax <= shipping) shippingMax = null;
  return { shipping, shippingMax };
}

async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

export async function saveProduct(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const id = Number(fd.get("id") || 0);
  const name = String(fd.get("name") ?? "").trim();
  const price5 = parsePrice(fd.get("price5"));
  const price10 = parsePrice(fd.get("price10"));
  const keep = fd.getAll("keep").map(String);
  const files = fd
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (!name) return { error: "Le nom du parfum est obligatoire." };
  if (price5 === null && price10 === null)
    return { error: "Renseignez au moins un prix (5 ml ou 10 ml)." };

  const existing = id ? await prisma.product.findUnique({ where: { id } }) : null;
  const oldImages = existing ? parseImages(existing.images) : [];
  const kept = oldImages.filter((i) => keep.includes(i));
  const removed = oldImages.filter((i) => !keep.includes(i));

  if (kept.length + files.length === 0) return { error: "Ajoutez au moins une image." };

  const saved = await trySaveFiles(files);
  if ("error" in saved) return { error: saved.error };
  const added = saved.added;
  if (kept.length + added.length === 0)
    return { error: "Images refusées : formats JPG, PNG, WebP ou AVIF, 5 Mo maximum." };

  let slug = existing?.slug;
  if (!slug) {
    const base = slugify(name) || "parfum";
    slug = base;
    let n = 1;
    while (await prisma.product.findFirst({ where: { slug } })) slug = `${base}-${++n}`;
  }

  const data = {
    name,
    slug,
    inspiredBy: String(fd.get("inspiredBy") ?? "").trim(),
    description: String(fd.get("description") ?? "").trim(),
    notes: String(fd.get("notes") ?? "").trim(),
    gender: String(fd.get("gender") ?? "mixte"),
    images: JSON.stringify([...kept, ...added]),
    price5,
    price10,
    ...parseShippingPair(fd),
    inStock: fd.get("inStock") === "on",
  };

  if (existing) await prisma.product.update({ where: { id }, data });
  else await prisma.product.create({ data });

  await removeFiles(removed);
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function deleteProduct(id: number) {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return;
  await prisma.product.delete({ where: { id } });
  await removeFiles(parseImages(product.images));
  revalidatePath("/", "layout");
}

export async function toggleStock(id: number) {
  await requireAdmin();
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return;
  await prisma.product.update({ where: { id }, data: { inStock: !product.inStock } });
  revalidatePath("/", "layout");
}

/* ---------- Packs ---------- */

export async function savePack(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();

  const id = Number(fd.get("id") || 0);
  const name = String(fd.get("name") ?? "").trim();
  const price = parsePrice(fd.get("price"));
  const keep = fd.getAll("keep").map(String);
  const files = fd
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const items = fd
    .getAll("item")
    .map((s) => String(s).split(":").map(Number))
    .map(([productId, ml]) => ({ productId, ml }))
    .filter((i) => Number.isInteger(i.productId) && (i.ml === 5 || i.ml === 10));

  if (!name) return { error: "Le nom du pack est obligatoire." };
  if (price === null) return { error: "Renseignez le prix du pack." };
  if (items.length === 0) return { error: "Ajoutez au moins un décant dans le pack." };

  // Décant offert (facultatif)
  const giftId = Number(fd.get("giftProductId") || 0);
  const giftMlRaw = Number(fd.get("giftMl") || 0);
  let giftProductId: number | null = null;
  let giftMl: number | null = null;
  if (giftId) {
    if (giftMlRaw !== 5 && giftMlRaw !== 10) return { error: "Choisissez le format du décant offert (5 ml ou 10 ml)." };
    if (!(await prisma.product.findUnique({ where: { id: giftId } }))) return { error: "Le parfum offert est introuvable." };
    giftProductId = giftId;
    giftMl = giftMlRaw;
  }

  const existing = id ? await prisma.pack.findUnique({ where: { id } }) : null;
  const oldImages = existing ? parseImages(existing.images) : [];
  const kept = oldImages.filter((i) => keep.includes(i));
  const removed = oldImages.filter((i) => !keep.includes(i));

  if (kept.length + files.length === 0) return { error: "Ajoutez au moins une image." };

  const saved = await trySaveFiles(files);
  if ("error" in saved) return { error: saved.error };
  const added = saved.added;
  if (kept.length + added.length === 0)
    return { error: "Images refusées : formats JPG, PNG, WebP ou AVIF, 5 Mo maximum." };

  let slug = existing?.slug;
  if (!slug) {
    const base = slugify(name) || "pack";
    slug = base;
    let n = 1;
    while (await prisma.pack.findFirst({ where: { slug } })) slug = `${base}-${++n}`;
  }

  const data = {
    name,
    slug,
    description: String(fd.get("description") ?? "").trim(),
    images: JSON.stringify([...kept, ...added]),
    price,
    ...parseShippingPair(fd),
    giftProductId,
    giftMl,
    items: JSON.stringify(items),
    inStock: fd.get("inStock") === "on",
  };

  if (existing) await prisma.pack.update({ where: { id }, data });
  else await prisma.pack.create({ data });

  await removeFiles(removed);
  revalidatePath("/", "layout");
  redirect("/admin/packs");
}

export async function deletePack(id: number) {
  await requireAdmin();
  const pack = await prisma.pack.findUnique({ where: { id } });
  if (!pack) return;
  await prisma.pack.delete({ where: { id } });
  await removeFiles(parseImages(pack.images));
  revalidatePath("/", "layout");
}

export async function togglePackStock(id: number) {
  await requireAdmin();
  const pack = await prisma.pack.findUnique({ where: { id } });
  if (!pack) return;
  await prisma.pack.update({ where: { id }, data: { inStock: !pack.inStock } });
  revalidatePath("/", "layout");
}