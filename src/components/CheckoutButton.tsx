"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/components/CartContext";

type CheckoutOrder = {
  orderId: string;
  key: string;
  amount: number;
  currency: string;
};

type PaymentResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: PaymentResponse) => void | Promise<void>;
  modal: { ondismiss: () => void };
};

type RazorpayInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: { error?: { description?: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

function loadRazorpay(): Promise<boolean> {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutButton({
  courseIds,
  disabled = false,
}: {
  courseIds: string[];
  disabled?: boolean;
}) {
  const router = useRouter();
  const { clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const loaded = await loadRazorpay();
      if (!loaded || !window.Razorpay) throw new Error("Razorpay checkout could not be loaded. Please try again.");

      const response = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseIds }),
      });
      const orderData = (await response.json()) as CheckoutOrder & { error?: string };
      if (!response.ok) throw new Error(orderData.error || "Could not start checkout.");

      const options: RazorpayOptions = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LearnHub",
        description: "Course purchase",
        order_id: orderData.orderId,
        handler: async (payment) => {
          try {
            const verification = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payment),
            });
            const result = (await verification.json()) as { error?: string };
            if (!verification.ok) throw new Error(result.error || "Payment verification failed.");
            clear(courseIds);
            router.push("/dashboard");
            router.refresh();
          } catch (verificationError) {
            setError(verificationError instanceof Error ? verificationError.message : "Payment verification failed.");
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", (payment) => {
        setError(payment.error?.description || "Payment failed. Please try again.");
        setBusy(false);
      });
      razorpay.open();
    } catch (checkoutError) {
      setError(checkoutError instanceof Error ? checkoutError.message : "Could not start checkout.");
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" className="btn" onClick={checkout} disabled={disabled || busy || courseIds.length === 0}>
        {busy ? "Opening secure checkout..." : "Proceed to payment"}
      </button>
      {error && <p role="alert" style={{ color: "#b42318", marginTop: 10 }}>{error}</p>}
    </div>
  );
}
