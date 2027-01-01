# CLAUDE.md — presstropic.com (the public website)

Read this first in any chat about the website. Owner: Sourav Kakkar (Presstropic Solutions).
Language on the site, in code and in comments: English only (chat can be Hinglish).

## What this is
A static site: plain HTML, CSS and JS, no build step. Pages: `index.html` (home), `erp/`,
`shopfloor/`, `crm/`, `contact/`, `404.html`, and the docs under `docs/`: `docs/` (hub), `docs/legal/` with
`privacy/`, `terms/` and `account-deletion/` (moved from `/privacy.html`, `/terms.html`,
`/delete-account.html` in Dec 2026; those three old files are now tiny forwarding pages, and nginx
sends a 301 before them). Pages under `docs/` and `404.html` use absolute links only.
ERP training guides live in `docs/erp/<slug>/` with their media in `assets/docs/<slug>/` (two MP4s,
`<slug>.en.mp4` and `<slug>.hi.mp4`, same picture with an English or Hinglish AI voice-over; one JPG
per step). Voices: Kokoro `am_fenrir` (English, male) and `hf_alpha` (Hinglish, female). They are recorded on the real ERP running a demo company (ACME PACKAGING) and
built by a script outside this repo; the captions (English + Hinglish) are inside each page, so no
.vtt files are needed. Re-record a guide when the screen it shows changes. Every page uses one stylesheet,
`assets/css/site.css`, and one script, `assets/js/site.js` (theme, menus, ERP module list, offline
example, FAQ, legal index, form); a guide page also has its own small video script inline. Header,
footer, form and WhatsApp button are the same HTML in every page: change them in all pages together.
Pictures are in `assets/home/`, `assets/erp/` and `assets/shopfloor/`, each in a light and a dark
version. Every one is a `<picture>`: AVIF in several widths (`NAME_THEME-WIDTH.avif`; phones get 900 px,
or 1200 px for the three opening pictures) and one `NAME_THEME.webp` for old browsers. Below-the-fold
pictures load only when near the screen, in the shown theme only. `press-m` is the home opening picture's
own version for phones. The phone-number library loads only once the visitor starts on the form or the
phone field is on screen. Keep it this way: a page should stay under about 250 KB on a phone before scrolling.

## Deploy
Served by nginx on the owner's DigitalOcean server, behind Cloudflare
(`deploy/nginx-landing-snippet.conf`: `/assets/` is noindex; `/deploy/` and `.md`, `.py`, `.sh`,
`.env`, `.conf`, `.yml` files and every dot-folder such as `.git/` return 404, so this file is never
public; `error_page 404 /404.html`). The server's nginx config
(`/etc/nginx/sites-enabled/presstropic-landing`, backup `/etc/nginx/presstropic-landing.bak-2026-12-16`)
holds only the `/submit` proxy, the Certbot SSL lines and
`include /var/www/presstropic-landing/deploy/nginx-landing-snippet.conf;` (since 16 Dec 2026), so a
snippet change needs only `git pull`, then `sudo nginx -t && sudo systemctl reload nginx`.
After a change is merged on GitHub: `git pull` in the site folder on the server, then purge the
Cloudflare cache. No other step. Cache headers and gzip live in the nginx snippet (Dec 2026): pages
are revalidated on every visit, `/assets/` is kept for a week, fonts for a year, so any change to
site.css / site.js must bump its `?v=`.

## How changes arrive
- One branch, `main`: every change is a pull request. Claude never pushes to `main` directly; it may
  merge its own pull request when the owner asks for that in the chat, after its checks pass.
- **This repo is PUBLIC.** Never commit secrets, keys, passwords, private business data or
  customer data. Contact details shown on the site are public by design.

## Standing rules
1. **The site follows the products.** Every product delivery (ERP web, ERP Android app, ShopFloor
   app, CRM) that changes what a customer can do also updates this site in the same chat, as its own
   pull request: feature lists, platform badges (Web / Android), FAQs, the JSON-LD on the page
   (`SoftwareApplication`, `FAQPage`: keep it in step with the visible text) and the sitemap
   `lastmod`.
