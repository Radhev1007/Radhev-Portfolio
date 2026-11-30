import { Resend } from "resend";
import { site } from "@/lib/content";

/**
 * The contact form's endpoint: checks the message, then emails it to me through Resend.
 *
 * Environment (Vercel → project → Settings → Environment Variables):
 *   RESEND_API_KEY      required; from resend.com → API Keys
 *   CONTACT_TO_EMAIL    where messages go; defaults to the site's email
 *   CONTACT_FROM_EMAIL  the sender; defaults to Resend's test sender, which can only deliver to the email the
 *                       Resend account was made with. Verify radhev.in in Resend to send from, e.g.
 *                       "Portfolio <hello@radhev.in>".
 *
 * Spam guard: a hidden field that people never fill, a minimum time on the page, length limits, and a small
 * per-address limit (kept in memory, so it is per server instance, which is enough for a portfolio).
 */

const LIMITS = { name: 100, email: 200, message: 5000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function limited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  return hits.length > MAX_PER_WINDOW;
}

const fail = (error: string, status = 400) => Response.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("Something went wrong. Please try again.");
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const message = String(body.message ?? "").trim();
  const trap = String(body.company ?? "");
  const startedAt = Number(body.startedAt ?? 0);

  // a bot filled the hidden field, or sent the form faster than a person can type: pretend it worked
  if (trap || (startedAt && Date.now() - startedAt < 2500)) return Response.json({ ok: true });

  if (!name || !email || !message) return fail("Please fill in your name, email and message.");
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message)
    return fail("That message is too long. Please shorten it and try again.");
  if (!EMAIL.test(email)) return fail("Please enter a valid email address.");

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return fail("Too many messages in a short time. Please try again later.", 429);

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("[contact] RESEND_API_KEY is not set");
    return fail(`The form isn't set up yet. Please email ${site.email} instead.`, 503);
  }

  const resend = new Resend(key);
  const { error } = await resend.emails.send({
    from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
    to: [process.env.CONTACT_TO_EMAIL || site.email],
    replyTo: email,
    subject: `Portfolio message from ${name}`,
    text: `${message}\n\n— ${name} <${email}>`,
    html: `<p style="white-space:pre-wrap;font:15px/1.6 system-ui,sans-serif">${escape(message)}</p><p style="font:13px system-ui,sans-serif;color:#666">— ${escape(name)} &lt;${escape(email)}&gt;</p>`,
  });
  if (error) {
    console.error("[contact] Resend error", error);
    return fail(`The message couldn't be sent. Please email ${site.email} instead.`, 502);
  }
  return Response.json({ ok: true });
}
