/* Street Cutz — site behaviour: renders content from config.js, nav, scroll reveal. */
(function () {
  "use strict";
  var C = window.STREET_CUTS_CONFIG;
  if (!C) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return (C.booking.currency || "$") + n; };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var DAY_NAMES = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
  var ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  window.SC_UTIL = { esc: esc, money: money };

  function time12(hm) {
    var p = hm.split(":"), h = +p[0], m = p[1];
    var ap = h >= 12 ? "pm" : "am"; h = h % 12 || 12;
    return h + (m === "00" ? "" : ":" + m) + ap;
  }
  window.SC_UTIL.time12 = time12;

  /* ---------- shared bits ---------- */
  var banner = $("[data-demo-banner]");
  if (banner && C.demoBanner) {
    banner.innerHTML = "Preview site: prices and opening hours are <strong>example content</strong> for now. Questions? Message or call Ben on " + esc(C.phone) + ".";
    banner.hidden = false;
  }
  $$("[data-cfg]").forEach(function (el) { var v = C[el.getAttribute("data-cfg")]; if (v) el.textContent = v; });
  $$("[data-cfg-tel]").forEach(function (a) { a.href = "tel:" + C.phoneHref; });
  $$("[data-cfg-mail]").forEach(function (a) { a.href = "mailto:" + C.email; });
  $$("[data-cfg-insta]").forEach(function (a) { if (C.instagram) { a.href = C.instagram; } else { a.hidden = true; } });
  var area = document.querySelector("[data-service-area]");
  if (area && C.serviceArea && C.serviceArea.length) {
    area.textContent = "Serving " + C.serviceArea.slice(0, -1).join(", ") + (C.serviceArea.length > 1 ? " and " + C.serviceArea[C.serviceArea.length - 1] : "") + " and surrounds.";
    if (C.mobileService) {
      var mn = document.createElement("p"); mn.className = "mobile-note";
      mn.innerHTML = "<strong>Mobile van.</strong> Can't make it in? Ben's barber van comes to you around Mt Atkinson and nearby, at van prices. <a href=\"book.html?mode=van\">Book the van</a>.";
      area.insertAdjacentElement("afterend", mn);
    }
  }
  if (C.whatsappNumber) $$("[data-wa]").forEach(function (a) { a.href = "https://wa.me/" + C.whatsappNumber + "?text=" + encodeURIComponent("Hi Ben, I found Street Cutz online and have a question:"); });
  else $$("[data-wa]").forEach(function (a) { a.hidden = true; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* header shadow + mobile menu */
  var header = $("[data-header]");
  var onScroll = function () { if (header) header.classList.toggle("is-scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  var mnav = $("[data-mobile-nav]");
  if (mnav) {
    var setTop = function () { if (header) document.documentElement.style.setProperty("--menu-top", header.getBoundingClientRect().bottom + "px"); };
    mnav.addEventListener("toggle", setTop);
    $$("a", mnav).forEach(function (a) { a.addEventListener("click", function () { mnav.open = false; }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && mnav.open) { mnav.open = false; $("summary", mnav).focus(); } });
    document.addEventListener("click", function (e) { if (mnav.open && !mnav.contains(e.target)) mnav.open = false; });
  }

  /* ---------- home: services ---------- */
  var sv = $("[data-services]");
  var M = C.modes || {};
  var vanPrice = function (s) { return s.vanPrice != null ? s.vanPrice : s.price + ((M.van && M.van.premium) || 0); };
  window.SC_UTIL.vanPrice = vanPrice;
  function renderServices(mode) {
    if (!sv) return;
    sv.innerHTML = C.services.map(function (s) {
      var price = mode === "van" ? vanPrice(s) : s.price;
      return '<li class="reveal is-visible"><a class="ticket" href="book.html?mode=' + mode + "&amp;service=" + encodeURIComponent(s.id) + '" aria-label="Book ' + esc(s.name) + (mode === "van" ? " by mobile van" : " at the shop") + ", " + s.duration + " minutes, " + money(price) + '">' +
        '<span><span class="ticket-name">' + esc(s.name) + '</span><span class="ticket-meta">' + s.duration + " min" + (s.blurb ? " &middot; " + esc(s.blurb) : "") + "</span></span>" +
        '<span class="ticket-price">' + money(price) + "</span></a></li>";
    }).join("");
    var note = $("[data-mode-note]");
    if (note) note.textContent = mode === "van"
      ? "Mobile van prices: Ben's van comes to your door around Mt Atkinson and surrounds."
      : "Standard prices at the shop: " + C.address.line1 + ", " + C.address.line2 + ".";
  }
  if (sv) {
    var vanOn = M.van && M.van.enabled !== false, shopOn = !M.shop || M.shop.enabled !== false;
    var tg = $("[data-mode-toggle]");
    if (tg && !(vanOn && shopOn)) tg.hidden = true;
    renderServices(shopOn ? "shop" : "van");
    if (tg) tg.addEventListener("click", function (e) {
      var b = e.target.closest("[data-price-mode]"); if (!b) return;
      $$("[data-price-mode]", tg).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      renderServices(b.getAttribute("data-price-mode"));
    });
  }

  /* ---------- home: meet Ben ---------- */
  var ben = C.barbers && C.barbers[0];
  var mb = $("[data-ben]");
  if (mb && ben) {
    var img = $("[data-ben-photo]", mb); if (img) { img.src = ben.photo; img.alt = ben.photoAlt || ""; }
    var pills = $("[data-ben-tags]", mb);
    if (pills) pills.innerHTML = (ben.tags || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("");
  }

  /* ---------- home: the work ---------- */
  var ICONS = {
    jar: '<svg viewBox="0 0 68 88" aria-hidden="true"><rect x="10" y="22" width="48" height="56" rx="6" fill="currentColor"/><rect x="8" y="12" width="52" height="14" rx="3" fill="#B48C5B"/><rect x="18" y="40" width="32" height="18" rx="2" fill="#F5F4F0" opacity=".9"/></svg>',
    bottle: '<svg viewBox="0 0 68 88" aria-hidden="true"><rect x="28" y="4" width="12" height="12" rx="2" fill="#B48C5B"/><path d="M26 16h16v8l8 8v48a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V32l8-8z" fill="currentColor"/><rect x="24" y="44" width="20" height="22" rx="2" fill="#F5F4F0" opacity=".9"/></svg>',
    tin: '<svg viewBox="0 0 68 88" aria-hidden="true"><ellipse cx="34" cy="40" rx="28" ry="8" fill="#B48C5B"/><path d="M6 40v22c0 4.4 12.5 8 28 8s28-3.6 28-8V40c0 4.4-12.5 8-28 8S6 44.4 6 40z" fill="currentColor"/></svg>'
  };
  var wv = $("[data-work]");
  if (wv) {
    var svc = function (id) { return C.services.filter(function (s) { return s.id === id; })[0]; };
    var brb = function (id) { return C.barbers.filter(function (b) { return b.id === id; })[0]; };
    wv.innerHTML = C.work.map(function (t) {
      if (t.type === "photo") {
        var s = svc(t.cut) || C.services[0], b = brb(t.barber) || ben;
        return '<figure class="tile tile-photo reveal"><img src="' + esc(t.img) + '" loading="lazy" width="' + (t.w || 360) + '" height="' + (t.h || 540) + '" alt="' + esc(t.alt) + '">' +
          '<figcaption class="cut-card"><p class="eyebrow">The cut</p><div class="cut-card-row"><h3>' + esc(s.name) + '</h3><span class="price">' + money(s.price) + "</span></div>" +
          '<p class="meta">' + s.duration + " min" + (b ? " &middot; with " + esc(b.name) : "") + "</p>" +
          '<a class="link-arrow" href="book.html?service=' + encodeURIComponent(s.id) + '">Book this cut <span aria-hidden="true">&rarr;</span></a></figcaption></figure>';
      }
      if (t.type === "product") {
        return '<div class="tile tile-product reveal">' + (ICONS[t.icon] || ICONS.jar) + "<h3>" + esc(t.name) + "</h3><p>" + money(t.price) + " &middot; ask Ben</p></div>";
      }
      if (t.type === "review") {
        if (t.quote) {
          return '<figure class="tile tile-review reveal"><div class="stars" aria-label="' + (t.stars || 5) + ' out of 5 stars">' + "&#9733;".repeat(t.stars || 5) + "</div><blockquote>&ldquo;" + esc(t.quote) + '&rdquo;</blockquote><figcaption class="who">' + esc(t.author || "") + "</figcaption></figure>";
        }
        return '<figure class="tile tile-review reveal"><span class="placeholder-tag">Placeholder</span><div class="stars" aria-hidden="true">&#9734;&#9734;&#9734;&#9734;&#9734;</div>' +
          '<blockquote>Your customer review here. Add a real review (with the customer\'s permission) in config.js.</blockquote><figcaption class="who">Customer name</figcaption></figure>';
      }
      return "";
    }).join("");
  }

  /* ---------- home: visit ---------- */
  var addr = $("[data-address]");
  if (addr) addr.innerHTML = esc(C.address.line1) + "<br>" + esc(C.address.line2);
  var dir = $("[data-directions]");
  if (dir && (C.address.directionsUrl || !/^EXAMPLE/i.test(C.address.line1))) {
    var q = C.address.directionsUrl || ("https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(C.address.line1 + " " + C.address.line2));
    dir.href = q; dir.rel = "noopener"; dir.hidden = false;
  }
  var hv = $("[data-hours] tbody");
  if (hv) {
    var today = ORDER[(new Date().getDay() + 6) % 7];
    hv.innerHTML = ORDER.map(function (d) {
      var h = C.hours[d];
      return '<tr' + (d === today ? ' class="today"' : "") + '><th scope="row">' + DAY_NAMES[d] + (d === today ? ' <span class="sr-only">(today)</span>' : "") + "</th><td>" + (h ? time12(h[0]) + " – " + time12(h[1]) : "Closed") + "</td></tr>";
    }).join("");
  }
  var map = $("[data-map]");
  if (map && C.address.mapEmbedUrl) {
    map.innerHTML = '<iframe src="' + esc(C.address.mapEmbedUrl) + '" title="Map showing the shop location" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
  }

  /* ---------- scroll reveal ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var items = $$(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el, i) {
      el.style.transitionDelay = Math.min((i % 4) * 70, 210) + "ms";
      io.observe(el);
    });
  }
})();
