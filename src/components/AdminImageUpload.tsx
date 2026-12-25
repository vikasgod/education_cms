"use client";

import { useState, type ChangeEvent } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { getImageSrc } from "@/lib/image-url";

type AdminImageUploadProps = {
  category: "blog" | "testimonial" | "category" | "course";
  imageUrl: string;
  onImageChange: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  label?: string;
};

export default function AdminImageUpload({
  category,
  imageUrl,
  onImageChange,
  onUploadingChange,
  label = "Image",
}: AdminImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Only JPG, PNG and WebP images are supported.");
      return;
    }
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
    <div className="admin-image-upload">
      <div style={{ marginBottom: 12 }}>
        <strong style={{ display: "block", fontSize: 15 }}>{label}</strong>
        <span style={{ color: "#667085", fontSize: 13 }}>JPG, PNG or WebP · Up to 5 MB</span>
      </div>
      {imageUrl ? (
        <div className="admin-image-upload-preview">
          <img src={getImageSrc(imageUrl)} alt="Selected image preview" />
          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 0 }}>
            <label className="btn secondary" style={{ cursor: uploading ? "wait" : "pointer", margin: 0 }}>
              {uploading ? <LoaderCircle size={16} className="animate-spin" /> : <ImagePlus size={16} />}
              Replace image
              <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} aria-label="Replace category image" style={{ display: "none" }} />
            </label>
            <button type="button" onClick={() => { setError(""); onImageChange(""); }} disabled={uploading} style={{ border: 0, background: "none", color: "#b42318", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 5, padding: 0 }}>
              <X size={15} /> Remove image
            </button>
          </div>
        </div>
      ) : (
        <label className="admin-image-upload-dropzone">
          {uploading ? <LoaderCircle size={25} className="animate-spin" /> : <ImagePlus size={26} />}
          <strong>{uploading ? "Uploading image..." : "Upload image"}</strong>
          <span style={{ color: "#667085", fontSize: 13 }}>Choose a JPG, PNG or WebP file</span>
          <input type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" onChange={upload} disabled={uploading} aria-label="Upload category image" style={{ display: "none" }} />
        </label>
      )}
      {error && <p role="alert" style={{ color: "#b42318", fontSize: 13, marginBottom: 0 }}>{error}</p>}
    </div>
  );
}
