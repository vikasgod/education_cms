"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { apiRequest } from "@/lib/api-client";

type BlogCategory = { _id: string; name: string; createdAt?: string };

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

export default function AdminBlogCategories() {
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    apiRequest<BlogCategory[]>("/api/admin/blog-categories", { signal }, "Could not load blog categories.")
      .then(setCategories)
      .catch(() => {
        if (!signal.aborted) setLoadError("Could not load blog categories.");
      })
      .finally(() => {
        if (!signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  function resetEditor() {
    setEditingId(null);
    setName("");
  }

  async function saveCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || saving || deleting || !name.trim()) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const category = await apiRequest<BlogCategory>("/api/admin/blog-categories", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editingId ?? undefined, name }),
      }, "Could not save blog category.");
      setCategories((current) => [...current.filter((item) => item._id !== category._id), category]
        .sort((a, b) => a.name.localeCompare(b.name)));
      resetEditor();
      setNotice(editingId ? "Blog category updated." : "Blog category added.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save blog category.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteCategory(category: BlogCategory) {
    if (saving || deleting || !window.confirm(`Delete “${category.name}”?`)) return;
    setDeleting(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        `/api/admin/blog-categories?id=${encodeURIComponent(category._id)}`,
        { method: "DELETE" },
        "Could not delete blog category.",
      );
      setCategories((current) => current.filter((item) => item._id !== category._id));
      if (editingId === category._id) resetEditor();
      setNotice("Blog category deleted.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not delete blog category.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="container space-y-5" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" className="font-bold text-brand">← Admin dashboard</Link>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-4xl font-bold">Blog Categories</h1>
        {!loading && !loadError && (
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span className="text-sm">Total categories</span>
            <strong className="block text-2xl">{categories.length}</strong>
          </div>
        )}
      </header>
      {(notice || error) && (
        <p className="card" role={error ? "alert" : "status"} style={{ color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}
      <form className="card space-y-4" onSubmit={saveCategory}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[22px] font-semibold">{editingId ? "Edit category" : "Add category"}</h2>
          {editingId && (
            <button type="button" className="btn secondary" disabled={saving || deleting} onClick={resetEditor}>
              <X size={16} aria-hidden="true" /> Cancel edit
            </button>
          )}
        </div>
        <label>
          Category name
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} required />
        </label>
        <button type="submit" className="btn" disabled={loading || saving || deleting || !name.trim()}>
          {editingId ? <Save size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
          {saving ? "Saving…" : editingId ? "Save changes" : "Add category"}
        </button>
      </form>
      <section className="card min-w-0 overflow-hidden !p-0">
        <h2 className="px-5 py-4 text-[22px] font-semibold">Saved categories</h2>
        {loading && <p className="px-5 pb-5" role="status">Loading categories…</p>}
        {loadError && <p className="px-5 pb-5" role="alert">{loadError}</p>}
        {!loading && !loadError && categories.length === 0 && <p className="px-5 pb-5">No blog categories yet.</p>}
        {categories.length > 0 && (
          <div className="overflow-x-auto">
            <table className="admin-table w-full min-w-[420px] border-collapse text-left" aria-label="Saved blog categories">
              <thead>
                <tr className="border-b">
                  <th scope="col" className="px-4 py-2">Sr.No.</th>
                  <th scope="col" className="px-3 py-2">Name</th>
                  <th scope="col" className="whitespace-nowrap px-3 py-2">Date added</th>
                  <th scope="col" className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {categories.map((category,i) => (
                  <tr key={category._id}>
                    <td className="px-4">{i + 1}</td>
                    <td className="break-words px-3 py-3 font-semibold">{category.name}</td>
                    <td className="whitespace-nowrap px-3 py-3">
                      {category.createdAt ? (
                        <time dateTime={category.createdAt}>{dateFormat.format(new Date(category.createdAt))}</time>
                      ) : "—"}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className="btn secondary" disabled={saving || deleting} onClick={() => {
                          setEditingId(category._id);
                          setName(category.name);
                          setError("");
                          setNotice("");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}>
                          <Pencil size={15} aria-hidden="true" /> Edit
                        </button>
                        <button type="button" className="btn secondary" disabled={saving || deleting} onClick={() => deleteCategory(category)}>
                          <Trash2 size={15} aria-hidden="true" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
