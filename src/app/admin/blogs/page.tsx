"use client";

import { apiRequest } from "@/lib/api-client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import AdminPagination from "@/components/AdminPagination";
import AdminImageUpload from "@/components/AdminImageUpload";
import ArticleEditor from "@/components/ArticleEditor";
import { createSlug } from "@/lib/create-slug";
import { getImageSrc } from "@/lib/image-url";

type BlogForm = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorName: string;
  categoryId: string | null;
  imageUrl: string;
  published: boolean;
};

type BlogEntry = BlogForm & {
  _id: string;
  createdAt: string;
};

type BlogCategory = { _id: string; name: string };

type BlogResponse = {
  items: BlogEntry[];
  total: number;
  page: number;
  pages: number;
  error?: string;
};

const emptyForm: BlogForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  authorName: "",
  categoryId: null,
  imageUrl: "",
  published: false,
};

export default function Blogs() {
  const [form, setForm] = useState<BlogForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<BlogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [categoryError, setCategoryError] = useState("");
  const [loadingCategories, setLoadingCategories] = useState(true);

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest<BlogResponse>(`/api/admin/blogs?page=${requestedPage}`, undefined, "Could not load blogs.");
      if (data.items.length === 0 && requestedPage > 1) {
        await load(requestedPage - 1);
        return;
      }
      setItems(data.items);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Could not load blogs.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  useEffect(() => {
    const controller = new AbortController();
    apiRequest<BlogCategory[]>("/api/admin/blog-categories", { signal: controller.signal }, "Could not load blog categories.")
      .then(setCategories)
      .catch(() => {
        if (!controller.signal.aborted) setCategoryError("Could not load blog categories.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingCategories(false);
      });
    return () => controller.abort();
  }, []);

  function startEdit(blog: BlogEntry) {
    setEditingId(blog._id);
    setForm({
      title: blog.title,
      slug: blog.slug,
      excerpt: blog.excerpt || "",
      content: blog.content,
      authorName: blog.authorName ?? "",
      categoryId: blog.categoryId ?? null,
      imageUrl: blog.imageUrl || "",
      published: blog.published,
    });
    setNotice("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await apiRequest(
        editingId ? `/api/admin/blogs/${editingId}` : "/api/admin/blogs",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
        "Could not save blog.",
      );
      setNotice(
        editingId ? "Blog updated successfully." : "Blog added successfully.",
      );
      setForm(emptyForm);
      setEditingId(null);
      await load(editingId ? page : 1);
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save blog.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function remove(blog: BlogEntry) {
    if (!window.confirm(`Delete "${blog.title}"? This cannot be undone.`))
      return;
    setDeletingId(blog._id);
    setError("");
    setNotice("");
    try {
      await apiRequest(`/api/admin/blogs/${blog._id}`, {
        method: "DELETE",
      }, "Could not delete blog.");
      setNotice("Blog deleted.");
      await load(items.length === 1 && page > 1 ? page - 1 : page);
      if (editingId === blog._id) cancelEdit();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : "Could not delete blog.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main
      className="container"
      style={{ maxWidth: 1180, padding: "42px 24px 60px" }}
    >
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>
        ← Admin dashboard
      </Link>
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "end",
          gap: 20,
          flexWrap: "wrap",
          margin: "8px 0 10px",
        }}
      >
        <div>
          <h1 style={{ fontSize: 36, margin: 0 }}>Blogs</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>
            Create and manage articles shown on your website.
          </p>
        </div>
        <div className="card" style={{ minWidth: 130, padding: "12px 18px" }}>
          <span style={{ color: "#667085", fontSize: 13 }}>All articles</span>
          <strong style={{ display: "block", fontSize: 26 }}>{total}</strong>
        </div>
      </header>

      {(error || notice) && (
        <p
          role={error ? "alert" : "status"}
          className="card"
          style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}
        >
          {error || notice}
        </p>
      )}

      <form onSubmit={save} style={{ marginBottom: 30 }}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5">
          <section className="card">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: 12,
                alignItems: "center",
              }}
            >
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>
                  {editingId ? "Edit article" : "Basic information"}
                </h2>
                <p
                  style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}
                >
                  Main blog details.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  className="btn secondary"
                  onClick={cancelEdit}
                >
                  <X size={16} /> Cancel
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>
                Title
                <input
                  required
                  minLength={3}
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setForm((current) => ({
                      ...current,
                      title,
                      slug: editingId ? current.slug : createSlug(title),
                    }));
                  }}
                />
              </label>
              <label>
                URL slug
                <input
                  readOnly={!editingId}
                  required
                  minLength={3}
                  value={form.slug}
                  onChange={(event) =>
                    setForm({ ...form, slug: event.target.value })
                  }
                  placeholder="example-article"
                />
              </label>
              <label className="md:col-span-2">
                Short excerpt
                <textarea
                  rows={2}
                  value={form.excerpt}
                  onChange={(event) =>
                    setForm({ ...form, excerpt: event.target.value })
                  }
                />
              </label>
              <label>
                Author name
                <input
                  value={form.authorName}
                  maxLength={100}
                  onChange={(event) => setForm({ ...form, authorName: event.target.value })}
                />
              </label>
              <label>
                Blog category
                <select
                  value={form.categoryId ?? ""}
                  disabled={loadingCategories || Boolean(categoryError)}
                  onChange={(event) => setForm({ ...form, categoryId: event.target.value || null })}
                >
                  <option value="">{loadingCategories ? "Loading categories…" : "No category"}</option>
                  {form.categoryId && !categories.some((category) => category._id === form.categoryId) && (
                    <option value={form.categoryId}>Current category</option>
                  )}
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>{category.name}</option>
                  ))}
                </select>
              </label>
              {categoryError && <p className="md:col-span-2" role="alert">{categoryError}</p>}
              <ArticleEditor
                value={form.content}
                onChange={(content) => setForm((current) => ({ ...current, content }))}
              />
            </div>
          </section>
          <aside className="card" style={{ alignSelf: "start" }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Blog image</h2>
            <p style={{ color: "#667085", margin: "5px 0 14px", fontSize: 14 }}>
              Cover image for your article.
            </p>
            <AdminImageUpload
              category="blog"
              imageUrl={form.imageUrl}
              onImageChange={(imageUrl) =>
                setForm((current) => ({ ...current, imageUrl }))
              }
              onUploadingChange={setUploadingImage}
            />
          </aside>
        </div>
        <div
          className="card"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            marginTop: 18,
          }}
        >
          <label
            style={{ display: "flex", alignItems: "center", gap: 9, margin: 0 }}
          >
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) =>
                setForm({ ...form, published: event.target.checked })
              }
              style={{ width: 17, height: 17, margin: 0 }}
            />
            Publish article on the website
          </label>
          <button className="btn" disabled={saving || uploadingImage}>
            {uploadingImage ? (
              "Uploading image..."
            ) : saving ? (
              "Saving..."
            ) : editingId ? (
              <>
                <Save size={17} /> Save changes
              </>
            ) : (
              <>
                <Plus size={17} /> Add blog
              </>
            )}
          </button>
        </div>
      </form>

      <section>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 14,
          }}
        >
          <h2 style={{ fontSize: 24, margin: 0 }}>All articles</h2>
          <span style={{ color: "#667085", fontSize: 14 }}>Newest first</span>
        </div>
        {loading ? (
          <div className="card">Loading articles...</div>
        ) : items.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 38 }}>
            <h3 style={{ marginTop: 0 }}>No articles yet</h3>
            <p style={{ color: "#667085" }}>
              Your new blogs will appear here after you save them.
            </p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table
                className="admin-table"
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  textAlign: "left",
                  minWidth: 760,
                }}
              >
                <thead>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Blog</th>
                    <th style={{ padding: "13px 16px" }}>Slug</th>
                    <th style={{ padding: "13px 16px" }}>Date</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((blog) => (
                    <tr
                      key={blog._id}
                      style={{ borderTop: "1px solid #edf0f5" }}
                    >
                      <td style={{ padding: "13px 16px" }}>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            minWidth: 260,
                          }}
                        >
                          {blog.imageUrl ? (
                            <img
                              src={getImageSrc(blog.imageUrl)}
                              alt=""
                              style={{
                                width: 52,
                                height: 52,
                                objectFit: "cover",
                                borderRadius: 9,
                                border: "1px solid #e7ebf2",
                              }}
                            />
                          ) : (
                            <div
                              aria-hidden="true"
                              style={{
                                width: 52,
                                height: 52,
                                borderRadius: 9,
                                background: "#eef2ff",
                                color: "#3157d5",
                                display: "grid",
                                placeItems: "center",
                                fontSize: 20,
                                fontWeight: 800,
                              }}
                            >
                              {blog.title.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <strong
                              style={{ display: "block", color: "#172033" }}
                            >
                              {blog.title}
                            </strong>
                            <span
                              style={{
                                display: "block",
                                maxWidth: 350,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                color: "#667085",
                                fontSize: 13,
                                marginTop: 4,
                              }}
                            >
                              {blog.excerpt || blog.content}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>
                        /{blog.slug}
                      </td>
                      <td
                        style={{
                          padding: "13px 16px",
                          color: "#667085",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {new Date(blog.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <span
                          style={{
                            padding: "5px 10px",
                            borderRadius: 99,
                            background: blog.published ? "#ecfdf3" : "#f2f4f7",
                            color: blog.published ? "#067647" : "#475467",
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          {blog.published ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            gap: 7,
                          }}
                        >
                          <button
                            type="button"
                            aria-label={`Edit ${blog.title}`}
                            title="Edit blog"
                            onClick={() => startEdit(blog)}
                            style={{
                              width: 38,
                              height: 38,
                              display: "grid",
                              placeItems: "center",
                              background: "#fff",
                              border: "1px solid #dce2ed",
                              borderRadius: 9,
                              color: "#475467",
                              cursor: "pointer",
                            }}
                          >
                            <Pencil size={17} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${blog.title}`}
                            title="Delete blog"
                            onClick={() => void remove(blog)}
                            disabled={deletingId === blog._id}
                            style={{
                              width: 38,
                              height: 38,
                              display: "grid",
                              placeItems: "center",
                              background: "#fff",
                              border: "1px solid #fecdca",
                              borderRadius: 9,
                              color: "#b42318",
                              cursor: "pointer",
                            }}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <AdminPagination
          page={page}
          pages={pages}
          total={total}
          itemLabel="articles"
          loading={loading}
          onChange={(nextPage) => void load(nextPage)}
        />
      </section>
    </main>
  );
}
