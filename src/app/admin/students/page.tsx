"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, Search, UserCheck, UserX, X } from "lucide-react";

type Student = {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  active?: boolean;
  disconnectedAt?: string;
  createdAt: string;
};

type StudentForm = {
  name: string;
  email: string;
  phone: string;
  password: string;
  active: boolean;
};

const emptyForm: StudentForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  active: true,
};

export default function AdminStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/students");
      const data = (await response.json()) as Student[] | { error?: string };
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load students.");
      }
      setStudents(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load students.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(student: Student) {
    setEditingId(student._id);
    setForm({
      name: student.name,
      email: student.email,
      phone: student.phone || "",
      password: "",
      active: student.active !== false,
    });
    setError("");
    setNotice("");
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
        editingId ? `/api/admin/students/${editingId}` : "/api/admin/students",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save student.");
      setNotice(editingId ? "Student updated successfully." : "Student added successfully.");
      cancelEdit();
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save student.");
    } finally {
      setSaving(false);
    }
  }

  async function setConnection(student: Student, active: boolean) {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/students/${student._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: student.name,
          email: student.email,
          phone: student.phone || "",
          active,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not update student status.");
      setNotice(active ? "Student connected successfully." : "Student disconnected. They cannot log in now.");
      await load();
    } catch (statusError) {
      setError(statusError instanceof Error ? statusError.message : "Could not update student status.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = students.filter((student) => {
    const value = `${student.name} ${student.email} ${student.phone || ""}`.toLowerCase();
    return value.includes(search.toLowerCase());
  });
  const connectedCount = students.filter((student) => student.active !== false).length;
  const disconnectedCount = students.length - connectedCount;

  return (
    <main className="container" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", margin: "22px 0 28px" }}>
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>STUDENT MANAGEMENT</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Students</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>View, update and control student account access.</p>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span style={{ color: "#667085", fontSize: 13 }}>All students</span>
            <strong style={{ display: "block", fontSize: 26 }}>{students.length}</strong>
          </div>
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span style={{ color: "#667085", fontSize: 13 }}>Connected</span>
            <strong style={{ display: "block", fontSize: 26, color: "#067647" }}>{connectedCount}</strong>
          </div>
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span style={{ color: "#667085", fontSize: 13 }}>Disconnected</span>
            <strong style={{ display: "block", fontSize: 26, color: "#b42318" }}>{disconnectedCount}</strong>
          </div>
        </div>
      </header>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className="card" style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}

      <form className="card" onSubmit={save} style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit student" : "Add student"}</h2>
            <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>
              {editingId ? "Update account details or reset the password." : "Create a student account directly."}
            </p>
          </div>
          {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel edit</button>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4" style={{ marginTop: 10 }}>
          <label>Student name
            <input required minLength={2} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label>Email
            <input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label>Phone
            <input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder="+91 98765 43210" />
          </label>
          <label>{editingId ? "New password (optional)" : "Password"}
            <input
              required={!editingId}
              type="password"
              minLength={8}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder={editingId ? "Leave blank to keep current password" : "Minimum 8 characters"}
            />
          </label>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 9, margin: "4px 0 18px" }}>
          <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} style={{ width: 17, height: 17, margin: 0 }} />
          Connected — allow this student to log in
        </label>
        <button className="btn" disabled={saving}>
          {saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Add student</>}
        </button>
      </form>

      <section className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "16px 18px", borderBottom: "1px solid #edf0f5", flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>All students</h2>
          <label style={{ width: "min(280px, 100%)", margin: 0, position: "relative" }}>
            <Search size={16} style={{ position: "absolute", left: 12, top: 16, color: "#667085" }} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name, email or phone"
              style={{ marginTop: 0, paddingLeft: 38 }}
              aria-label="Search students"
            />
          </label>
        </div>
        {loading ? (
          <p style={{ padding: 18 }}>Loading students...</p>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: 38 }}>
            <h3>{search ? "No matching students" : "No students yet"}</h3>
            <p style={{ color: "#667085" }}>{search ? "Try a different search." : "Registered students will appear here."}</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 820 }}>
              <thead>
                <tr>
                  <th style={{ padding: "13px 16px" }}>Sr.No.</th>
                  <th style={{ padding: "13px 16px" }}>Student</th>
                  <th style={{ padding: "13px 16px" }}>Phone</th>
                  <th style={{ padding: "13px 16px" }}>Joined</th>
                  <th style={{ padding: "13px 16px" }}>Status</th>
                  <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((student) => {
                  const active = student.active !== false;
                  return (
                    <tr key={student._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "13px 16px" }}>{students.indexOf(student) + 1}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <strong style={{ display: "block" }}>{student.name}</strong>
                        <span style={{ color: "#667085", fontSize: 13 }}>{student.email}</span>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>{student.phone || "—"}</td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>
                        {student.createdAt ? new Date(student.createdAt).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: active ? "#ecfdf3" : "#fef3f2", color: active ? "#067647" : "#b42318", fontSize: 12, fontWeight: 700 }}>
                          {active ? "Connected" : "Disconnected"}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px" }}>
                        <div style={{ display: "flex", justifyContent: "flex-end", gap: 7, flexWrap: "wrap" }}>
                          <button type="button" className="btn secondary" onClick={() => startEdit(student)} aria-label={`Edit ${student.name}`}>
                            <Pencil size={16} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn secondary"
                            disabled={saving}
                            onClick={() => void setConnection(student, !active)}
                            style={{ color: active ? "#b42318" : "#067647" }}
                          >
                            {active ? <UserX size={16} /> : <UserCheck size={16} />}
                            {active ? "Disconnect" : "Connect"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
