# Street Cutz: barber in Mt Atkinson

A fast, static website for **Street Cutz**, Ben's barber business in Mt Atkinson (16 Gingera St, Truganina VIC 3029),
serving Melbourne's west **at the shop or from his mobile barber van**. It includes a built-in **4-step online booking**
flow that sends the booking to Ben on **WhatsApp**.

It's plain HTML, CSS and JavaScript with **no build step, no framework and no backend**, so it runs on GitHub Pages as-is.

Live URL: **https://rkkarthikiiitb.github.io/street-cuts/** (repo: https://github.com/rkkarthikiiitb/street-cuts)

> **Before going live:** anything marked `EXAMPLE` in `assets/js/config.js` is placeholder content
> (prices, the van premium, hours, email, products). Ben's portrait in **Meet Ben** is a placeholder too.
> Replace them, activate FormSubmit (see below) and swap in the hashed alias, then set `demoBanner: false`.

## What's in the repo

```
index.html           Home: hero, services (shop/van price toggle), Meet Ben, the work, visit
book.html            Booking flow (or Cal.com embed if configured)
privacy.html         Short privacy note (review it before launch)
404.html             Not-found page
assets/js/config.js  ← the ONE file you edit: shop details, modes, services, hours, gallery, booking
assets/js/main.js    Renders the content from config, mobile nav, floating WhatsApp button, scroll animations
assets/js/booking.js Booking flow, WhatsApp message, FormSubmit/Formspree backup email, .ics and Google Calendar links
assets/css/style.css All styles
assets/img/          Photos (WebP), Ben's badge (logo-ben.png / .webp), OG image
assets/fonts/        Self-hosted Bebas Neue + Inter (OFL)
favicon.png, apple-touch-icon.png, robots.txt, sitemap.xml, .nojekyll
CREDITS.md           Photo, font and logo credits
```

## Deploy on GitHub Pages

The repo is `rkkarthikiiitb/street-cuts`. To publish:

1. Push `main` to `origin` (`git push origin main`).
2. On GitHub, open **Settings → Pages**. Under **Build and deployment**, set **Source: Deploy from a branch**,
   **Branch: `main`** and folder **`/ (root)`**, then **Save**.
3. After a minute or two the site is live at `https://rkkarthikiiitb.github.io/street-cuts/`. That URL is already set
   in the canonical, Open Graph and JSON-LD tags, `sitemap.xml` and `robots.txt`.
   If the repo is ever renamed, update those and the `<base href="/street-cuts/">` in `404.html`.
4. **Custom domain (optional):** in Settings → Pages → Custom domain, enter e.g. `streetcuts.com.au`.
   At your registrar, add a `CNAME` record pointing to `rkkarthikiiitb.github.io`. Then replace
   `https://rkkarthikiiitb.github.io/street-cuts/` with the new domain across the repo and change the `<base href>` in `404.html` to `/`.
5. Submit `sitemap.xml` in Google Search Console, and set up a free **Google Business Profile**
   (the biggest local-SEO win for "barber Mt Atkinson").

## Edit the content: `assets/js/config.js`

Everything the site shows comes from this one file:

