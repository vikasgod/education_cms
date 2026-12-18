"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { getImageSrc } from "@/lib/image-url";

type AdminImageUploadProps = {
  category: "blog" | "testimonial";
  imageUrl: string;
  onImageChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
};

export default function AdminImageUpload({
  category,
  imageUrl,
  onImageChange,
  onUploadingChange,
}: AdminImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    onUploadingChange?.(true);
    setError("");
    try {
      const body = new FormData();
      body.append("image", file);
      body.append("category", category);
      const response = await fetch("/api/admin/uploads", { method: "POST", body });
      const result = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !result.url) throw new Error(result.error || "Could not upload image.");
      onImageChange(result.url);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload image.");
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  }

  return (
    <div style={{ border: "1px solid #e7ebf2", borderRadius: 14, padding: 16, background: "#fff" }}>
      <div style={{ marginBottom: 12 }}>
        <strong style={{ display: "block", fontSize: 15 }}>Image</strong>
        <span style={{ color: "#667085", fontSize: 13 }}>JPG, PNG or WebP · Up to 5 MB</span>
      </div>
      {imageUrl ? (
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <img src={getImageSrc(imageUrl)} alt="Selected image preview" style={{ width: 100, height: 78, objectFit: "cover", borderRadius: 9, border: "1px solid #e7ebf2" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
            <label className="btn secondary" style={{ cursor: uploading ? "wait" : "pointer", margin: 0 }}>
              {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={16} />}
              Replace image
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} style={{ display: "none" }} />
            </label>
            <button type="button" onClick={() => onImageChange("")} disabled={uploading} style={{ border: 0, background: "none", color: "#b42318", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, padding: 0 }}>
              <X size={15} /> Remove image
            </button>
          </div>
        </div>
      ) : (
        <label style={{ display: "flex", minHeight: 116, flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 8, border: "1px dashed #98b7ff", borderRadius: 12, background: "#f8faff", cursor: uploading ? "wait" : "pointer", margin: 0, textAlign: "center", color: "#3157d5" }}>
          {uploading ? <LoaderCircle size={25} className="animate-spin" /> : <ImagePlus size={26} />}
          <strong>{uploading ? "Uploading image..." : "Upload image"}</strong>
          <span style={{ color: "#667085", fontSize: 13 }}>Choose a JPG, PNG or WebP file</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} style={{ display: "none" }} />
        </label>
      )}
      {error && <p role="alert" style={{ color: "#b42318", fontSize: 13, marginBottom: 0 }}>{error}</p>}
    </div>
  );
}
