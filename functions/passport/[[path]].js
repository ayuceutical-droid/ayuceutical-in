// WAC-11 Pharma Tech — personal Pavilion Passport links
// Each delegate gets https://ayuceutical.in/passport/<8-char code>
//
// Delegate pages are stored ENCRYPTED in /passport-data/ because this repository
// is public. The 8-char code in the link is the only key: PBKDF2(code) gives
// both the file name and the AES-GCM key, so nobody can list or read a
// passport without that delegate's own link.

const TOKEN = /^[A-HJ-NP-Z2-9]{8}$/;
const SALT = "ayuceutical-wac11-passport-v1";
const PRIVATE = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};
const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function onRequest({ request, params, env }) {
  const parts = Array.isArray(params.path) ? params.path.filter(Boolean) : [];
  const tok = parts.length === 1 ? String(parts[0]).toUpperCase() : "";
  if (TOKEN.test(tok)) {
    try {
      const enc = new TextEncoder();
      const base = await crypto.subtle.importKey("raw", enc.encode(tok), "PBKDF2", false, ["deriveBits"]);
      const bits = new Uint8Array(await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(SALT), iterations: 100000 }, base, 512));
      const fid = [...bits.slice(32)].map((b) => b.toString(16).padStart(2, "0")).join("");
      const res = await env.ASSETS.fetch(new URL(`/passport-data/${fid}.json`, request.url));
      if (res.ok) {
        const { iv, ct } = await res.json();
        const key = await crypto.subtle.importKey("raw", bits.slice(0, 32), "AES-GCM", false, ["decrypt"]);
        const html = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(iv) }, key, b64(ct));
        return new Response(html, { headers: { ...PRIVATE, "Content-Type": "text/html; charset=utf-8" } });
      }
    } catch (_) { /* fall through */ }
  }
  return new Response(NOT_FOUND, { status: 404, headers: { ...PRIVATE, "Content-Type": "text/html; charset=utf-8" } });
}

const NOT_FOUND = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Pavilion Passport</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0805;color:#F5E6B0;font-family:sans-serif;text-align:center;padding:24px}.c{max-width:420px;border:1px solid #D4A940;border-radius:14px;padding:34px 24px}a{display:inline-block;margin-top:14px;background:#D4A940;color:#0A0805;text-decoration:none;padding:12px 22px;border-radius:8px}</style></head>
<body><div class="c"><h2>Passport not found</h2><p>Please check the link you received on WhatsApp.</p><a href="https://wa.me/918437162633">Need help? WhatsApp us</a></div></body></html>`;
