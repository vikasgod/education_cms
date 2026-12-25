import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ category: string; filename: string }> };

const imageTypes: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  pdf: "application/pdf",
};

export async function GET(_req: Request, { params }: RouteContext) {
  const { category, filename } = await params;
  const extension = path.extname(filename).slice(1).toLowerCase();
  const validCategory = category === "blogs" || category === "testimonials" || category === "categories" || category === "courses" || category === "pdfs";
  const validFilename = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp|pdf)$/i.test(filename);

  if (!validCategory || !validFilename || !imageTypes[extension]) {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", category, filename);
  try {
    const image = await readFile(filePath);
    return new NextResponse(image, {
      headers: {
        "Content-Type": imageTypes[extension],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }
    console.error("Could not read uploaded image", error);
    return NextResponse.json({ error: "Could not read image" }, { status: 500 });
  }
}