2. **Privacy policy = what the apps really do.** It must match the apps' Google Play Data safety
   forms: what each app collects, its permissions, third parties (today: DigitalOcean, Cloudflare,
   Google Firebase Cloud Messaging for the ERP app's push, Brevo for account e-mails and enquiries). Check the app code before writing a claim.
   When it changes, update "Last updated" and keep the numbered sections, the table of contents and
   every "see section N" reference in step.
   **Legal version (automatic from Dec 2026):** Terms and Privacy each carry
   `<meta name="legal-version" content="YYYY-MM-DD">` and `Last updated: <time datetime="YYYY-MM-DD">`.
   When a legal page changes, update both on that page and the hidden `consent_version` in the five
   enquiry forms (home, erp/, crm/, shopfloor/, contact/) to the later of the two dates.
   `deploy/check_legal_versions.py` (also run by GitHub Actions on every PR) fails if any of them
   disagree. The inquiry service on the server reads the two meta tags from the site folder itself,
   so what goes into the enquiry e-mail and the database follows the live pages with no `.env` change.
3. **Hidden placeholders only.** Details not decided yet (the registered business name, address)
   go in as HTML comments or `style="display:none"` blocks, never as visible "[ADDRESS]" text. The
   footer's address block is one: fill it and remove `display:none` once the details are final.
   The same legal name, address, email and phone must then appear identically everywhere (site,
   D&B / D-U-N-S, Google Play), written exactly the same way.
4. Footer Legal links on every page: Privacy Policy, T&C of Services, Docs. Account deletion lives
   in Docs → Legal (Google Play gets `https://presstropic.com/docs/legal/account-deletion/`).
5. Demo data only in screenshots, videos and mockups (e.g. "ACME PACKAGING"), never real customers.
6. Pictures show the real screens with demo data. The offset press, laptops, tablets and phones are 3D
   renders (Blender, script outside this repo): `assets/home/press|press-m|tablet|phones`,
   `assets/erp/press-laptop`, `assets/shopfloor/press-tablet|pin`. The press is our own generic five colour
   machine (cyan, magenta, yellow, black, gold): no maker's logo or look. The other pictures are captures of the web ERP. When a screen changes,
   capture and render again in **both themes** and bump the `?v=` on that picture. The guides under
   `docs/erp/` still show the ERP's look from before 28 Dec 2026 (old logo and icons too) and need recording again.
7. Motion stays light: animate only transform, opacity and clip-path (the sliding highlight, a small box, is
   the one exception), never read a size after a write in a loop, and respect `prefers-reduced-motion`
   (see the web ERP's CLAUDE-INSTRUCTIONS §13 item 47). **Nothing a click changes may jump** (owner, 29 Dec
   2026): use the helpers at the top of `site.js`: `roll()` for a label that changes its words, `pill()` for
   the highlight of a chosen button, `ready()` before showing a picture. The ERP's modules turn into each
   other (`morph()`), the theme opens as a circle from its button, and pages fade into each other.
   The theme circle moves two finished pictures with transform only; never animate clip-path on a whole page,
   it repaints everything on every frame. On screens from 1000 px wide the home opening fits one screen
   (owner, 29 Dec 2026): headline in front, press behind it, checked at 1522x722 (a 1920x1080 laptop at 125%).
   The home headline's "connected." is printed once in five colours (`.inked`): no glitch effect.

8. Themes: **light is the default** on every page; the header switch saves the choice in the browser
   (`localStorage` `pt-theme`) and a small script in `<head>` applies it before the first paint. Every
   colour is a variable at the top of `site.css`, so add new colours there for both themes. The home page
   follows one demo job (Premium tea box 250 g, JOB-00731, ACME PACKAGING, 3,500 sheets): keep its
   name, number and quantity the same in every picture and text. Demo requests are a plain button
   (owner's decision: no swipe bar), and the WhatsApp button always stays.
9. **The header links only to pages of their own** (owner, 28 Dec 2026): ERP, ShopFloor, CRM, Docs,
   Contact, then the theme switch, Sign in and Request a demo (`/contact/#inquiry`). Sections of a page
   (FAQ, how it works) are linked from the footer, never from the header.

15. **The line beside the home page's steps** is one line behind all five steps (`.steps::before`, filled part `.steps::after`), never one
   piece per step, and it never moves with a step (only the text and the picture rise in). The filled part always ends at 60% of the
   screen's height. On phones the pictures stay beside the line, never across it. The line is the accent colour. Icon boxes take the opposite
   theme (owner, 31 Dec 2026): a black box with the dark theme's icon on light, a light box with the light theme's icon on dark (`--node`).
13. **Design first, every time** (owner, 31 Dec 2026): a change to how a page looks, even a small one, is drawn in Claude Design first
   (canvas "Presstropic landing page redesign": desktop light and dark, and phone), then built.
14. **The ERP page's module list** has one entry per module, with the module's own name and icon, never a single screen's name or icon.
   Each icon is two files, `assets/NAME_light.svg` (the lighter bronze `#A68521`, owner, 1 Jan 2027; text and buttons stay `#8A6500`; class `on-light`) and `assets/NAME.svg` (gold, class `on-dark`), copied from the
   web ERP. GlobalData shows Audit Reports, AdminControls shows Roles & Permissions.
16. **Security wording** (owner, 1 Jan 2027): never say that other companies cannot see the data ("isolated", "only your company",
   "closed to everyone else"): it is obvious and makes a careful buyer wonder why it is said. Speak of layers of protection and the tested
   backup. Claim only what the products do: photos and an off-server copy are not in the nightly backup yet, so the site does not say so.
   The tick is the thick one (`#tick`), never the thin `#check`, in new work.
10. **Icons** (owner, 29 Dec 2026: no section may be plain text on empty space): every section carries icons, and they are the
   ERP's own icons (the "Quarter" family), never a stock set. They sit in one file, `assets/icons/set.svg`, used as
   `<svg class="ico"><use href="/assets/icons/set.svg?v=N#name"/></svg>`. Two colours: the ink is `color`, the accent is `--ico2`
   (gold on dark, bronze on light). Each drawing is centred by how it looks, not only by its outline. Changing the file bumps
   its `?v=` in every page. Section spacing is `--gap`: keep it tight.
12. **Logo** (owner, 29 Dec 2026): the P of four flat pieces with gaps, "Presstropic" beside it in Inter (bold, set tight) and Solutions / ERP /
   ShopFloor / CRM below it. Inter is the only typeface; Space Grotesk is gone and must not come back. Logos, product pictures, tab icon,
   phone icon are made by one script outside this repo: replace them all together and bump their `?v=`.
   **The share pictures and the logo that Google and social sites read are `/presstropic-share.jpg` (1200x630, og:image),
   `/presstropic-share-square.jpg` (1200x1200, the home page's `primaryImageOfPage`) and `/presstropic-logo.png`, at the
   site root, never in `/assets/`** (30 Dec 2026): everything under `/assets/` is sent with `noindex`, so Google may not show it and kept
   the old picture. `assets/og-image.png` is only a copy for links shared earlier. Design:
   the owner's choice "Day press" (30 Dec 2026), a 3D render of our five colour press with "The whole press, connected." When the picture changes, bump `?v=` in every page.
11. **"Cut the internet"** (home and ShopFloor, same HTML; script in `site.js`) plays the owner's story exactly: cut, the
   next process runs, Submitted, Waiting; the third the same; bring it back, Connecting.., Online, then one at a time in order
   Sending.., Sent, while the next stays Waiting. It must also hold when the visitor clicks in the middle.

## Contacts used on the site
sales@ (sales and demos), help@ (support), info@ (general, privacy and deletion requests),
founder@ (hidden), phones +91 99900 50560 (sales, also in the JSON-LD) / 50561 (support).
All @presstropic.com. These two are the official numbers (owner's decision, Dec 2026): use them
exactly as written on Google Play and D-U-N-S too. The WhatsApp button (`.wa-btn`, bottom-right
of each product page) opens a chat with 919990050561, the number that has WhatsApp (not 50560).

## Planned (Dec 2026)
1. Play-Store-ready pages (privacy for the apps, account deletion, ERP as Web & Android): done.
2. Product visuals in laptop / tablet / phone frames: home page (3D renders) and ERP Android section done.
3. Light motion: done (home: "connected." is printed in five colours, sections rise in once; everything a click changes, 29 Dec).
4. Short screen recordings of the real apps (demo company), once the owner records them.
5. The new look and the theme switch on every page, and the contact page: done (28 Dec 2026).
6. Five colour press on the home, ERP and ShopFloor pages, and lighter pictures: done (29 Dec 2026).
7. New logo, two-colour icons and all pictures in the ERP's newest look: done (30 Dec 2026).
8. Record the four ERP guides again in the ERP's new look: not started.
9. Press Analytics on the ERP page (module tab, picture, FAQ, Android list) and in the app cards: done (31 Dec 2026). Its picture is `assets/erp/analytics_*`.
