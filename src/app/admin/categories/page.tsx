"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";

type Category = { _id: string; name: string };

export default function AdminCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  async function addCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error || "Could not add category.");
      setName("");
      setNotice("Category added. It is now available in the course form.");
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

      <form className="card" onSubmit={addCategory}>
        <label>New category name
          <input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Web development" />
        </label>
        <button className="btn" disabled={saving} style={{ marginTop: 14 }}>
          <Plus size={17} /> {saving ? "Adding..." : "Add category"}
        </button>
      </form>

      <section className="card" style={{ marginTop: 20 }}>
        <h2 style={{ marginTop: 0 }}>Available categories</h2>
        {loading ? <p>Loading categories...</p> : categories.length === 0 ? (
          <p>No categories yet. Add one above.</p>
        ) : (
          <ul style={{ display: "grid", gap: 8, marginBottom: 0, padding: 0, listStyle: "none" }}>
            {categories.map((category) => (
              <li key={category._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, borderBottom: "1px solid #e7ebf2", padding: "8px 0" }}>
                <span>{category.name}</span>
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
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
