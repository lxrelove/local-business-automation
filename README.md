# 🏪 Local Business Automation

Generate a **website preview**, an **online-presence audit** and an **outreach email draft** for a local business — in about a minute, entirely in the browser.

Built for freelancers and small studios who approach local shops, restaurants, salons and gyms: instead of describing what a website *could* look like, you show a real preview with their name, services, prices and hours, plus an honest list of what is missing from their current online presence.

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-f7df1e) ![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen) ![Tests](https://img.shields.io/badge/tests-node%3Atest-blue) ![License](https://img.shields.io/badge/license-MIT-lightgrey)

![Local Business Automation demo](docs/demo-screenshot.svg)

## ✨ What it does

- **Business profile form** — name, type, city, hours, contacts, services/menu with prices, short note.
- **Six visual themes** — restaurant, café/bakery, salon, gym, local shop, services/trades. Each type gets its own palette, typography and tagline, so previews don't all look identical.
- **Live website preview** — a complete standalone HTML page generated as you type, shown in a sandboxed iframe. Download it as a single `.html` file or open it full-screen.
- **Online-presence audit (0–100)** — weighted checklist: website (30), menu/price list online (25), booking/contact form (25), real photos (20), with a grade from *Invisible online* to *Strong*.
- **Outreach email draft** — English or Italian, automatically mentioning the exact gaps found by the audit. Copy it or download it as `.txt`. **Nothing is ever sent automatically** — it is a draft you review and send yourself.
- **Lead manager** — save business profiles in `localStorage`, reload or delete them, export/import the whole list as JSON.
- **Fictional samples included** — three ready-made profiles to see the output instantly. All demo data is invented.

## 🚀 Live demo

Open `index.html` in any modern browser, or serve the folder:

```bash
git clone https://github.com/lxrelove/local-business-automation.git
cd local-business-automation
npx serve .        # or: python3 -m http.server 8000
```

Then visit the printed local URL. No build step, no dependencies, no account.

## 🧪 Run the tests

The generators are pure functions shared between browser and Node:

```bash
npm test           # node --test, no packages to install
```

Covered: service/price parsing, audit scoring and grades, HTML escaping of user input, English/Italian email generation, slug generation.

## 🗂 Project structure

```
local-business-automation/
├── index.html          # App shell: form, audit, preview, email draft
├── styles.css          # App styling (dark UI)
├── app.js              # Browser wiring: form state, leads, downloads
├── src/
│   └── generator.js    # Pure generators: themes, audit, website, email
├── test/
│   └── generator.test.js
├── package.json
└── README.md
```

## 🔧 How it works

1. `src/generator.js` is a dependency-free UMD module: it attaches `window.LocalBoost` in the browser and `module.exports` in Node, so the exact code that renders previews is the code under test.
2. `generateWebsite(business)` returns a complete standalone HTML document with inline CSS themed by business type. Every user value is HTML-escaped before interpolation.
3. `audit(business)` scores four weighted presence checks and returns the missing items.
4. `generateEmail(business, "en" | "it")` turns those missing items into a polite, no-obligation outreach draft.
5. `app.js` re-renders audit, preview and email on every keystroke and persists saved leads in `localStorage` only — no server, no tracking.

## 📝 Example

Input:

```
Name: Osteria del Ponte · Type: Restaurant · City: Riverton
Services: Handmade pasta — 14 / House tiramisu — 7
Presence: no website, menu online, no booking, photos published
```

Output: audit **45/100 (Weak)**, a warm serif-themed one-page site with menu and contacts, and an email draft that names the two real gaps — *has a website* and *online booking or contact form* — instead of generic sales talk.

## ⚠️ Honest limits

- The preview is a **one-page starting point**, not a finished production website: no CMS, no real booking engine, no analytics.
- The audit is a **manual checklist**, not a crawler — you tick what the business already has.
- Email drafts are **templates**: personalise them before sending, respect local anti-spam rules, and only contact businesses where outreach is appropriate.
- Leads live in one browser's `localStorage`; use JSON export for backup or moving machines.

## 🛣 Roadmap

- [ ] PDF export of the preview for email attachments
- [ ] More themes (hotel, clinic, workshop) and custom accent colour
- [ ] Follow-up reminder dates per lead
- [ ] Optional map embed in the generated website

## 📄 License

MIT — see [LICENSE](LICENSE).
