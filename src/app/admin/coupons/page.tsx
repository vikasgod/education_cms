"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Plus, Save, TicketPercent, Trash2, X } from "lucide-react";

type CouponForm = {
  code: string;
  discountType: "percentage" | "flat";
  discountValue: string;
  expiresAt: string;
  maxUses: string;
  active: boolean;
};

type CouponItem = {
  _id: string;
  code: string;
  discountType: "percentage" | "flat";
  discountValue: number;
  active: boolean;
  expiresAt?: string;
  maxUses?: number;
  usedCount: number;
  createdAt: string;
};

type CouponResponse = CouponItem[] | { error?: string };

const emptyForm: CouponForm = {
  code: "",
  discountType: "percentage",
  discountValue: "10",
  expiresAt: "",
  maxUses: "",
  active: true,
};

function getStatus(coupon: CouponItem) {
  if (!coupon.active) return { label: "Inactive", color: "#475467", background: "#f2f4f7" };
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { label: "Expired", color: "#b42318", background: "#fef3f2" };
  }
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return { label: "Limit reached", color: "#b54708", background: "#fffaeb" };
  }
  return { label: "Active", color: "#067647", background: "#ecfdf3" };
}

export default function Coupons() {
  const [items, setItems] = useState<CouponItem[]>([]);
  const [form, setForm] = useState<CouponForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/coupons");
      const data = (await response.json()) as CouponResponse;
      if (!response.ok || !Array.isArray(data)) {
        throw new Error(!Array.isArray(data) && data.error ? data.error : "Could not load coupons.");
      }
      setItems(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load coupons.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function startEdit(coupon: CouponItem) {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: String(coupon.discountValue),
      expiresAt: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString().slice(0, 10) : "",
      maxUses: coupon.maxUses ? String(coupon.maxUses) : "",
      active: coupon.active,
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
    const body = {
      code: form.code,
      discountType: form.discountType,
      discountValue: Number(form.discountValue),
      expiresAt: form.expiresAt ? `${form.expiresAt}T23:59:59.999Z` : "",
      maxUses: form.maxUses ? Number(form.maxUses) : undefined,
      active: form.active,
    };

    try {
      const response = await fetch(
        editingId ? `/api/admin/coupons/${editingId}` : "/api/admin/coupons",
        {
          method: editingId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save coupon.");
      setNotice(editingId ? "Coupon updated successfully." : "Coupon created successfully.");
      setEditingId(null);
      setForm(emptyForm);
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(coupon: CouponItem) {
    if (!window.confirm(`Delete coupon "${coupon.code}"? This cannot be undone.`)) return;
    setDeletingId(coupon._id);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/coupons/${coupon._id}`, { method: "DELETE" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not delete coupon.");
      setNotice("Coupon deleted.");
      if (editingId === coupon._id) cancelEdit();
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete coupon.");
    } finally {
      setDeletingId(null);
    }
  }

  const activeCount = items.filter((coupon) => getStatus(coupon).label === "Active").length;

  return (
    <main className="container" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", margin: "22px 0 28px" }}>
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>PRICING & OFFERS</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Coupons</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>Create discounts and manage existing coupon codes.</p>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span style={{ color: "#667085", fontSize: 13 }}>All coupons</span>
            <strong style={{ display: "block", fontSize: 26 }}>{items.length}</strong>
          </div>
          <div className="card" style={{ minWidth: 118, padding: "12px 18px" }}>
            <span style={{ color: "#667085", fontSize: 13 }}>Active now</span>
            <strong style={{ display: "block", fontSize: 26, color: "#067647" }}>{activeCount}</strong>
          </div>
        </div>
      </header>

      {(error || notice) && (
        <p role={error ? "alert" : "status"} className="card" style={{ marginBottom: 18, color: error ? "#b42318" : "#067647" }}>
          {error || notice}
        </p>
      )}

      <form className="card" onSubmit={save} style={{ marginBottom: 30 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{editingId ? "Edit coupon" : "Create a coupon"}</h2>
            <p style={{ color: "#667085", margin: "5px 0 0", fontSize: 14 }}>Set the discount, optional expiry date and usage limit.</p>
          </div>
          {editingId && <button type="button" className="btn secondary" onClick={cancelEdit}><X size={16} /> Cancel edit</button>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" style={{ marginTop: 12 }}>
          <label>Coupon code
            <input required minLength={3} maxLength={40} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} placeholder="e.g. LEARN20" />
          </label>
          <label>Discount type
            <select value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value as CouponForm["discountType"] })}>
              <option value="percentage">Percentage</option>
              <option value="flat">Flat amount (₹)</option>
            </select>
          </label>
          <label>Discount value {form.discountType === "percentage" ? "(%)" : "(₹)"}
            <input required type="number" min="0.01" max={form.discountType === "percentage" ? 100 : undefined} step="0.01" value={form.discountValue} onChange={(event) => setForm({ ...form, discountValue: event.target.value })} />
          </label>
          <label>Expiry date <span style={{ color: "#667085", fontWeight: 400 }}>(optional)</span>
            <input type="date" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} />
          </label>
          <label>Maximum uses <span style={{ color: "#667085", fontWeight: 400 }}>(optional)</span>
            <input type="number" min="1" step="1" value={form.maxUses} onChange={(event) => setForm({ ...form, maxUses: event.target.value })} placeholder="Unlimited" />
          </label>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 14, marginTop: 6 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 9, margin: 0 }}>
            <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} style={{ width: 17, height: 17, margin: 0 }} />
            Coupon is active
          </label>
          <button className="btn" disabled={saving}>
            {saving ? "Saving..." : editingId ? <><Save size={17} /> Save changes</> : <><Plus size={17} /> Create coupon</>}
          </button>
        </div>
      </form>

      <section>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 24, margin: 0 }}>All coupons</h2>
          <span style={{ color: "#667085", fontSize: 14 }}>Newest first</span>
        </div>
        {loading ? <div className="card">Loading coupons...</div> : items.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: 38 }}>
            <TicketPercent size={30} color="#3157d5" style={{ margin: "0 auto" }} />
            <h3>No coupons yet</h3>
            <p style={{ color: "#667085" }}>Coupons you create will appear here.</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 780 }}>
                <thead style={{ background: "#f8fafc", color: "#667085", fontSize: 12, textTransform: "uppercase" }}>
                  <tr>
                    <th style={{ padding: "13px 16px" }}>Coupon</th>
                    <th style={{ padding: "13px 16px" }}>Discount</th>
                    <th style={{ padding: "13px 16px" }}>Usage</th>
                    <th style={{ padding: "13px 16px" }}>Expiry</th>
                    <th style={{ padding: "13px 16px" }}>Status</th>
                    <th style={{ padding: "13px 16px", textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((coupon) => {
                    const status = getStatus(coupon);
                    return (
                      <tr key={coupon._id} style={{ borderTop: "1px solid #edf0f5" }}>
                        <td style={{ padding: "13px 16px" }}>
                          <strong style={{ display: "block", color: "#172033", letterSpacing: 0.4 }}>{coupon.code}</strong>
                          <span style={{ color: "#667085", fontSize: 13 }}>{coupon.discountType === "percentage" ? "Percentage off" : "Fixed amount off"}</span>
                        </td>
                        <td style={{ padding: "13px 16px", fontWeight: 800, whiteSpace: "nowrap" }}>
                          {coupon.discountType === "percentage" ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                        </td>
                        <td style={{ padding: "13px 16px", color: "#475467", whiteSpace: "nowrap" }}>
                          {coupon.usedCount || 0} / {coupon.maxUses || "∞"}
                        </td>
                        <td style={{ padding: "13px 16px", color: "#667085", whiteSpace: "nowrap" }}>
                          {coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString("en-IN", { timeZone: "UTC" }) : "No expiry"}
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          <span style={{ padding: "5px 10px", borderRadius: 99, background: status.background, color: status.color, fontSize: 12, fontWeight: 700 }}>
                            {status.label}
                          </span>
                        </td>
                        <td style={{ padding: "13px 16px" }}>
                          <div style={{ display: "flex", justifyContent: "flex-end", gap: 7 }}>
                            <button type="button" aria-label={`Edit ${coupon.code}`} title="Edit coupon" onClick={() => startEdit(coupon)} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #dce2ed", borderRadius: 9, color: "#475467", cursor: "pointer" }}>
                              <Pencil size={17} />
                            </button>
                            <button type="button" aria-label={`Delete ${coupon.code}`} title="Delete coupon" onClick={() => void remove(coupon)} disabled={deletingId === coupon._id} style={{ width: 38, height: 38, display: "grid", placeItems: "center", background: "#fff", border: "1px solid #fecdca", borderRadius: 9, color: "#b42318", cursor: "pointer" }}>
                              <Trash2 size={17} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
