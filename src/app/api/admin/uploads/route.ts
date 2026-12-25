import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_PDF_SIZE = 10 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_PDF_SIZE + 128 * 1024;

function getImageExtension(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return ".jpg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return ".png";
  if (
    bytes.length >= 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) return ".webp";
  return null;
}

export async function POST(req: NextRequest) {
  try {
    await requireAdmin();
    const requestSize = Number(req.headers.get("content-length") || 0);
    if (requestSize > MAX_REQUEST_SIZE) {
      return NextResponse.json({ error: "Image must be 5 MB or smaller" }, { status: 413 });
    }

    const formData = await req.formData();
    const category = formData.get("category");
    const file = formData.get("image");
    if (category !== "blog" && category !== "testimonial" && category !== "category" && category !== "course" && category !== "pdf") {
      return NextResponse.json({ error: "Choose a valid upload category" }, { status: 400 });
    }
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "Choose a file to upload" }, { status: 400 });
    }
    if (category === "pdf") {
      if (file.size > MAX_PDF_SIZE) {
        return NextResponse.json({ error: "PDF must be 10 MB or smaller" }, { status: 413 });
      }
      if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
        return NextResponse.json({ error: "Only PDF files are supported" }, { status: 415 });
      }
      const bytes = Buffer.from(await file.arrayBuffer());
      if (bytes.length < 5 || bytes.subarray(0, 5).toString("ascii") !== "%PDF-") {
        return NextResponse.json({ error: "Only valid PDF files are supported" }, { status: 415 });
      }
      const filename = `${randomUUID()}.pdf`;
      const directory = path.join(process.cwd(), "public", "uploads", "pdfs");
      await mkdir(directory, { recursive: true });
      await writeFile(path.join(directory, filename), bytes, { flag: "wx" });
      return NextResponse.json({ url: `/api/uploads/pdfs/${filename}` }, { status: 201 });
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ error: "Image must be 5 MB or smaller" }, { status: 413 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const extension = getImageExtension(bytes);
    if (!extension) {
      return NextResponse.json({ error: "Only valid JPG, PNG, and WebP images are supported" }, { status: 415 });
    }

    const filename = `${randomUUID()}${extension}`;
    const directoryName = category === "blog" ? "blogs" : category === "testimonial" ? "testimonials" : category === "course" ? "courses" : "categories";
    const directory = path.join(process.cwd(), "public", "uploads", directoryName);
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, filename), bytes, { flag: "wx" });

    return NextResponse.json({
      url: `/api/uploads/${directoryName}/${filename}`,
    }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Image upload failed";
    const status = message === "UNAUTHORIZED" ? 401 : message === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: status === 500 ? "Could not save image to the project folder" : message }, { status });
  }
}
