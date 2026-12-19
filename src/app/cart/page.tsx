import { getSession } from "@/lib/auth";
import CartView from "@/app/cart/CartView";
import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Shopping Cart",
  description: "Review your selected LearnHub courses.",
  path: "/cart",
  noIndex: true,
});

export default async function CartPage() {
  const session = await getSession();
  return <CartView isAuthenticated={Boolean(session && session.role === "student")} />;
}
