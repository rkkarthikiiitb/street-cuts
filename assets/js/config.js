/* =====================================================================
   STREET CUTZ — SITE CONFIG
   ---------------------------------------------------------------------
   This is the ONE file to edit for shop details, services, barbers,
   opening hours and booking settings. No build step: save, commit, push.

   !!  EVERYTHING MARKED "EXAMPLE" BELOW IS PLACEHOLDER CONTENT.      !!
   !!  Replace it with your real details before going live, then set  !!
   !!  `demoBanner: false`.                                            !!
   ===================================================================== */
window.STREET_CUTS_CONFIG = {
  shopName: "Street Cutz",
  // from Instagram (@ben_street_cuts, public bio, checked 27 Nov 2026): the owner's
  // display name is "Ben" and the bio describes the business as a
  // "MOBILE BARBER – Mt Atkinson & surrounds" offering "Fades | Classic Cuts | Beard Trims".
  // Brand spelling is "Street Cutz", matching Ben's badge and the Instagram bio.
  ownerName: "Ben",                            // from Instagram (display name)
  mobileService: true,                         // from Instagram bio ("Mobile Barber"); the mobile van option below
  serviceArea: ["Mt Atkinson", "Truganina", "Tarneit", "Deanside", "Caroline Springs", "Ravenhall"],

  // Shows a slim "example content" banner across the top of every page.
  // Set to false once the details below are real.
  demoBanner: true,

  // Contact details. Lines marked EXAMPLE are placeholders; lines marked "from Instagram" are public info.
  // Shop address: supplied by the owner (Ben's location, "At the shop" bookings).
  address: {
    line1: "16 Gingera St",
    line2: "Truganina VIC 3029",
    // Link for the "Get directions" button (any Google Maps URL works).
    directionsUrl: "https://www.google.com/maps/search/?api=1&query=16+Gingera+St+Truganina+VIC+3029",
    // Map embed (no API key needed). Leave empty to show a placeholder box.
    mapEmbedUrl: "https://maps.google.com/maps?q=16+Gingera+St,+Truganina+VIC+3029&z=15&output=embed"
  },
  phone: "0474 778 708",                       // from Instagram bio ("Bookings: 0474 778 708")
  phoneHref: "+61474778708",                   // from Instagram, +61 format for tel: links
  email: "hello@example.com",                  // EXAMPLE, still to supply
  instagram: "https://www.instagram.com/ben_street_cuts/",   // from Instagram
  instagramHandle: "@ben_street_cuts",                        // from Instagram
  // WhatsApp number in international format, digits only (no +, no spaces).
  // Used for the floating chat button and the "Send booking on WhatsApp" step.
  whatsappNumber: "61449285742",                              // TEMP TEST number (Karthik). Switch back to Ben: "61474778708"

  // Shop time zone. Booking times are always shown in Melbourne time (AEST, or AEDT in summer).
  timezone: "Australia/Melbourne",

  // EXAMPLE opening hours (not stated publicly, still to supply), 24h "HH:MM". Use null for a closed day.
  hours: {
    mon: null,
    tue: ["09:00", "18:00"],
    wed: ["09:00", "18:00"],
    thu: ["09:00", "20:00"],
    fri: ["09:00", "20:00"],
    sat: ["08:00", "16:00"],
    sun: ["10:00", "15:00"]
  },
  // Specific dates the shop is shut (public holidays etc), "YYYY-MM-DD".
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01", "2027-01-26"],  // EXAMPLE: Christmas, Boxing Day, New Year, Australia Day

  // Two ways to book. The first booking step asks "Where?".
  //   shop: the client comes to Ben's place (address above) and pays standard prices.
  //   van:  Ben's mobile barber van comes to the client and charges PREMIUM prices.
  modes: {
    van: {
      enabled: true,
      title: "Ben comes to me (mobile van)",
      sub: "Ben comes to you, within 10 km. Add a flat $10 to each price.",
      premium: 10           // flat $10 added to each price when Ben travels (within 10 km), per Karthik 4 Dec 2026
    },
    shop: {
      enabled: true,
      title: "I'll come to the van (Truganina)",
      sub: "Make your way to 16 Gingera St, Truganina. Standard prices, no travel fee."
    }
  },

  booking: {
    daysAhead: 14,          // how many days of day-tabs to show
    slotInterval: 15,       // minutes between start times
    leadTimeMinutes: 60,    // no bookings starting sooner than this from now
    currency: "$",

    // Bookings are sent to Ben on WhatsApp (whatsappNumber above). An email copy is
    // also sent in the background as a backup, using this endpoint. Options:
    //   "formsubmit": FormSubmit.co (no account; uses formsubmitTarget below)
    //   "formspree":  Formspree.io (uses formspreeId below)
    //   "demo":       nothing is sent, bookings are saved in the visitor's browser only
    // If the chosen endpoint isn't configured, the site falls back to DEMO MODE.
    bookingEndpoint: "formsubmit",
    // FormSubmit target: an email address, or (better) the hashed alias FormSubmit
    // emails you after activation, e.g. "a1b2c3d4e5f6..." (keeps the email address
    // out of the page source).
    formsubmitTarget: "subscriptionkarthik@gmail.com",   // TEST, replace with the FormSubmit hashed alias after activation

    // Formspree form ID (the part after https://formspree.io/f/), used when
    // bookingEndpoint is "formspree".
    formspreeId: "YOUR_FORM_ID",

    // Optional: a Cal.com booking link, e.g. "https://cal.com/street-cuts".
    // If set, book.html embeds Cal.com instead of the built-in booking flow.
    calUrl: ""   // e.g. "https://cal.com/street-cuts"
  },

  // Services and prices in AUD, from Ben's price list (4 Dec 2026). `price` = when you come to Ben's van (standard).
  // When Ben comes to you, modes.van.premium (a flat $10, within 10 km) is added to each price.
  // Durations are ESTIMATES (not on the price list), confirm with Ben. `id` is used in links like
  // book.html?service=skin-fade so keep ids short, lowercase, no spaces.
  services: [
    { id: "skin-fade",     name: "Skin & Zero Fade",       duration: 45, price: 50, blurb: "Down to the skin, blended clean." },
    { id: "classic-cut",   name: "Classic Haircut",        duration: 40, price: 40, blurb: "Scissor or clipper, styled your way." },
    { id: "beard",         name: "Beard Trim (with haircut)", duration: 15, price: 20, blurb: "Shape and line-up, added to a haircut." },
    { id: "shave-face",    name: "Clean Shave, Face",      duration: 30, price: 30, blurb: "A close, clean shave." },
    { id: "shave-head",    name: "Clean Head Shave",       duration: 30, price: 30, blurb: "Smooth all over." },
    { id: "kids-classic",  name: "Kids Classic Haircut (under 10)", duration: 30, price: 35, blurb: "Patient hands for little legends." },
    { id: "kids-fade",     name: "Kids Fade & Pattern (under 10)",  duration: 40, price: 45, blurb: "A fade with a pattern, for the under 10s." },
    { id: "hot-towel",     name: "Hot Towel",              duration: 10, price: 10, blurb: "Warm towel finish, a nice add-on." },
    { id: "nose-ears",     name: "Nose & Ears Wax",        duration: 10, price: 20, blurb: "Quick and tidy." }
  ],


  // Street Cutz is run by Ben alone. His specialties come from the Instagram bio.
  // Working days are EXAMPLES. The photo is a PLACEHOLDER stock photo (not Ben).
  barbers: [
    {
      id: "ben", name: "Ben", specialty: "Fades, classic cuts & beard trims",   // from Instagram bio
      tags: ["Fades", "Classic cuts", "Beard trims"],                            // from Instagram bio
      workingDays: ["tue", "wed", "thu", "fri", "sat", "sun"],                   // EXAMPLE
      photo: "assets/img/barber-1.webp",
      photoAlt: "Placeholder photo: a barber's tool belt holding scissors and combs"
    }
  ],

  // "The Work" grid. Three tile types, mixed in any order:
  //   { type: "photo", img, alt, cut (service id), barber: "ben" }   (images 360x540)
  //   { type: "product", name, price, icon: "jar" | "bottle" | "tin" }   (EXAMPLE products)
  //   { type: "review" }  -> placeholder tile; replace with
  //   { type: "review", quote: "...", author: "First name", stars: 5 }  ONLY with a real, permitted review
  work: [
    // Photos: Ben's own work, taken in the Street Cutz van (from Instagram @ben_street_cuts).
    { type: "photo", img: "assets/img/ig-taper-fade.webp", alt: "Side view of a fresh taper fade with a textured top, inside the Street Cutz van", cut: "classic-cut", barber: "ben" },
    { type: "product", name: "Matte Clay", price: 26, icon: "jar" },
    { type: "photo", img: "assets/img/ig-skin-fade-side.webp", alt: "Skin fade blended up the side, with the Street Cutz badge on the van wall behind", cut: "skin-fade", barber: "ben" },
    { type: "review" },
    { type: "photo", img: "assets/img/ig-curly-skin-fade.webp", alt: "Back of a client's head showing a fade under curly hair and a tidy beard line", cut: "classic-cut", barber: "ben" },
    { type: "photo", img: "assets/img/ig-textured-crop.webp", alt: "Textured crop finished in the van, seen from behind in the red barber chair", cut: "classic-cut", barber: "ben" },
    { type: "product", name: "Beard Oil", price: 24, icon: "bottle" },
    { type: "photo", img: "assets/img/ig-skin-fade-back.webp", alt: "Clean skin fade from behind, with the van's mirrors and Street Cutz badge in view", cut: "skin-fade", barber: "ben" },
    { type: "review" },
    { type: "photo", img: "assets/img/ig-van-fade.webp", alt: "Short textured cut with a mid fade, in front of the illuminated Street Cutz badge", cut: "skin-fade", barber: "ben" },
    { type: "product", name: "Sea Salt Spray", price: 22, icon: "bottle" },
    { type: "photo", img: "assets/img/ig-fringe-crop.webp", alt: "Dark fringe crop with a soft taper at the neck, finished in the van", cut: "classic-cut", barber: "ben" },
    { type: "review" }
  ],

};
