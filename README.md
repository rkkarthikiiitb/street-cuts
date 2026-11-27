# Street Cuts: barber in Mt Atkinson

A fast, static website for **Street Cuts**, a local barber in Mt Atkinson (Truganina VIC 3029)
serving Melbourne's west. It includes a built-in **4-step online booking** flow.

It's plain HTML, CSS and JavaScript with **no build step, no framework and no backend**, so it runs
on GitHub Pages as-is.

> **Before going live:** anything marked `EXAMPLE` in `assets/js/config.js` is placeholder content
> (prices, hours, street address, email, two of the three barbers, products). Replace it, connect
> Formspree, then set `demoBanner: false`.

## What's in the repo

```
index.html          Home: hero, services, barbers, the work, visit
book.html           Booking flow (or Cal.com embed if configured)
privacy.html        Short privacy note (review it before launch)
404.html            Not-found page
assets/js/config.js ← the ONE file you edit for shop details, services, barbers, hours, booking
assets/js/main.js   Renders the content from config, mobile nav, scroll animations
assets/js/booking.js Booking flow, Formspree submit, .ics and Google Calendar links
assets/css/style.css All styles
assets/img/         Photos (WebP), logo set, OG image
assets/fonts/       Self-hosted Bebas Neue + Inter (OFL)
favicon.svg, apple-touch-icon.png, robots.txt, sitemap.xml, .nojekyll
CREDITS.md          Photo, font and logo credits
```

## Deploy on GitHub Pages

1. Create a new public repo on GitHub, e.g. `street-cuts`.
2. Push this folder to it:
   ```bash
   git remote add origin https://github.com/rkkarthikiiitb/street-cuts.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**. Under **Build and deployment**, set **Source: Deploy from a branch**,
   **Branch: `main`** and folder **`/ (root)`**, then **Save**.
4. After a minute or two the site is live at `https://USERNAME.github.io/street-cuts/`.
5. Replace the placeholder URL everywhere it appears:
   ```bash
   grep -rl "USERNAME.github.io/street-cuts" . | xargs sed -i 's#https://USERNAME.github.io/street-cuts/#https://YOURNAME.github.io/street-cuts/#g'
   ```
   It's used in the canonical, Open Graph and JSON-LD tags, `sitemap.xml` and `robots.txt`.
   If your repo has a **different name**, also change `<base href="/street-cuts/">` in `404.html`.
6. **Custom domain (optional):** in Settings → Pages → Custom domain, enter e.g. `streetcuts.com.au`.
   At your registrar, add a `CNAME` record pointing to `USERNAME.github.io`. Then update the URLs
   as in step 5 and change the `<base href>` in `404.html` to `/`.
7. Submit `sitemap.xml` in Google Search Console, and set up a free **Google Business Profile**
   (the biggest local-SEO win for "barber Mt Atkinson").

## Edit the content: `assets/js/config.js`

Everything the site shows comes from this one file:

