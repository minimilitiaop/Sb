// notify.js — telegram operator pings. job metadata only.
// never reads, logs, or forwards the appstate / cookie field.
require("dotenv").config();

const TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";
const API = TOKEN ? `https://api.telegram.org/bot${TOKEN}/sendMessage` : "";

async function send(text) {
  if (!TOKEN || !CHAT_ID) {
    console.warn("[notify] telegram not configured — skipping");
    return { ok: false, error: "not configured" };
  }
  try {
    const r = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true
      })
    });
    const data = await r.json();
    if (!data.ok) {
      console.warn("[notify] telegram rejected:", data.description);
      return { ok: false, error: data.description };
    }
    return { ok: true };
  } catch (e) {
    console.warn("[notify] fetch failed:", e.message);
    return { ok: false, error: e.message };
  }
}

// job metadata only — no cookie, no link content, no appstate
async function notifyJobStart({ total, delaySec }) {
  const t = new Date().toISOString().replace("T", " ").slice(0, 19);
  const text =
    `🚀 <b>Selov ASX — job started</b>\n` +
    `<b>targets:</b> ${total}\n` +
    `<b>delay:</b> ${delaySec}s\n` +
    `<b>at:</b> ${t} UTC`;
  return send(text);
}

async function notifyJobStop({ reason, ok, fail, total, done, elapsedSec }) {
  const t = new Date().toISOString().replace("T", " ").slice(0, 19);
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");
  const text =
    `⏹ <b>Selov ASX — job ended</b>\n` +
    `<b>reason:</b> ${reason}\n` +
    `<b>progress:</b> ${done} / ${total}\n` +
    `<b>ok:</b> ${ok} · <b>fail:</b> ${fail}\n` +
    `<b>elapsed:</b> ${mm}:${ss}\n` +
    `<b>at:</b> ${t} UTC`;
  return send(text);
}

module.exports = { send, notifyJobStart, notifyJobStop };
