import { getSession } from "@/lib/auth";
import CartView from "@/app/cart/CartView";

export default async function CartPage() {
  const session = await getSession();
  return <CartView isAuthenticated={Boolean(session && session.role === "student")} />;
}