| Setting | What it does |
|---|---|
| `shopName`, `phone`, `phoneHref`, `email`, `instagram` | Contact details shown in the Visit section, footer and booking messages. `phoneHref` uses +61 format (`+61474778708`). |
| `whatsappNumber` | Ben's WhatsApp number in international format **without** `+` or spaces (`61474778708`). Drives the booking button and the floating WhatsApp button. Leave empty to turn WhatsApp off (the booking then goes by email only). |
| `modes.shop`, `modes.van` | The two ways to book: **"I'll come to you (Truganina)"** at standard prices, and **"Come to me (mobile van)"**. `modes.van.premium` (EXAMPLE: $25) is added to every service for van bookings. Set `enabled: false` to switch a mode off. |
| `serviceArea` | Suburbs line in the hero and Visit section. |
| `address.line1/line2`, `directionsUrl`, `mapEmbedUrl` | The shop address (16 Gingera St, Truganina VIC 3029), Google Maps directions link and embedded map. |
| `hours` | Opening hours per day, `["09:00","18:00"]` or `null` for closed. Booking slots are generated from these. |
| `closedDates` | Public holidays or days off, `"YYYY-MM-DD"`. |
| `booking.daysAhead / slotInterval / leadTimeMinutes` | 14 days of tabs, 15-minute start times, and no bookings sooner than 60 minutes from now. |
| `services` | `id`, `name`, `duration` (minutes), `price` (AUD, shop price), `blurb`. The `id` appears in links such as `book.html?service=skin-fade`. |
| `barbers` | Just Ben: `specialty`, `tags` (shown in **Meet Ben**), `workingDays`, `photo` (placeholder for now). Every booking is with Ben. |
| `work` | The gallery grid: `photo` tiles (link to a service), `product` tiles and `review` tiles. Review tiles show a clearly marked placeholder until you add a **real** review (with the customer's permission): `{ type: "review", quote: "…", author: "First name", stars: 5 }`. |
| `demoBanner` | Slim "preview site" banner at the top. Set to `false` when the content is real. |

Times are always in **Melbourne time** (`Australia/Melbourne`, AEST/AEDT), whatever the visitor's device is set to.

**Photos:** the gallery and the van photo in Visit are Ben's own posts from Instagram (@ben_street_cuts), saved as WebP.
Instagram only serves these reel covers at **360×640** when you're not logged in, so the site files are 360×540 crops.
For sharper images, export the originals from Ben's phone (1200 px wide is plenty) and save over the same file names.
The **Meet Ben** portrait is a labelled stock placeholder (`assets/img/barber-1.webp`). Replace it with a real photo of Ben
(about 800×1000) and update `photoAlt` and the caption in `index.html`.

## Booking: how it works

1. **Where?** Come to me (mobile van) or I'll come to you (Truganina) → 2. **Pick a service** (prices follow the mode) →
3. **Select a time** (14 day tabs; slots come from the hours and service length; past times, closed days and times already booked
*in this browser* are hidden or crossed out) → 4. **Your details** (name, mobile, email, notes, plus the visit address for the van, all validated).

The final button is **Send booking on WhatsApp**. It opens `https://wa.me/61474778708?text=…` with the booking typed out
(where, service, price, date, time, duration, name, phone, email, van address and notes). The customer presses **Send** in WhatsApp
and Ben replies to confirm. The confirmation screen says *"Almost done: press Send in WhatsApp to request your booking"*, with a
**Reopen WhatsApp** link, the call/text fallback (0474 778 708) and `.ics` / Google Calendar links.

At the same moment the site fires a **backup email** through FormSubmit (below) in the background, so Ben still gets a copy
if the customer never presses Send. It's fire-and-forget: if the email fails, WhatsApp still works.

Deep links preselect choices: `book.html?mode=van`, `book.html?service=skin-fade`, or both (`book.html?mode=shop&service=beard`).

> There's no server, so the site **can't see other customers' bookings**. It only stops double-booking within the same browser.
> Ben confirms each request on WhatsApp. For live availability, use the Cal.com option below.

### Backup email: FormSubmit (current setup, no account needed)

`config.js` → `booking.bookingEndpoint: "formsubmit"` with `formsubmitTarget` set to the inbox that receives bookings.
The site POSTs each booking (AJAX/JSON) to `https://formsubmit.co/ajax/<formsubmitTarget>`.
If `whatsappNumber` is empty, this email becomes the main booking channel, and the customer sees an error with the phone number if it fails.

> **Testing:** `formsubmitTarget` is currently `subscriptionkarthik@gmail.com` (TEST). Swap it for the shop's own inbox or hashed alias before launch.

**One-time activation (required):**
1. Deploy the site and make **one test booking**.
2. FormSubmit emails the target inbox an **"Activate Form"** message (check spam). Click the link.
   Until you do, backup emails are **not** delivered (the browser console logs a reminder in email-only mode).
3. After activation FormSubmit sends a second email with a **random hashed alias** (a long string like `a1b2c3d4e5…`).
   Put it in `config.js` → `formsubmitTarget: "a1b2c3d4e5…"` and push. This hides the real email address from the page source and from spammers.
4. Make another test booking and check it arrives.

**What the shop receives:** an email titled *New Street Cutz booking: Skin Fade with Ben, Saturday 5 December 2026 10:00am (VAN)*,
laid out as a table with mode, service, date, time (Melbourne time), duration, price, name, phone, email, visit address and notes.
Reply-to is set to the customer, so hitting **Reply** emails them directly. A hidden `_honey` field filters simple spam bots.

### Alternative: Formspree

1. Sign up at https://formspree.io and create a form using the inbox that should get bookings.
2. Copy the form ID (the part after `https://formspree.io/f/`).
3. In `config.js`, set `booking.bookingEndpoint: "formspree"` and `booking.formspreeId: "xxxxxxx"`.

### Demo mode

Set `bookingEndpoint: "demo"` (or leave the chosen endpoint unconfigured) to send no email.

### Alternative: Cal.com (live availability)

1. Create a free account at https://cal.com, set your availability and add event types (one per service).
2. Copy your public booking link, e.g. `https://cal.com/street-cuts`.
3. Set `booking.calUrl` to that link. `book.html` then embeds Cal.com instead of the built-in flow, and Cal.com
   handles availability, confirmations, reminders and rescheduling.

## Local SEO built in

- Titles and descriptions target "Barber in Mt Atkinson" plus Truganina, Tarneit, Deanside, Caroline Springs and Ravenhall.
- `HairSalon` JSON-LD (schema.org has no BarberShop type) with the street address, `areaServed`, phone, map, Instagram `sameAs` and a booking action, in `index.html`.
- `lang="en-AU"`, Open Graph and Twitter cards with `assets/img/og-image.jpg`, plus `sitemap.xml` and `robots.txt`.

## Logo files

The site uses Ben's badge: `assets/img/logo-ben.png` (512px, transparent circle) and
`logo-ben.webp`, plus `favicon.png` and `apple-touch-icon.png`. The earlier vector
set (`logo.svg`, `logo-light.svg`, `logo-badge.svg`, `logo-mark.svg`, `logo-favicon.svg`
and the PNG exports) is still in the repo but unused.

## Accessibility and performance

Semantic HTML, a skip link, visible focus states, 44px+ tap targets, AA contrast for text, keyboard-friendly booking
(arrow keys move between day tabs), ARIA live announcements on each step, `prefers-reduced-motion` respected,
descriptive alt text on every photo, lazy-loaded WebP images, self-hosted fonts, and no third-party scripts.
