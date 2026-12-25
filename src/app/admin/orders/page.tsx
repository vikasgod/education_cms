"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AdminPagination from "@/components/AdminPagination";

type OrderItem = {
  _id: string;
  amount: number;
  status: "created" | "paid" | "failed";
  couponCode?: string;
  createdAt: string;
  userId?: { name?: string; email?: string } | null;
  courseId?: { title?: string } | null;
};

type OrderResponse = {
  items: OrderItem[];
  total: number;
  page: number;
  pages: number;
  limit: number;
  error?: string;
};

function getStatus(status: OrderItem["status"]) {
  if (status === "paid") return { label: "Paid", background: "#ecfdf3", color: "#067647" };
  if (status === "failed") return { label: "Failed", background: "#fef3f2", color: "#b42318" };
  return { label: "Created", background: "#fffaeb", color: "#b54708" };
}

export default function Orders() {
  const [items, setItems] = useState<OrderItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async (requestedPage: number) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/admin/orders?page=${requestedPage}`);
      const data = (await response.json()) as OrderResponse;
      if (!response.ok) throw new Error(data.error || "Could not load orders.");
      if (data.items.length === 0 && requestedPage > 1) {
        await load(requestedPage - 1);
        return;
      }
      setItems(data.items);
      setPage(data.page);
      setPages(data.pages);
      setTotal(data.total);
      setLimit(data.limit);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(1);
  }, [load]);

  const paidCount = items.filter((order) => order.status === "paid").length;
  const pagePaidRevenue = items
    .filter((order) => order.status === "paid")
    .reduce((sum, order) => sum + order.amount, 0);

  return (
    <main className="container" style={{ maxWidth: 1180, padding: "42px 24px 60px" }}>
      <Link href="/admin" style={{ color: "#3157d5", fontWeight: 700 }}>← Admin dashboard</Link>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", margin: "22px 0 28px" }}>
        <div>
          <p style={{ color: "#3157d5", fontSize: 13, fontWeight: 800, letterSpacing: 1, margin: "0 0 8px" }}>ORDER MANAGEMENT</p>
          <h1 style={{ fontSize: 36, margin: 0 }}>Orders</h1>
          <p style={{ color: "#667085", marginBottom: 0 }}>View student purchases and payment status.</p>
        </div>
        <div className="card" style={{ minWidth: 130, padding: "12px 18px" }}>
          <span style={{ color: "#667085", fontSize: 13 }}>All orders</span>
          <strong style={{ display: "block", fontSize: 26 }}>{total}</strong>
        </div>
      </header>

      {error && (
        <p role="alert" className="card" style={{ marginBottom: 18, color: "#b42318" }}>{error}</p>
      )}

      <section className="card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "16px 18px", borderBottom: "1px solid #edf0f5", flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontSize: 22 }}>Order list</h2>
          <span style={{ color: "#667085", fontSize: 13 }}>
            Paid on this page: {paidCount} · ₹{pagePaidRevenue.toLocaleString("en-IN")}
          </span>
        </div>

        {loading ? (
          <p style={{ padding: 18 }}>Loading orders...</p>
        ) : items.length === 0 ? (
          <div style={{ textAlign: "center", padding: 38 }}>
            <h3>No orders yet</h3>
            <p style={{ color: "#667085" }}>Student purchases will appear here.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="admin-table" style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: 820 }}>
              <thead>
                <tr>
                  <th style={{ padding: "5px 8px" }}>Sr.No.</th>
                  <th style={{ padding: "13px 16px" }}>Student</th>
                  <th style={{ padding: "13px 16px" }}>Course</th>
                  <th style={{ padding: "13px 16px" }}>Amount</th>
                  <th style={{ padding: "13px 16px" }}>Coupon</th>
                  <th style={{ padding: "13px 16px" }}>Status</th>
                  <th style={{ padding: "13px 16px" }}>Date</th>
                </tr>
              </thead>
              <tbody>
                {items.map((order) => {
                  const status = getStatus(order.status);
                  return (
                    <tr key={order._id} style={{ borderTop: "1px solid #edf0f5" }}>
                      <td style={{ padding: "13px 16px" }}>{(page - 1) * limit + items.indexOf(order) + 1}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <strong style={{ display: "block" }}>{order.userId?.name || "Unknown student"}</strong>
                        <span style={{ color: "#667085", fontSize: 13 }}>{order.userId?.email || "—"}</span>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>{order.courseId?.title || "Course removed"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 800, whiteSpace: "nowrap" }}>₹{order.amount}</td>
                      <td style={{ padding: "13px 16px", color: "#475467" }}>{order.couponCode || "—"}</td>
                      <td style={{ padding: "13px 16px" }}>
                        <span style={{ padding: "5px 10px", borderRadius: 99, background: status.background, color: status.color, fontSize: 12, fontWeight: 700 }}>
                          {status.label}
                        </span>
                      </td>
                      <td style={{ padding: "13px 16px", color: "#667085", whiteSpace: "nowrap" }}>
                        {new Date(order.createdAt).toLocaleDateString("en-IN")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {total > 10 && (
          <div style={{ padding: "0 18px 16px" }}>
            <AdminPagination
              page={page}
              pages={pages}
              total={total}
              itemLabel="orders"
              limit={limit}
              loading={loading}
              onChange={(nextPage) => void load(nextPage)}
            />
          </div>
        )}
      </section>
    </main>
  );
}
