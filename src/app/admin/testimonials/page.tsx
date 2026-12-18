"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { MessageSquareQuote, Pencil, Plus, Save, Star, Trash2, X } from "lucide-react";
import AdminPagination from "@/components/AdminPagination";
import AdminImageUpload from "@/components/AdminImageUpload";

type TestimonialForm = {
  name: string;
  role: string;
  message: string;
  imageUrl: string;
  rating: number;
  active: boolean;
};

type TestimonialEntry = TestimonialForm & {
  _id: string;
  createdAt: string;
};

type TestimonialResponse = {
  items: TestimonialEntry[];
  total: number;
  page: number;
  pages: number;
  error?: string;
};

const emptyForm: TestimonialForm = { name: "", role: "", message: "", imageUrl: "", rating: 5, active: true };

export default function Testimonials() {
  const [form, setForm] = useState<TestimonialForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<TestimonialEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/testimonials?page=${requestedPage}`);
      const data = (await response.json()) as TestimonialResponse;
      if (!response.ok) throw new Error(data.error || "Could not load testimonials.");
      if (data.items.length === 0 && requestedPage > 1) {
        await load(requestedPage - 1);
        return;
      }
      setItems(data.items);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load testimonials.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  function startEdit(item: TestimonialEntry) {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      role: item.role || "",
      message: item.message || "",
      imageUrl: item.imageUrl || "",
      rating: item.rating || 5,
      active: item.active,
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
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(
        editingId ? `/api/admin/testimonials/${editingId}` : "/api/admin/testimonials",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save testimonial.");
      setNotice(editingId ? "Testimonial updated successfully." : "Testimonial added successfully.");
      setForm(emptyForm);
      setEditingId(null);
      await load(editingId ? page : 1);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save testimonial.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: TestimonialEntry) {
    if (!window.confirm(`Delete testimonial from ${item.name}? This cannot be undone.`)) return;
    setDeletingId(item._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/testimonials/${item._id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not delete testimonial.");
      setNotice("Testimonial deleted.");
      await load(items.length === 1 && page > 1 ? page - 1 : page);
      if (editingId === item._id) cancelEdit();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete testimonial.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", margin: "22px 0 28px" }}>
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>COMMUNITY VOICE</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Testimonials</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>Manage learner feedback displayed on your website.</p>
        </div>
        <div className="card" style={{ minWidth: 130, padding: "12px 18px" }}>
          <span style={{ color: "#667085", fontSize: 13 }}>All testimonials</span>
          <strong style={{ display: "block", fontSize: 26 }}>{total}</strong>
        </div>
      </header>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className="card" style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}

      <form onSubmit={save} style={{ marginBottom: 30 }}>
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5">
          <section className="card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit testimonial" : "Basic information"}</h2>
                <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Learner feedback details.</p>
              </div>
              {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel</button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ marginTop: 12 }}>
              <label>Learner name
                <input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <label>Role or course
                <input value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="e.g. Data Analyst student" />
              </label>
              <label>Rating
                <select value={form.rating} onChange={(event) => setForm({ ...form, rating: Number(event.target.value) })}>
                  {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? "" : "s"}</option>)}
                </select>
              </label>
              <label className="md:col-span-2">Feedback
                <textarea required rows={6} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
              </label>
            </div>
          </section>
          <aside className="card" style={{ alignSelf: "start" }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Learner image</h2>
            <p style={{ color: "#667085", margin: "5px 0 14px", fontSize: 14 }}>Photo shown with this testimonial.</p>
            <AdminImageUpload category="testimonial" imageUrl={form.imageUrl} onImageChange={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))} onUploadingChange={setUploadingImage} />
          </aside>
        </div>
        <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginTop: 18 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 9, margin: 0 }}>
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} style={{ width: 17, height: 17, margin: 0 }} />
            Show testimonial on the website
          </label>
          <button className="btn" disabled={saving || uploadingImage}>
            {uploadingImage ? "Uploading image..." : saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Add testimonial</>}
          </button>
        </div>
      </form>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 24, margin: 0 }}>Learner feedback</h2>
          <span style={{ color: "#667085", fontSize: 14 }}>Newest first</span>
        </div>
        {loading ? <div className="card">Loading testimonials...</div> : items.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 38 }}>
            <MessageSquareQuote size={30} color="#3157d5" style={{ margin: "0 auto" }} />
            <h3>No testimonials yet</h3>
            <p style={{ color: "#667085" }}>Learner feedback will appear here after you add it.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 780 }}>
                <thead style={{ background: "#f8fafc", color: "#667085", fontSize: 12, textTransform: "uppercase" }}>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Learner</th>
                    <th style={{ padding: "13px 16px" }}>Feedback</th>
                    <th style={{ padding: "13px 16px" }}>Rating</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 210 }}>
                          {item.imageUrl
                            ? <img src={item.imageUrl} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: "50%", border: "1px solid #e7ebf2" }} />
                            : <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: "50%", background: "#eef2ff", color: "#3157d5", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 800 }}>{item.name.charAt(0).toUpperCase()}</div>}
                          <div>
                            <strong style={{ display: "block", color: "#172033" }}>{item.name}</strong>
                            <span style={{ color: "#667085", fontSize: 13 }}>{item.role || "Learner"}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", maxWidth: 380 }}>
                        <span style={{ color: "#475467", display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: 2, overflow: "hidden", lineHeight: 1.5 }}>{item.message}</span>
                      </td>
                      <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: "#b54708", fontWeight: 700 }}>
                          <Star size={15} fill="currentColor" /> {item.rating}/5
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: item.active ? "#ecfdf3" : "#f2f4f7", color: item.active ? "#067647" : "#475467", fontSize: 12, fontWeight: 700 }}>
                          {item.active ? "Visible" : "Hidden"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 7 }}>
                          <button type="button" aria-label={`Edit testimonial from ${item.name}`} title="Edit testimonial" onClick={() => startEdit(item)} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #dce2ed", borderRadius: 9, color: "#475467", cursor: "pointer" }}><Pencil size={17} /></button>
                          <button type="button" aria-label={`Delete testimonial from ${item.name}`} title="Delete testimonial" onClick={() => void remove(item)} disabled={deletingId === item._id} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #fecdca", borderRadius: 9, color: "#b42318", cursor: "pointer" }}><Trash2 size={17} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <AdminPagination page={page} pages={pages} total={total} itemLabel="testimonials" loading={loading} onChange={(nextPage) => void load(nextPage)} />
      </section>
    </main>
  );
}
