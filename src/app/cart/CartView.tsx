"use client";

import Link from "next/link";
import CheckoutButton from "@/components/CheckoutButton";
import { useCart } from "@/components/CartContext";

export default function CartView({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { items, ready, remove } = useCart();
  const total = items.reduce((sum, item) => sum + (Number.isFinite(item.price) ? item.price : 0), 0);

  if (!ready) return <p>Loading your cart...</p>;

  return (
    <main className="container" style={{ padding: "55px 0" }}>
      <h1 style={{ fontSize: 38 }}>Your cart</h1>
      {!items.length ? (
        <div className="card" style={{ marginTop: 24 }}>
          <p>Your cart is empty.</p>
          <Link className="btn" href="/courses">Browse courses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" style={{ marginTop: 24 }}>
          <section className="md:col-span-2" aria-label="Cart items">
            {items.map((item) => (
              <article className="card" key={item.id} style={{ display: "flex", gap: 16, alignItems: "center", marginBottom: 14 }}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" style={{ width: 110, height: 78, objectFit: "cover", borderRadius: 9 }} />
                ) : null}
                <div style={{ flex: 1 }}>
                  <Link href={`/courses/${item.slug}`} style={{ fontWeight: 800 }}>{item.title}</Link>
                  <p style={{ margin: "8px 0" }}>₹{item.price}</p>
                  <button type="button" className="btn secondary" onClick={() => remove(item.id)}>Remove</button>
                </div>
              </article>
            ))}
          </section>
          <aside className="card">
            <h2 style={{ fontSize: 22 }}>Order summary</h2>
            <p>{items.length} course{items.length === 1 ? "" : "s"}</p>
            <p style={{ fontSize: 24, fontWeight: 800 }}>Total: ₹{total}</p>
            {isAuthenticated ? (
              <CheckoutButton courseIds={items.map((item) => item.id)} />
            ) : (
              <Link className="btn" href="/login">Login to checkout</Link>
            )}
            <p style={{ color: "#667085", fontSize: 13, marginTop: 12 }}>Secure payment powered by Razorpay.</p>
          </aside>
        </div>
      )}
    </main>
  );
}
