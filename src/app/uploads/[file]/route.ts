import { promises as fs } from "fs";
import path from "path";

const MIME: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export async function GET(_: Request, { params }: { params: { file: string } }) {
  const name = path.basename(params.file);
  const ext = path.extname(name).slice(1).toLowerCase();
  if (!MIME[ext]) return new Response("Not found", { status: 404 });

  try {
    const buf = await fs.readFile(path.join(process.cwd(), "public", "uploads", name));
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": MIME[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
