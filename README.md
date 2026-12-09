# حلول الولاء وتجربة العملاء — Loyalty Platform

A static, Arabic-first (RTL) marketing site for a digital loyalty platform. The site
explains the product, demonstrates a loyalty card and a business dashboard, includes an
impact simulator, and ends with a consultation questionnaire that prepares a WhatsApp
message for the visitor to send manually.

No framework, no build step, no backend.

## Project structure

```
loyalty-system/
├── index.html                  # Single entry point
├── css/
│   ├── main.css                # Entry stylesheet (imports the files below)
│   ├── variables.css           # Design tokens
│   ├── reset.css               # Base reset
│   ├── typography.css          # Type scale and text utilities
│   ├── layout.css              # Page shell, sections, structural grids
│   ├── components.css          # Navigation, cards, dashboard, forms, voucher
│   ├── pricing.css             # Pricing groups, plan cards and comparison strip
│   ├── animations.css          # Keyframes, reveal states, reduced motion
│   └── responsive.css          # Media queries (loaded last)
├── js/
│   ├── main.js                 # Entry point, initialises modules
│   ├── data/
│   │   └── content.js          # Brand, rewards, industries, demo dashboard data
│   └── modules/
│       ├── navigation.js       # Sticky header, mobile menu, active links
│       ├── animations.js       # Scroll reveal, hero parallax
│       ├── interactive-demo.js # Loyalty card demo and voucher
│       ├── dashboard.js        # Dashboard demo (KPIs, chart, tabs)
│       ├── industries.js       # Industry tabs and images
│       ├── pricing.js          # Starter feature-list disclosure
│       ├── calculator.js       # Business impact simulator
│       ├── consultation-form.js# Questionnaire, validation, recommendation
│       ├── whatsapp.js         # WhatsApp click-to-chat integration
│       └── utilities.js        # Shared DOM/formatting helpers
├── backups/
│   └── loyalty_platform_whatsapp_fixed.original.html  # Pre-refactor single file
└── .gitignore
```

`backups/` is a reference copy of the original single-file implementation. It is not
linked from the site and is not part of the running website.

Images are loaded from Unsplash and the fonts/Lucide icons from Google Fonts and unpkg,
so there is no local `assets/` directory. Add one only when local media is introduced.

## Run locally

Any static file server works:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

Open the site through the server rather than double-clicking `index.html`: the JavaScript
is split into ES modules, and browsers block module imports from `file://` URLs.

## Deploy to Cloudflare Pages

| Setting | Value |
| --- | --- |
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `/` |
| Root directory | `/` |

`index.html` is at the repository root and all asset paths are relative, so no build
step or Worker is required.

## Editing content

- **Brand name** — `js/data/content.js` (`BRAND`). It is applied to every `[data-brand]` element.
- **Rewards** — `REWARDS` in `js/data/content.js`.
- **Industries** — `INDUSTRIES` in `js/data/content.js`.
- **Pricing and plans** — the `#pricing` section in `index.html`; styles live in `css/pricing.css`. Prices are written in Arabic-Indic numerals.
- **Dashboard demo data** — `DASHBOARD_*` exports in `js/data/content.js` and `js/modules/dashboard.js`.
- **WhatsApp destination** — `WHATSAPP_CONFIG.phoneNumber` in `js/modules/whatsapp.js`.
- **Consultation inbox** — `CONTACT_EMAIL` in `js/data/content.js` (placeholder, unused by the form).

## WhatsApp consultation flow

After the fifth step, the recommendation is generated in the browser. The "send via
WhatsApp" button builds this URL and opens it in the current tab:

```js
`https://wa.me/201288804625?text=${encodeURIComponent(message)}`
```

- The complete Arabic message includes every answered field, selected chips, the
  generated recommendation and optional notes.
- Empty optional fields (email, notes) are omitted.
- Line breaks and selected options are preserved.
- Nothing is sent automatically: the visitor reviews and presses send inside WhatsApp.
- There is no backend and no WhatsApp Business API.

## Browser support

Modern evergreen browsers. The site uses ES modules, `IntersectionObserver`, CSS custom
properties and `prefers-reduced-motion`.
