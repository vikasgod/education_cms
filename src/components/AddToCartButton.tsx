"use client";

import { useCart, type CartCourse } from "@/components/CartContext";

export default function AddToCartButton({ course }: { course: CartCourse }) {
  const { items, add } = useCart();
  const inCart = items.some((item) => item.id === course.id);

  return (
    <button
      type="button"
      className="btn secondary"
      onClick={() => add(course)}
      disabled={inCart}
      aria-live="polite"
    >
      {inCart ? "Added to cart" : "Add to cart"}
    </button>
  );
}
