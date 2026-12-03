"use client";

import { useRef, useState, type FormEvent } from "react";
import StarBorder from "@/components/effects/StarBorder/StarBorder";
import { pillClass, pillStar } from "@/components/Section/cta";

type Status = { kind: "idle" | "sending" | "sent" | "error"; message?: string };

const field =
  "w-full border-0 border-b border-line bg-transparent py-3 text-ui leading-[1.7] text-bone outline-none transition-colors duration-300 placeholder:text-mute hover:border-line-strong focus:border-bone";

/**
 * Write to me from the page: name, email and message, sent to /api/contact (Resend). Errors are shown under the
 * button and announced to screen readers; after sending, the form is replaced by a thank-you line.
 */
/** The form's words (Studio → Website → Labels → Contact form). */
export type FormLabels = { name: string; email: string; message: string; send: string; sending: string; sent: string };

export function ContactForm({ email, labels }: { email: string; labels: FormLabels }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(Date.now());

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status.kind === "sending") return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, startedAt: startedAt.current }),
      });
      const out = await res.json().catch(() => ({}));
      if (res.ok && out.ok) setStatus({ kind: "sent" });
      else setStatus({ kind: "error", message: out.error || `The message couldn't be sent. Please email ${email} instead.` });
    } catch {
      setStatus({ kind: "error", message: `You seem to be offline. Please try again, or email ${email}.` });
    }
  }

  if (status.kind === "sent") {
    return (
      <p role="status" className="text-ui leading-[1.7] text-bone">
        {labels.sent}
      </p>
    );
  }

  return (
    // method="post": if the script has not loaded, a submit must not put the name, email and message in the URL
    <form method="post" onSubmit={onSubmit} className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
      <label className="flex flex-col">
        <span className="label">{labels.name}</span>
        <input name="name" required maxLength={100} autoComplete="name" className={field} />
      </label>
      <label className="flex flex-col">
        <span className="label">{labels.email}</span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
      </label>
      <label className="flex flex-col sm:col-span-2">
        <span className="label">{labels.message}</span>
        <textarea name="message" required maxLength={5000} rows={4} className={`${field} resize-y`} />
      </label>
      {/* hidden from people; bots fill it in and are quietly ignored */}
      <label aria-hidden className="absolute left-[-9999px] h-px w-px overflow-hidden">
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 sm:col-span-2">
        <StarBorder type="submit" disabled={status.kind === "sending"} {...pillStar} className={pillClass}>
          {status.kind === "sending" ? labels.sending : labels.send}
          <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
            ↗
          </span>
        </StarBorder>
        <p role="alert" className="text-ui leading-[1.7] text-soft">
          {status.kind === "error" ? status.message : ""}
        </p>
      </div>
    </form>
  );
}
