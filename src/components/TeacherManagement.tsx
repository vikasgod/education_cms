"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, Trash2, Users, X } from "lucide-react";
import AdminPagination from "@/components/AdminPagination";
import AdminImageUpload from "@/components/AdminImageUpload";
import { getImageSrc } from "@/lib/image-url";

type TeacherForm = {
  name: string;
  role: string;
  message: string;
  qualification: string;
  skills: string;
  imageUrl: string;
  active: boolean;
};

type TeacherEntry = Omit<TeacherForm, "skills"> & {
  skills?: string[];
  _id: string;
  createdAt: string;
};

type TeacherResponse = {
  items: TeacherEntry[];
  total: number;
  page: number;
  pages: number;
  error?: string;
};

function shortenText(value: string, maxLength: number) {
  const text = value.trim();
  return text.length > maxLength ? `${text.slice(0, maxLength).trimEnd()}...` : text;
}

const emptyForm: TeacherForm = {
  name: "",
  role: "",
  message: "",
  qualification: "",
  skills: "",
  imageUrl: "",
  active: true,
};

export default function TeacherManagement() {
  const [form, setForm] = useState<TeacherForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<TeacherEntry[]>([]);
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
      const response = await fetch(`/api/admin/teacher?page=${requestedPage}`);
      const data = (await response.json()) as TeacherResponse;
      if (!response.ok) throw new Error(data.error || "Could not load teacher members.");
      if (data.items.length === 0 && requestedPage > 1) {
        await load(requestedPage - 1);
        return;
      }
      setItems(data.items);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load teacher members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  function startEdit(item: TeacherEntry) {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      role: item.role || "",
      message: item.message || "",
      qualification: item.qualification || "",
      skills: (item.skills || []).join(", "),
      imageUrl: item.imageUrl || "",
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
        editingId ? `/api/admin/teacher/${editingId}` : "/api/admin/teacher",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            skills: form.skills.split(/[,\n]/).map((skill) => skill.trim()).filter(Boolean),
          }),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save teacher member.");
      setNotice(editingId ? "Teacher member updated successfully." : "Teacher member added successfully.");
      setForm(emptyForm);
      setEditingId(null);
      await load(editingId ? page : 1);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save teacher member.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: TeacherEntry) {
    if (!window.confirm(`Delete teacher member ${item.name}? This cannot be undone.`)) return;
    setDeletingId(item._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/teacher/${item._id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not delete teacher member.");
      setNotice("Teacher member deleted.");
      await load(items.length === 1 && page > 1 ? page - 1 : page);
      if (editingId === item._id) cancelEdit();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete teacher member.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="container" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", margin: "8px 0 10px" }}>
        <div>
          <h1 style={{ fontSize: 36, margin: 0 }}>Our Teacher</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>Manage the people and profiles displayed on your website.</p>
        </div>
        <div className="card" style={{ minWidth: 130, padding: "12px 18px" }}>
          <span style={{ color: "#667085", fontSize: 13 }}>Teacher members</span>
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
                <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit teacher member" : "Teacher information"}</h2>
                <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Add a name, role, background and skills.</p>
              </div>
              {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel</button>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label>Teacher name
                <input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
              <label>Job title or designation
                <input value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} placeholder="e.g. Course Instructor" />
              </label>
              <label className="md:col-span-2">Short introduction
                <textarea required rows={6} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder="Write a brief introduction about this teacher member." />
              </label>
              <label>Qualification
                <input value={form.qualification} onChange={(event) => setForm({ ...form, qualification: event.target.value })} placeholder="e.g. M.Sc. Mathematics, B.Ed." />
              </label>
              <label>Skills (comma-separated)
                <textarea rows={3} value={form.skills} onChange={(event) => setForm({ ...form, skills: event.target.value })} placeholder="e.g. Mathematics, Lesson planning, Student mentoring" />
              </label>
            </div>
          </section>
          <aside className="card" style={{ alignSelf: "start" }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Team member photo</h2>
            <p style={{ color: "#667085", margin: "5px 0 14px", fontSize: 14 }}>Photo shown in the team carousel.</p>
            <AdminImageUpload category="testimonial" imageUrl={form.imageUrl} onImageChange={(imageUrl) => setForm((current) => ({ ...current, imageUrl }))} onUploadingChange={setUploadingImage} />
          </aside>
        </div>
        <div className="card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginTop: 18 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 9, margin: 0 }}>
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} style={{ width: 17, height: 17, margin: 0 }} />
            Show team member on the website
          </label>
          <button className="btn" disabled={saving || uploadingImage}>
            {uploadingImage ? "Uploading image..." : saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Add team member</>}
          </button>
        </div>
      </form>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 24, margin: 0 }}>Team members</h2>
          <span style={{ color: "#667085", fontSize: 14 }}>Newest first</span>
        </div>
        {loading ? <div className="card">Loading team members...</div> : items.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 38 }}>
            <Users size={30} color="#3157d5" style={{ margin: "0 auto" }} />
            <h3>No teacher members yet</h3>
            <p style={{ color: "#667085" }}>Teacher profiles will appear here after you add them.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table className="admin-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 780 }}>
                <thead>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Sr.No.</th>
                    <th style={{ padding: "13px 16px" }}>Teacher member</th>
                    <th style={{ padding: "13px 16px" }}>Introduction</th>
                    <th style={{ padding: "13px 16px" }}>Visibility</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "10px 12px" }}>{(page - 1) * 10 + items.indexOf(item) + 1}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 210 }}>
                          {item.imageUrl
                            ? <img src={getImageSrc(item.imageUrl)} alt="" style={{ width: 48, height: 48, objectFit: "cover", borderRadius: "50%", border: "1px solid #e7ebf2" }} />
                            : <div aria-hidden="true" style={{ width: 48, height: 48, borderRadius: "50%", background: "#eef2ff", color: "#3157d5", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 800 }}>{item.name.charAt(0).toUpperCase()}</div>}
                          <div>
                            <strong style={{ display: "block", color: "#172033" }}>{item.name}</strong>
                            <span style={{ color: "#667085", fontSize: 13 }}>{item.role || "Team member"}</span>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "13px 16px", maxWidth: 380 }}>
                        <span
                          title={item.message}
                          style={{ display: "block", maxWidth: 260, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "#475467", lineHeight: 1.5 }}
                        >
                          {shortenText(item.message, 48)}
                        </span>
                        {item.qualification && <small style={{ display: "block", color: "#667085", marginTop: 4 }}>Qualification: {item.qualification}</small>}
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: item.active ? "#ecfdf3" : "#f2f4f7", color: item.active ? "#067647" : "#475467", fontSize: 12, fontWeight: 700 }}>
                          {item.active ? "Visible" : "Hidden"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 7 }}>
                          <button type="button" aria-label={`Edit team member ${item.name}`} title="Edit team member" onClick={() => startEdit(item)} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #dce2ed", borderRadius: 9, color: "#475467", cursor: "pointer" }}><Pencil size={17} /></button>
                          <button type="button" aria-label={`Delete team member ${item.name}`} title="Delete team member" onClick={() => void remove(item)} disabled={deletingId === item._id} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #fecdca", borderRadius: 9, color: "#b42318", cursor: "pointer" }}><Trash2 size={17} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        <AdminPagination page={page} pages={pages} total={total} itemLabel="team members" loading={loading} onChange={(nextPage) => void load(nextPage)} />
      </section>
    </main>
  );
}
