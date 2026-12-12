// Isabella de' Medici: POST /api/enquiry (called from src/worker.js)
// Takes the reservation form (index.html) and emails it to the sales desk, with the visitor's email as Reply-To.
//
// Needs, on the isabella-web Worker:
//   SEND_EMAIL  "Send email" binding (declared in wrangler.jsonc)
//   LEAD_TO     who receives the enquiry. Set it in the dashboard (Settings > Variables and Secrets) to a
//               VERIFIED destination address from Email Routing (Destination Addresses), not the info@ alias.
//   LEAD_FROM   optional sender on the domain (default reservations@isabellabysujimoto.com)

import { EmailMessage } from "cloudflare:email";

const DEFAULT_TO = "info@isabellabysujimoto.com";
const DEFAULT_FROM = "reservations@isabellabysujimoto.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS = { name: 120, email: 200, phone: 40, interest: 200, units: 1500, note: 4000, quantity: 6, page: 200 };

export async function handleEnquiry(request, env) {
  if (request.method !== "POST") return reply(405, { ok: false, error: "Use POST." });
  let data;
  try {
    data = await readBody(request);
  } catch {
    return reply(400, { ok: false, error: "Could not read the form." });
  }

  // Spam trap: real visitors never fill the hidden "company" field. Pretend success so bots learn nothing.
  if (clean(data.company, 200)) return reply(200, { ok: true });

  const form = data["form-name"] === "reservation" ? "reservation" : "contact";
  const d = {};
  for (const [k, max] of Object.entries(LIMITS)) d[k] = clean(data[k], max);

  const problems = [];
  if (d.name.length < 2) problems.push("name");
  if (!EMAIL_RE.test(d.email)) problems.push("email");
  if (!/^\+?\d{7,15}$/.test(d.phone.replace(/[\s().-]/g, ""))) problems.push("phone");
  if (problems.length) return reply(422, { ok: false, error: "Please check: " + problems.join(", ") });

  if (!env.SEND_EMAIL) {
    console.error("enquiry: SEND_EMAIL binding is missing");
    return reply(500, { ok: false, error: "Email is not set up yet." });
  }

  // LEAD_TO must be a verified Email Routing destination; the info@ alias itself is refused by Cloudflare.
  const to = env.LEAD_TO || DEFAULT_TO;
  const from = env.LEAD_FROM || DEFAULT_FROM;
  const label = form === "reservation" ? "Reservation" : "Enquiry";
  const qty = Number(d.quantity) || 0;
  const subject = `New ${label.toLowerCase()} — ${d.interest || "general"}${qty > 1 ? " × " + qty : ""} — ${d.name}`;

  const lines = [
    `New ${label.toLowerCase()} from the Isabella de' Medici website`,
    "",
    `Name:              ${d.name}`,
    `Email:             ${d.email}`,
    `Phone / WhatsApp:  ${d.phone}`,
  ];
  if (d.interest) lines.push(`Unit of interest:  ${d.interest}`);
  if (qty) lines.push(`Number of units:   ${qty}`);
  if (d.units) lines.push(`Selected units:    ${d.units}`);
  if (d.note) lines.push("", "Message:", d.note);
  lines.push(
    "",
    "—",
    `Form: ${form}${d.page ? " · page: " + d.page : ""}`,
    `Received: ${new Date().toUTCString()}`,
    "Reply to this email to answer the visitor directly.",
  );

  const raw = buildMime({ from, to, replyTo: d.email, subject, text: lines.join("\r\n") });

  try {
    await env.SEND_EMAIL.send(new EmailMessage(from, to, raw));
  } catch (err) {
    console.error("enquiry: send failed —", err && err.message);
    return reply(502, { ok: false, error: "Could not send right now." });
  }
  return reply(200, { ok: true });
}

async function readBody(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) return await request.json();
  const fd = await request.formData();
  return Object.fromEntries(fd.entries());
}

// Trim, cap length, and drop control characters (so nothing can break out of an email header).
function clean(v, max) {
  return String(v ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, " ").trim().slice(0, max);
}
function oneLine(v) {
  return String(v).replace(/[\r\n]+/g, " ");
}

function b64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
function encodeHeader(v) {
  const s = oneLine(v);
  return /^[\x20-\x7E]*$/.test(s) ? s : `=?UTF-8?B?${b64(s)}?=`;
}

function buildMime({ from, to, replyTo, subject, text }) {
  const domain = from.split("@")[1];
  const headers = [
    `From: Isabella Website <${oneLine(from)}>`,
    `To: ${oneLine(to)}`,
    EMAIL_RE.test(replyTo) ? `Reply-To: ${oneLine(replyTo)}` : null,
    `Subject: ${encodeHeader(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
  ].filter(Boolean);
  const body = b64(text).replace(/.{1,76}/g, "$&\r\n");
  return headers.join("\r\n") + "\r\n\r\n" + body;
}

function reply(status, obj) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
