/* Local Business Automation — pure generators (browser + Node, no dependencies). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.LocalBoost = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const THEMES = {
    restaurant: { label: "Restaurant", bg: "#f7f1e5", ink: "#2b2118", accent: "#b4552d", soft: "#ead9c2", font: "Georgia, 'Times New Roman', serif", tagline: "Seasonal cooking, honest prices." },
    cafe: { label: "Café / Bakery", bg: "#fbf6ee", ink: "#33241a", accent: "#8a5a33", soft: "#f0e2cf", font: "'Trebuchet MS', Verdana, sans-serif", tagline: "Fresh every morning, warm all day." },
    salon: { label: "Salon / Beauty", bg: "#faf3f4", ink: "#33222a", accent: "#b04a6e", soft: "#f3dde4", font: "'Palatino Linotype', Palatino, Georgia, serif", tagline: "Look good, feel like yourself." },
    gym: { label: "Gym / Fitness", bg: "#101418", ink: "#f2f5f7", accent: "#c8f04a", soft: "#1d242c", font: "Arial, Helvetica, sans-serif", tagline: "Train hard. Recover well. Repeat." },
    shop: { label: "Local Shop", bg: "#f4f7f2", ink: "#20301f", accent: "#3e7d46", soft: "#dde8d8", font: "Verdana, Geneva, sans-serif", tagline: "Chosen locally, made to last." },
    services: { label: "Services / Trades", bg: "#f2f5f9", ink: "#1c2a3a", accent: "#2563eb", soft: "#dbe7f7", font: "'Segoe UI', Arial, sans-serif", tagline: "Reliable work, clear quotes, no surprises." },
  };

  const SAMPLES = [
    { name: "Osteria del Ponte", type: "restaurant", city: "Riverton", hours: "Tue–Sun · 12:00–15:00, 19:00–23:00", phone: "+00 000 000 000", email: "hello@example.com", services: "Handmade pasta — 14\nGrilled vegetables — 11\nHouse tiramisu — 7", notes: "Family-run since 1998. Terrace open in summer.", hasWebsite: false, hasMenu: true, hasBooking: false, hasPhotos: true },
    { name: "Bloom Hair Studio", type: "salon", city: "Northgate", hours: "Mon–Sat · 9:00–19:00", phone: "+00 000 000 000", email: "book@example.com", services: "Cut & finish — 35\nColour — from 55\nTreatment — 25", notes: "Walk-ins welcome on weekdays.", hasWebsite: true, hasMenu: false, hasBooking: false, hasPhotos: true },
    { name: "Iron Yard Gym", type: "gym", city: "Eastfield", hours: "Every day · 6:00–23:00", phone: "+00 000 000 000", email: "train@example.com", services: "Monthly membership — 39\nPersonal training — 30 / session\nDay pass — 10", notes: "Free first session for new members.", hasWebsite: false, hasMenu: false, hasBooking: true, hasPhotos: false },
  ];

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function slugify(value) {
    return String(value || "business").toLowerCase().normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "business";
  }

  function parseServices(text) {
    return String(text || "").split(/\n+/).map((line) => line.trim()).filter(Boolean).map((line) => {
      const parts = line.split(/\s+[—–-]\s+/);
      return parts.length > 1
        ? { name: parts.slice(0, -1).join(" — "), price: parts[parts.length - 1] }
        : { name: line, price: "" };
    });
  }

  function audit(business) {
    const checks = [
      { key: "hasWebsite", label: "Has a website", weight: 30 },
      { key: "hasMenu", label: "Menu / price list online", weight: 25 },
      { key: "hasBooking", label: "Online booking or contact form", weight: 25 },
      { key: "hasPhotos", label: "Real photos published", weight: 20 },
    ];
    const items = checks.map((c) => ({ ...c, ok: Boolean(business && business[c.key]) }));
    const score = items.reduce((sum, i) => sum + (i.ok ? i.weight : 0), 0);
    const missing = items.filter((i) => !i.ok).map((i) => i.label.toLowerCase());
    return { score, items, missing, grade: score >= 80 ? "Strong" : score >= 50 ? "Decent" : score >= 25 ? "Weak" : "Invisible online" };
  }

  function generateWebsite(business) {
    const b = business || {};
    const theme = THEMES[b.type] || THEMES.services;
    const name = esc(b.name || "Your Business");
    const services = parseServices(b.services);
    const rows = services.length
      ? services.map((s) => `        <li><span>${esc(s.name)}</span>${s.price ? `<strong>${esc(s.price)}</strong>` : ""}</li>`).join("\n")
      : "        <li><span>Ask us about our services</span></li>";
    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${name}${b.city ? " — " + esc(b.city) : ""}</title>
<meta name="description" content="${name}: ${esc(theme.tagline)}">
<style>
  *{box-sizing:border-box} body{margin:0;background:${theme.bg};color:${theme.ink};font-family:${theme.font};line-height:1.55}
  header{padding:64px 24px 40px;text-align:center}
  .kicker{text-transform:uppercase;letter-spacing:.22em;font-size:12px;color:${theme.accent};font-weight:700}
  h1{font-size:clamp(36px,7vw,64px);margin:10px 0 6px;line-height:1.05}
  .tagline{font-size:19px;opacity:.82;margin:0}
  main{max-width:820px;margin:0 auto;padding:0 24px 56px}
  section{background:${theme.soft};border-radius:18px;padding:26px 28px;margin:18px 0}
  h2{margin:0 0 14px;font-size:24px} ul{list-style:none;margin:0;padding:0}
  li{display:flex;justify-content:space-between;gap:18px;padding:10px 0;border-bottom:1px solid rgba(127,127,127,.25)}
  li:last-child{border-bottom:0} strong{color:${theme.accent};white-space:nowrap}
  .cta{display:inline-block;background:${theme.accent};color:#fff;text-decoration:none;font-weight:700;
       padding:14px 26px;border-radius:999px;margin-top:8px}
  footer{text-align:center;padding:28px 24px 44px;opacity:.75;font-size:14px}
</style>
</head>
<body>
<header>
  <p class="kicker">${esc(theme.label)}${b.city ? " · " + esc(b.city) : ""}</p>
  <h1>${name}</h1>
  <p class="tagline">${esc(b.notes || theme.tagline)}</p>
  ${b.email ? `<a class="cta" href="mailto:${esc(b.email)}">Contact us</a>` : ""}
</header>
<main>
  <section>
    <h2>${b.type === "restaurant" || b.type === "cafe" ? "Menu" : "Services & prices"}</h2>
    <ul>
${rows}
    </ul>
  </section>
  <section>
    <h2>Visit us</h2>
    ${b.hours ? `<p><strong>Hours:</strong> ${esc(b.hours)}</p>` : ""}
    ${b.city ? `<p><strong>Where:</strong> ${esc(b.city)}</p>` : ""}
    ${b.phone ? `<p><strong>Phone:</strong> ${esc(b.phone)}</p>` : ""}
    ${b.email ? `<p><strong>Email:</strong> <a href="mailto:${esc(b.email)}">${esc(b.email)}</a></p>` : ""}
  </section>
</main>
<footer>${name} — preview generated with Local Business Automation.</footer>
</body>
</html>
`;
  }

  function generateEmail(business, lang) {
    const b = business || {};
    const name = b.name || "your business";
    const report = audit(b);
    const missingEn = report.missing.length ? report.missing.join(", ") : "nothing major";
    const missingIt = report.missing.length
      ? report.missing.map((m) => ({
          "has a website": "un sito web",
          "menu / price list online": "menu/listino online",
          "online booking or contact form": "prenotazione o modulo contatti online",
          "real photos published": "foto reali pubblicate",
        }[m] || m)).join(", ")
      : "nulla di importante";
    if (lang === "it") {
      return {
        subject: `Anteprima gratuita di un sito per ${name}`,
        body: `Buongiorno,

ho preparato una piccola anteprima gratuita di come potrebbe presentarsi online ${name}${b.city ? " a " + b.city : ""}: pagina pulita, servizi con prezzi, orari e contatti in un unico posto.

Guardando la vostra presenza online manca soprattutto: ${missingIt}. È esattamente il tipo di cosa che fa perdere clienti che vi cercano dal telefono.

Se vi piace, posso trasformare l'anteprima in un sito vero, con i vostri testi e le vostre foto. Tutto via email, senza impegno: se non vi interessa, ignorate pure questo messaggio e non vi ricontatto.

Grazie per il tempo,
[Il tuo nome / studio]`,
      };
    }
    return {
      subject: `A free website preview for ${name}`,
      body: `Hello,

I put together a small free preview of how ${name}${b.city ? " in " + b.city : ""} could look online: a clean page with services and prices, opening hours and contacts in one place.

Looking at your current online presence, the main gaps are: ${missingEn}. That is exactly what loses customers who find you from their phone.

If you like it, I can turn the preview into a real website with your own text and photos. Everything by email, no obligation: if it is not for you, just ignore this message and I will not follow up.

Thanks for your time,
[Your name / studio]`,
    };
  }

  return { THEMES, SAMPLES, esc, slugify, parseServices, audit, generateWebsite, generateEmail };
});
