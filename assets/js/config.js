/* =====================================================================
   STREET CUTS — SITE CONFIG
   ---------------------------------------------------------------------
   This is the ONE file to edit for shop details, services, barbers,
   opening hours and booking settings. No build step: save, commit, push.

   !!  EVERYTHING MARKED "EXAMPLE" BELOW IS PLACEHOLDER CONTENT.      !!
   !!  Replace it with your real details before going live, then set  !!
   !!  `demoBanner: false`.                                            !!
   ===================================================================== */
window.STREET_CUTS_CONFIG = {
  shopName: "Street Cuts",
  // from Instagram (@ben_street_cuts, public bio, checked 27 Nov 2026): the owner's
  // display name is "Ben" and the bio describes the business as a
  // "MOBILE BARBER – Mt Atkinson & surrounds" offering "Fades | Classic Cuts | Beard Trims".
  // NOTE: the Instagram bio spells the brand "STREET CUTZ"; this site uses "Street Cuts".
  ownerName: "Ben",                            // from Instagram (display name)
  mobileService: true,                         // from Instagram bio ("Mobile Barber"); set false if clients come to a fixed shop
  serviceArea: ["Mt Atkinson", "Truganina", "Tarneit", "Deanside", "Caroline Springs", "Ravenhall"],

  // Shows a slim "example content" banner across the top of every page.
  // Set to false once the details below are real.
  demoBanner: true,

  // Contact details. Lines marked EXAMPLE are placeholders; lines marked "from Instagram" are public info.
  address: {
    line1: "EXAMPLE: street address to come",  // EXAMPLE, still to supply
    line2: "Mt Atkinson (Truganina) VIC 3029", // Mt Atkinson is officially part of Truganina, postcode 3029
    // Link for the "Get directions" button (any Google Maps URL works).
    directionsUrl: "",                          // e.g. "https://maps.google.com/?q=..."
    // Google Maps -> Share -> Embed a map -> copy ONLY the src="..." URL.
    // Leave empty to show the map placeholder box.
    mapEmbedUrl: ""
  },
  phone: "0474 778 708",                       // from Instagram bio ("Bookings: 0474 778 708")
  phoneHref: "+61474778708",                   // from Instagram, +61 format for tel: links
  email: "hello@example.com",                  // EXAMPLE, still to supply
  instagram: "https://www.instagram.com/ben_street_cuts/",   // from Instagram
  instagramHandle: "@ben_street_cuts",                        // from Instagram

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

  booking: {
    daysAhead: 14,          // how many days of day-tabs to show
    slotInterval: 15,       // minutes between start times
    leadTimeMinutes: 60,    // no bookings starting sooner than this from now
    currency: "$",

    // Formspree form ID (the part after https://formspree.io/f/).
    // While this is left as "YOUR_FORM_ID" the site runs in DEMO MODE:
    // bookings are only saved in the visitor's own browser and nothing
    // is sent to the shop.
    formspreeId: "YOUR_FORM_ID",

    // Optional: a Cal.com booking link, e.g. "https://cal.com/street-cuts".
    // If set, book.html embeds Cal.com instead of the built-in booking flow.
    calUrl: ""   // e.g. "https://cal.com/street-cuts"
  },

  // EXAMPLE services and prices in AUD. Instagram mentions fades, classic cuts and
  // beard trims plus a "Pricelist" highlight: copy the real prices in here. `id` is used in links like
  // book.html?service=skin-fade so keep ids short, lowercase, no spaces.
  services: [
    { id: "classic-cut", name: "Classic Cut",         duration: 45, price: 45, blurb: "Scissor or clipper, styled your way." },
    { id: "skin-fade",     name: "Skin Fade",         duration: 45, price: 48, blurb: "Down to the skin, blended clean." },
    { id: "buzz",          name: "Buzz Cut",          duration: 20, price: 28, blurb: "One guard all over, sharp edges." },
    { id: "beard",         name: "Beard Trim",        duration: 25, price: 30, blurb: "Shape, line-up and hot towel." },
    { id: "cut-beard",     name: "Cut + Beard",       duration: 70, price: 72, blurb: "The full reset, top to chin." },
    { id: "hot-towel",     name: "Hot Towel Shave",   duration: 40, price: 45, blurb: "Straight razor, warm towels." },
    { id: "kids",          name: "Kids' Cut (U12)",   duration: 30, price: 30, blurb: "Patient hands for little legends." }
  ],

  // Barbers. "Ben" is the name on the Instagram profile; his specialties come from the bio.
  // The other two barbers are EXAMPLES: delete them if Ben works solo.
  // Working days are EXAMPLES for everyone.
  // Photos are PLACEHOLDER stock photos of barbering tools/work — they do
  // NOT show the barber named. Swap in real portraits (600x780 works well).
  barbers: [
    {
      id: "ben", name: "Ben", specialty: "Fades, classic cuts & beard trims",   // from Instagram bio
      tags: ["Fades", "Classic cuts", "Beard trims"],
      workingDays: ["tue", "wed", "thu", "fri", "sat"],
      photo: "assets/img/barber-1.webp",
      photoAlt: "Placeholder photo: a barber's tool belt holding scissors and combs"
    },
    {
      id: "rico", name: "Rico", specialty: "Classic cuts & razor work",   // EXAMPLE barber
      tags: ["Scissor cuts", "Razor detail", "Hot towel"],
      workingDays: ["wed", "thu", "fri", "sat", "sun"],
      photo: "assets/img/barber-2.webp",
      photoAlt: "Placeholder photo: a barber's hand holding a razor during a haircut"
    },
    {
      id: "sam", name: "Sam", specialty: "Beards & textured hair",   // EXAMPLE barber
      tags: ["Beard sculpting", "Curls", "Kids"],
      workingDays: ["tue", "thu", "fri", "sat", "sun"],
      photo: "assets/img/barber-3.webp",
      photoAlt: "Placeholder photo: close-up of scissors and comb cutting hair"
    }
  ],

  // "The Work" grid. Three tile types, mixed in any order:
  //   { type: "photo", img, alt, cut (service id), barber (barber id) }
  //   { type: "product", name, price, icon: "jar" | "bottle" | "tin" }   (EXAMPLE products)
  //   { type: "review" }  -> placeholder tile; replace with
  //   { type: "review", quote: "...", author: "First name", stars: 5 }  ONLY with a real, permitted review
  work: [
    { type: "photo", img: "assets/img/work-razor-fade.webp", alt: "Barber using a razor to detail a fade above the ear", cut: "skin-fade", barber: "ben", tall: true },
    { type: "product", name: "Matte Clay", price: 26, icon: "jar" },
    { type: "photo", img: "assets/img/work-clipper.webp", alt: "Close-up of clippers tidying the side of a client's hair", cut: "buzz", barber: "rico" },
    { type: "review" },
    { type: "photo", img: "assets/img/work-taper.webp", alt: "Barber taking clippers up the back of a client's head", cut: "classic-cut", barber: "ben", tall: true },
    { type: "photo", img: "assets/img/work-beard.webp", alt: "Barber running a trimmer along a client's beard line", cut: "beard", barber: "sam", tall: true },
    { type: "product", name: "Beard Oil", price: 24, icon: "bottle" },
    { type: "photo", img: "assets/img/work-neckline.webp", alt: "Barber tidying the neckline with clippers", cut: "cut-beard", barber: "sam" },
    { type: "review" },
    { type: "photo", img: "assets/img/work-shave.webp", alt: "Barber shaving a client's beard with a straight razor", cut: "hot-towel", barber: "rico", tall: true },
    { type: "product", name: "Sea Salt Spray", price: 22, icon: "bottle" },
    { type: "photo", img: "assets/img/work-mirror.webp", alt: "Freshly faded haircut seen from behind through a ring light", cut: "skin-fade", barber: "ben" },
    { type: "review" },
    { type: "photo", img: "assets/img/work-tools.webp", alt: "Clippers, trimmers and a brush laid out on a barber's station", cut: "cut-beard", barber: "rico" }
  ]
};
