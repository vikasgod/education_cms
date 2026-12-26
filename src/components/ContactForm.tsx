"use client";

import { useState, type FormEvent } from "react";
import { apiRequest } from "@/lib/api-client";

export default function ContactForm() {
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setNotice("");
    setError("");
    try {
      const { confirmationSent } = await apiRequest<{ confirmationSent: boolean }>("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(fields)),
      }, "Could not submit your message. Please try again.");
      form.reset();
      setNotice(confirmationSent
        ? "Message submitted. A confirmation email has been sent."
        : "Message submitted. The confirmation email could not be sent.");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not submit your message.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <fieldset disabled={sending} className="min-w-0 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label>Name<input name="name" autoComplete="name" maxLength={100} required /></label>
          <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
        </div>
        <label>Message<textarea name="message" rows={4} maxLength={3000} required /></label>
        <button type="submit" className="btn">{sending ? "Sending…" : "Submit"}</button>
      </fieldset>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
