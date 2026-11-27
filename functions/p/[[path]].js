// WAC-11 Pharma Tech — Pavilion Passport QR links
// Every passport QR opens https://ayuceutical.in/p/<7-digit number>-<4-char code>
//
// - If that participant's PDF has been published, it opens.
// - Otherwise a holding page says the passport will be available after the session.
//
// Participant PDFs are NOT stored in this (public) repository. They live in a
// separate Cloudflare Pages project; set its address in this project's
// environment variable PASSPORT_ORIGIN (e.g. https://<project>.pages.dev).
// Each PDF must be named exactly <number>-<code>.pdf at the root of that project.

const ID = /^[0-9]{7}-[A-HJ-NP-Z2-9]{4}$/;

const PRIVATE = {
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
};

export async function onRequest({ params, env }) {
  const parts = Array.isArray(params.path) ? params.path.filter(Boolean) : [];
  const id = parts.length === 1 ? String(parts[0]).toUpperCase() : "";

  if (ID.test(id) && env.PASSPORT_ORIGIN) {
    try {
      const origin = String(env.PASSPORT_ORIGIN).replace(/\/+$/, "");
      const res = await fetch(`${origin}/${id}.pdf`, { cf: { cacheTtl: 0 } });
      const type = res.headers.get("content-type") || "";
      if (res.ok && type.includes("pdf")) {
        return new Response(res.body, {
          headers: {
            ...PRIVATE,
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename="WAC11-Pharma-Tech-Passport-${id.slice(0, 7)}.pdf"`,
          },
        });
      }
    } catch (_) {
      // fall through to the holding page
    }
  }

  return new Response(WAITING, {
    status: 200,
    headers: { ...PRIVATE, "Content-Type": "text/html; charset=utf-8" },
  });
}

const WAITING = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Pavilion Passport · Experience Zone: Pharma Tech · WAC-11</title>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Josefin+Sans:wght@300;400&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0805;color:#F5E6B0;font-family:'Josefin Sans',sans-serif;text-align:center;padding:24px}
  .card{max-width:420px;width:100%;border:1px solid #D4A940;border-radius:14px;padding:38px 26px}
  .k{letter-spacing:.2em;font-size:11px;color:#D4A940;text-transform:uppercase;line-height:1.6}
  h1{font-family:'Cormorant Garamond',serif;font-weight:600;font-size:36px;margin:14px 0 4px}
  .rule{width:70px;height:1px;background:#D4A940;margin:18px auto}
  p{font-weight:300;line-height:1.6;margin:0 0 12px}
  a.wa{display:inline-block;margin-top:12px;background:#D4A940;color:#0A0805;text-decoration:none;padding:12px 22px;border-radius:8px;letter-spacing:.05em}
  .f{margin-top:26px;font-size:11px;opacity:.7}
</style>
</head>
<body>
  <div class="card">
    <div class="k">Experience Zone: Pharma Tech<br>11th World Ayurveda Congress · Bhubaneswar</div>
    <h1>Pavilion Passport</h1>
    <div class="rule"></div>
    <p>Your passport will be available after your session.</p>
    <p>Please scan this QR code again once your session is over.</p>
    <a class="wa" href="https://wa.me/918437162633">Need help? WhatsApp us</a>
    <div class="f">Ayuceutical&reg; Wellness &amp; Academy Pvt. Ltd.</div>
  </div>
</body>
</html>`;