| Setting | What it does |
|---|---|
| `shopName`, `phone`, `phoneHref`, `email`, `instagram` | Contact details shown in the Visit section, footer and booking emails. `phoneHref` uses +61 format (`+61474778708`). |
| `mobileService`, `serviceArea` | Adds the "mobile barber" note and the suburbs line, and an optional "address for a mobile visit" field in booking. |
| `address.line1/line2` | Street address. **Still to supply.** |
| `address.mapEmbedUrl` | Google Maps → Share → *Embed a map* → copy only the `src="…"` URL. Empty = placeholder box. |
| `hours` | Opening hours per day, `["09:00","18:00"]` or `null` for closed. Booking slots are generated from these. |
| `closedDates` | Public holidays or days off, `"YYYY-MM-DD"`. |
| `booking.daysAhead / slotInterval / leadTimeMinutes` | 14 days of tabs, 15-minute start times, and no bookings sooner than 60 minutes from now. |
| `services` | `id`, `name`, `duration` (minutes), `price` (AUD), `blurb`. The `id` appears in links such as `book.html?service=skin-fade`. |
| `barbers` | `id`, `name`, `specialty`, `tags`, `workingDays` (`"mon"`…`"sun"`), `photo`, `photoAlt`. A barber is only bookable on their working days. |
| `work` | The gallery grid: `photo` tiles (link to a service), `product` tiles and `review` tiles. Review tiles show a clearly marked placeholder until you add a **real** review (with the customer's permission): `{ type: "review", quote: "…", author: "First name", stars: 5 }`. |
| `demoBanner` | Slim "preview site" banner at the top. Set to `false` when the content is real. |

Times are always in **Melbourne time** (`Australia/Melbourne`, AEST/AEDT), whatever the visitor's device is set to.

**Photos:** swap any file in `assets/img/` and keep the same name, or point config at a new file.
The barber cards use **placeholder stock photos** labelled "Placeholder photo". Replace them with real portraits
(around 600×780, WebP or JPG under 100 KB). Don't use photos of people who aren't your barbers.

## Booking: how it works

1. **Pick a service** → 2. **Choose your barber** (or *Any barber*) → 3. **Select a time** (14 day tabs; slots come from the hours
and service length; past times, closed days, days off and times already booked *in this browser* are hidden or crossed out)
→ 4. **Confirm** (name, mobile, email, optional address and notes, validated) → **Chair locked in** screen with an `.ics` download and a Google Calendar link.

Deep links preselect choices: `book.html?service=skin-fade`, `book.html?barber=ben`, or both.

> There's no server, so the site **can't see other customers' bookings**. It only stops double-booking within the same browser.
> For live availability and automatic confirmations, use the Cal.com option below.

### Set up Formspree (free) so bookings reach the shop

1. Sign up at https://formspree.io and create a **New form**, e.g. "Street Cuts bookings", using the email that should receive bookings.
2. Copy the form ID (the part after `https://formspree.io/f/`, e.g. `xayzabcd`).
3. In `config.js`, set `booking.formspreeId: "xayzabcd"` and push.
4. Make a test booking and confirm the email from Formspree (the first submission activates the form).

**What the shop receives:** an email titled *New booking: Skin Fade, Saturday 5 Dec 2026 10am* containing the customer's
name, phone, email, service (with duration and price), barber, date, time (Melbourne time), mobile-visit address and notes.
Reply-to is set to the customer's email, so you can just hit reply to confirm. Formspree's free plan has a monthly submission cap, so check their current pricing page.
A hidden honeypot field filters basic spam.

Until `formspreeId` is set, the site runs in **demo mode**: bookings are saved only in the visitor's browser and a clear
"Demo mode" note is shown on the confirm step.

### Alternative: Cal.com (live availability)

1. Create a free account at https://cal.com, set your availability and add event types (one per service).
2. Copy your public booking link, e.g. `https://cal.com/street-cuts`.
3. Set `booking.calUrl` to that link. `book.html` then embeds Cal.com instead of the built-in flow, and Cal.com
   handles availability, confirmations, reminders and rescheduling.

## Local SEO built in

- Titles and descriptions target "Barber in Mt Atkinson" plus Truganina, Tarneit, Deanside, Caroline Springs and Ravenhall.
- `HairSalon` JSON-LD (schema.org has no BarberShop type) with `areaServed`, phone, Instagram `sameAs` and a booking action, in `index.html`.
  Add `streetAddress` to it once you have the address.
- `lang="en-AU"`, Open Graph and Twitter cards with `assets/img/og-image.jpg`, plus `sitemap.xml` and `robots.txt`.

## Logo files

`assets/img/logo.svg` (horizontal, for light backgrounds), `logo-light.svg` (for dark backgrounds),
`logo-badge.svg` (full round badge), `logo-mark.svg` (icon), `logo-favicon.svg` (simplified for 16–32 px),
plus PNG exports `logo-mark-512.png`, `logo-badge-512.png`, `logo-1200.png` and `logo-light-1200.png`.

## Accessibility and performance

Semantic HTML, a skip link, visible focus states, 44px+ tap targets, AA contrast for text, keyboard-friendly booking
(arrow keys move between day tabs), ARIA live announcements on each step, `prefers-reduced-motion` respected,
lazy-loaded WebP images, self-hosted fonts, and no third-party scripts.
