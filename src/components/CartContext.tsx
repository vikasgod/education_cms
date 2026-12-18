"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartCourse = {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  price: number;
};

type CartContextValue = {
  items: CartCourse[];
  ready: boolean;
  add: (course: CartCourse) => void;
  remove: (id: string) => void;
  clear: (ids?: string[]) => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "learnhub_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartCourse[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch (error) {
      console.error("Could not load the saved cart", error);
    } finally {
      setReady(true);
    }
  }, []);

  const save = useCallback((next: CartCourse[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (error) {
      console.error("Could not save the cart", error);
    }
  }, []);

  const add = useCallback((course: CartCourse) => {
    if (items.some((item) => item.id === course.id)) return;
    save([...items, course]);
  }, [items, save]);

  const remove = useCallback((id: string) => {
    save(items.filter((item) => item.id !== id));
  }, [items, save]);

  const clear = useCallback((ids?: string[]) => {
    if (!ids) {
      save([]);
      return;
    }
    save(items.filter((item) => !ids.includes(item.id)));
  }, [items, save]);

  const value = useMemo(() => ({ items, ready, add, remove, clear }), [items, ready, add, remove, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
