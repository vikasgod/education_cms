"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import AdminImageUpload from "@/components/AdminImageUpload";
import { getImageSrc } from "@/lib/image-url";

type Category = { _id: string; name: string; imageUrl?: string };

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/categories");
      const data = (await response.json()) as Category[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load categories.");
      }
      setCategories(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCategories();
  }, [loadCategories]);

  function startEdit(category: Category) {
    setEditingId(category._id);
    setName(category.name);
    setImageUrl(category.imageUrl || "");
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setName("");
    setImageUrl("");
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editingId ? `/api/admin/categories/${editingId}` : "/api/admin/categories",
        {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, imageUrl }),
        },
      );
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not save category.");
      setNotice(editingId ? "Category updated successfully." : "Category added. It is now available in the course form.");
      cancelEdit();
      await loadCategories();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not add category.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(category: Category) {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    setDeletingId(category._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/categories/${category._id}`, { method: "DELETE" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not delete category.");
      setNotice("Category deleted.");
      if (editingId === category._id) cancelEdit();
      await loadCategories();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete category.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 900, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ margin: "22px 0 26px" }}>
        <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>COURSE MANAGEMENT</p>
        <h1 style={{ fontSize: 36, margin: 0 }}>Course categories</h1>
        <p style={{ color: "#667085" }}>Add categories here first, then select one from the course form.</p>
      </header>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className="card" style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}

      <form className="card" onSubmit={saveCategory}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit category" : "Add category"}</h2>
            <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Categories appear on the homepage and in the course form.</p>
          </div>
          {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel edit</button>}
        </div>
        <div className="category-form-grid" style={{ marginTop: 14 }}>
          <label>Category name
            <input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Web development" />
          </label>
          <AdminImageUpload
            category="category"
            imageUrl={imageUrl}
            onImageChange={setImageUrl}
            onUploadingChange={setUploadingImage}
          />
        </div>
        <button className="btn" disabled={saving || uploadingImage} style={{ marginTop: 14 }}>
          {saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Add category</>}
        </button>
      </form>

      <section className="card" style={{ marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Available categories</h2>
        {loading ? <p>Loading categories...</p> : categories.length === 0 ? (
          <p>No categories yet. Add one above.</p>
        ) : (
          <ul style={{ display: "grid", gap: 10, marginBottom: 0, padding: 0, listStyle: "none" }}>
            {categories.map((category) => (
              <li key={category._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, border: "1px solid #e7ebf2", borderRadius: 12, padding: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  {category.imageUrl ? (
                    <img src={getImageSrc(category.imageUrl)} alt="" style={{ width: 64, height: 54, objectFit: "cover", borderRadius: 8 }} />
                  ) : (
                    <span style={{ width: 64, height: 54, display: "grid", placeItems: "center", borderRadius: 8, background: "#eef3ff", color: "#3157d5", fontWeight: 800 }}>
                      {category.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <strong>{category.name}</strong>
                </div>
                <div style={{ display: "flex", gap: 7 }}>
                  <button type="button" className="btn secondary" onClick={() => startEdit(category)} aria-label={`Edit ${category.name} category`} title="Edit category">
                    <Pencil size={16} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    disabled={deletingId === category._id}
                    onClick={() => void deleteCategory(category)}
                    aria-label={`Delete ${category.name} category`}
                    title="Delete category"
                  >
                    <Trash2 size={16} /> {deletingId === category._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
