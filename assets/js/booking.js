/* Street Cutz — booking flow. No backend: FormSubmit or Formspree email (or demo mode) / optional Cal.com embed. */
(function () {
  "use strict";
  var C = window.STREET_CUTS_CONFIG;
  var card = document.querySelector("[data-book-card]");
  if (!C || !card) return;
  var U = window.SC_UTIL || {};
  var esc = U.esc, money = U.money;
  var B = C.booking || {};
  var KEY = "streetcuts.bookings.v1";
  var DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
  var DAY_SHORT = { sun: "Sun", mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat" };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var STEPS = ["Where?", "Pick a service", "Select a time", "Your details"];
  var N = STEPS.length;
  var MODES = C.modes || {};
  var live = document.querySelector("[data-live]");
  var TZ = C.timezone;
  try { new Intl.DateTimeFormat("en-AU", { timeZone: TZ }); } catch (e) { TZ = undefined; }

  /* ---------------- Cal.com alternative ---------------- */
  if (B.calUrl) {
    document.querySelector(".tracker").hidden = true;
    document.querySelector(".booking-layout").style.gridTemplateColumns = "1fr";
    var calSrc = B.calUrl + (B.calUrl.indexOf("?") > -1 ? "&" : "?") + "embed=true";
    card.innerHTML = '<div class="step-head"><h2 id="step-title">Lock in your cut</h2></div>' +
      '<iframe class="cal-embed" src="' + esc(calSrc) + '" title="Booking calendar (Cal.com)" loading="lazy"></iframe>' +
      '<p class="form-note">Calendar not loading? <a href="' + esc(B.calUrl) + '" rel="noopener" target="_blank">Open the booking page in a new tab</a>.</p>';
    return;
  }

  /* ---------------- helpers ---------------- */
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  var toMin = function (hm) { var p = hm.split(":"); return +p[0] * 60 + +p[1]; };
  var toHM = function (m) { return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  var t12 = function (m) { return U.time12(toHM(m)); };
  var ymd = function (iso) { return iso.split("-").map(Number); };
  function addDays(iso, n) { var p = ymd(iso); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
  function dow(iso) { var p = ymd(iso); return DAYS[new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay()]; }
  function prettyDate(iso, long) {
    var p = ymd(iso), d = dow(iso);
    return (long ? { sun: "Sunday", mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday" }[d] : DAY_SHORT[d]) + " " + p[2] + " " + MONTHS[p[1] - 1] + (long ? " " + p[0] : "");
  }
  // Wall-clock parts of an instant in the shop's time zone.
  function partsIn(date) {
    var f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    var o = {}; f.formatToParts(date).forEach(function (x) { o[x.type] = x.value; });
    if (o.hour === "24") o.hour = "00";
    return o;
  }
  function shopNow() { var o = partsIn(new Date()); return { date: o.year + "-" + o.month + "-" + o.day, minutes: +o.hour * 60 + +o.minute }; }
  // Convert shop wall-clock (date + minutes) to a real UTC Date.
  function shopToUTC(iso, minutes) {
    var p = ymd(iso), guess = Date.UTC(p[0], p[1] - 1, p[2], Math.floor(minutes / 60), minutes % 60);
    for (var i = 0; i < 2; i++) {
      var o = partsIn(new Date(guess));
      var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, +o.hour, +o.minute);
      var want = Date.UTC(p[0], p[1] - 1, p[2], Math.floor(minutes / 60), minutes % 60);
      guess += want - asUTC;
    }
    return new Date(guess);
  }
  var findService = function (id) { return C.services.filter(function (s) { return s.id === id; })[0] || null; };
  var findBarber = function (id) { return C.barbers.filter(function (b) { return b.id === id; })[0] || null; };

  function loadBookings() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function saveBooking(b) { try { var all = loadBookings(); all.push(b); localStorage.setItem(KEY, JSON.stringify(all)); } catch (e) { /* storage off: ignore */ } }

  function hoursFor(iso) { if ((C.closedDates || []).indexOf(iso) > -1) return null; return C.hours[dow(iso)] || null; }
  function works(b, iso) { return (b.workingDays || []).indexOf(dow(iso)) > -1; }
  function barberFree(id, iso, s, e, all) { return !all.some(function (x) { return x.barberId === id && x.date === iso && s < x.end && e > x.start; }); }
  // Street Cutz is a one-barber shop: every booking is with Ben (the first barber in config).
  var BEN = C.barbers[0];
  function candidates(iso) {
    var pool = [BEN];
    return pool.filter(function (b) { return b && works(b, iso); });
  }
  function slotsFor(iso) {
    var h = hoursFor(iso); if (!h || !state.service) return [];
    var dur = state.service.duration, open = toMin(h[0]), close = toMin(h[1]);
    var now = shopNow(), earliest = iso === now.date ? now.minutes + (B.leadTimeMinutes || 0) : -1;
    if (iso < now.date) return [];
    var pool = candidates(iso), all = loadBookings(), out = [];
    if (!pool.length) return [];
    for (var t = open; t + dur <= close; t += (B.slotInterval || 15)) {
      if (t < earliest) continue;
      var free = pool.filter(function (b) { return barberFree(b.id, iso, t, t + dur, all); });
      out.push({ start: t, free: free });
    }
    return out;
  }

  /* ---------------- pricing / modes ---------------- */
  function priceFor(s, mode) {
    if ((mode || state.mode) !== "van") return s.price;
    return s.vanPrice != null ? s.vanPrice : s.price + ((MODES.van && MODES.van.premium) || 0);
  }
  var enabledModes = ["van", "shop"].filter(function (m) { return MODES[m] && MODES[m].enabled !== false; });
  function modeLabel(m) { return m === "van" ? "Mobile van (Ben comes to you)" : "Coming to the van, " + C.address.line1 + ", " + C.address.line2; }

  /* ---------------- state ---------------- */
  var state = { step: 1, mode: null, service: null, date: null, time: null, done: null };
  var q = new URLSearchParams(location.search);
  var qm = q.get("mode"), qs = findService(q.get("service"));
  if (enabledModes.indexOf(qm) > -1) state.mode = qm;
  if (enabledModes.length === 1) state.mode = enabledModes[0];
  if (qs) state.service = qs;
  state.step = !state.mode ? 1 : (!state.service ? 2 : 3);

  function syncURL() {
    var p = new URLSearchParams();
    if (state.mode) p.set("mode", state.mode);
    if (state.service) p.set("service", state.service.id);
    var s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); } catch (e) { }
  }

  /* ---------------- tracker ---------------- */
  var tracker = document.querySelector("[data-tracker]");
  var bar = Array.prototype.slice.call(document.querySelectorAll(".tracker-bar span"));
  var nowEl = document.querySelector("[data-tracker-now]");
  var sumEl = document.querySelector("[data-tracker-summary]");
  function renderTracker() {
    var cur = state.done ? N + 1 : state.step;
    tracker.innerHTML = STEPS.map(function (label, i) {
      var n = i + 1, text = n + ". " + (n === N && state.done ? "Confirmed" : label);
      var attrs = n === cur || (n === N && state.done) ? ' aria-current="step"' : "";
      if (n < cur && !state.done) return '<li><button type="button" data-goto="' + n + '"' + attrs + ">" + text + ' <span class="tick" aria-hidden="true">&#10003;</span><span class="sr-only">(done, go back to this step)</span></button></li>';
      return '<li><span class="step"' + attrs + ">" + text + (n < cur ? ' <span class="tick" aria-hidden="true">&#10003;</span>' : "") + "</span></li>";
    }).join("");
    bar.forEach(function (s, i) { s.className = state.done || i + 1 < cur ? "done" : (i + 1 === cur ? "active" : ""); });
    nowEl.innerHTML = state.done ? "<strong>Confirmed</strong>" : "Step " + cur + " of " + N + ": <strong>" + STEPS[cur - 1] + "</strong>";
    var rows = [];
    if (state.mode) rows.push(["Where", state.mode === "van" ? "Mobile van (Ben comes to you)" : "Coming to the van"]);
    if (state.service && state.mode) rows.push(["Service", esc(state.service.name) + " &middot; " + money(priceFor(state.service))]);
    if (state.date && state.time != null && state.step > 3) rows.push(["Time", prettyDate(state.date) + ", " + t12(state.time)]);
    sumEl.innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
  }
  tracker.addEventListener("click", function (e) {
    var b = e.target.closest("[data-goto]"); if (!b) return;
    go(+b.getAttribute("data-goto"));
  });

  /* ---------------- step rendering ---------------- */
  function head(title, n) {
    return '<div class="step-head"><h2 id="step-title" tabindex="-1">' + title + '</h2><span class="step-count">' + (n ? "Step " + n + " of " + N : "Done") + "</span></div>";
  }
  function picked() {
    var c = [];
    if (state.mode) c.push(state.mode === "van" ? "Mobile van (Ben comes to you)" : "Coming to the van");
    if (state.service && state.step > 2) c.push(esc(state.service.name) + " &middot; " + state.service.duration + " min &middot; " + money(priceFor(state.service)));
    return c.length ? '<div class="picked">' + c.map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</div>" : "";
  }
  var backBtn = function (to) { return '<button type="button" class="btn btn-back" data-back="' + to + '"><span aria-hidden="true">&larr;</span> Back</button>'; };

  function stepWhere() {
    return head("Where?", 1) + '<p class="step-lede">Ben can bring the van to you, or you can drop in at his place in Truganina.</p><ul class="choice-list">' + enabledModes.map(function (m) {
      var M = MODES[m], from = Math.min.apply(null, C.services.map(function (s) { return priceFor(s, m); }));
      return '<li><button type="button" class="choice choice-mode" data-mode="' + m + '" aria-pressed="' + (state.mode === m) + '">' +
        '<span class="mode-icon" aria-hidden="true">' + (m === "van" ? ICON_VAN : ICON_SHOP) + "</span>" +
        '<span><span class="choice-name">' + esc(M.title) + '</span><span class="choice-meta">' + esc(M.sub) + "</span></span>" +
        '<span class="choice-price"><small>from</small> ' + money(from) + '</span><span class="choice-go" aria-hidden="true">&rarr;</span></button></li>';
    }).join("") + "</ul>";
  }
  var ICON_VAN = '<svg viewBox="0 0 32 32" width="32" height="32"><path d="M3 9h16v13H3zM19 13h6l4 5v4h-10z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="24" r="2.6" fill="currentColor"/><circle cx="24" cy="24" r="2.6" fill="currentColor"/></svg>';
  var ICON_SHOP = '<svg viewBox="0 0 32 32" width="32" height="32"><path d="M5 14 16 5l11 9v13H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M13 27v-7h6v7" fill="none" stroke="currentColor" stroke-width="2"/></svg>';

  function stepService() {
    return head("Pick a service", 2) + picked() + '<ul class="choice-list">' + C.services.map(function (s) {
      var on = !!(state.service && state.service.id === s.id);
      return '<li><button type="button" class="choice" data-service="' + esc(s.id) + '" aria-pressed="' + on + '">' +
        '<span><span class="choice-name">' + esc(s.name) + '</span><span class="choice-meta">' + s.duration + " min" + (s.blurb ? " &middot; " + esc(s.blurb) : "") + "</span></span>" +
        '<span class="choice-price">' + money(priceFor(s)) + '</span><span class="choice-go" aria-hidden="true">&rarr;</span></button></li>';
    }).join("") + '</ul><div class="step-nav">' + (enabledModes.length > 1 ? backBtn(1) : "") + "</div>";
  }
  function dayList() {
    var today = shopNow().date, out = [];
    for (var i = 0; i < (B.daysAhead || 14); i++) {
      var iso = addDays(today, i), slots = slotsFor(iso);
      var open = slots.some(function (s) { return s.free.length; });
      var reason = !hoursFor(iso) ? "closed" : (!candidates(iso).length ? "Ben's day off" : (!open ? "fully booked" : ""));
      out.push({ iso: iso, i: i, open: open, reason: reason });
    }
    return out;
  }
  function stepTime() {
    var days = dayList();
    if (!state.date || !days.some(function (d) { return d.iso === state.date && d.open; })) {
      var first = days.filter(function (d) { return d.open; })[0]; state.date = first ? first.iso : null;
    }
    var tabs = '<div class="days" role="group" aria-label="Choose a day">' + days.map(function (d) {
      var p = ymd(d.iso), lbl = d.i === 0 ? "Today" : d.i === 1 ? "Tmrw" : DAY_SHORT[dow(d.iso)];
      return '<button type="button" class="day" data-day="' + d.iso + '" aria-pressed="' + (d.iso === state.date) + '"' + (d.open ? "" : " disabled") +
        ' aria-label="' + prettyDate(d.iso, true) + (d.open ? "" : ", " + d.reason) + '"><span>' + lbl + "</span><strong>" + p[2] + "</strong><span>" + MONTHS[p[1] - 1] + "</span></button>";
    }).join("") + "</div>";
    var body;
    if (!state.date) {
      body = '<p class="empty-note">No times left in the next ' + (B.daysAhead || 14) + " days. Message or call Ben on " + esc(C.phone) + ".</p>";
    } else {
      var slots = slotsFor(state.date), groups = [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]];
      body = '<p class="sr-only" id="slot-help">Times are in Melbourne time. Unavailable times are crossed out.</p>' + groups.map(function (g) {
        var gs = slots.filter(function (s) { return s.start >= g[1] && s.start < g[2]; });
        if (!gs.length) return "";
        return '<p class="slot-group">' + g[0] + '</p><ul class="slots" aria-describedby="slot-help">' + gs.map(function (s) {
          var ok = s.free.length > 0;
          return '<li><button type="button" class="slot" data-time="' + s.start + '" aria-pressed="' + (state.time === s.start) + '"' + (ok ? "" : ' disabled aria-label="' + t12(s.start) + ', taken"') + ">" + t12(s.start) + "</button></li>";
        }).join("") + "</ul>";
      }).join("");
    }
    return head("Select a time", 3) + picked() + tabs + body + '<div class="step-nav">' + backBtn(2) + "</div>";
  }
  // Which email service (if any) receives bookings.
  function endpoint() {
    var e = (B.bookingEndpoint || (B.formspreeId ? "formspree" : "demo")).toLowerCase();
    if (e === "formsubmit" && B.formsubmitTarget && !/YOUR_|example\.com$/i.test(B.formsubmitTarget)) return "formsubmit";
    if (e === "formspree" && B.formspreeId && B.formspreeId !== "YOUR_FORM_ID") return "formspree";
    return "demo";
  }
  function isDemo() { return endpoint() === "demo"; }
  function summaryDL(b) {
    return '<dl class="summary"><dt>Where</dt><dd>' + (b.mode === "van" ? "Mobile van" + (b.address ? "<br>" + esc(b.address) : "") : "Coming to the van<br>" + esc(C.address.line1) + ", " + esc(C.address.line2)) + "</dd>" +
      "<dt>Service</dt><dd>" + esc(b.serviceName) + "</dd>" +
      "<dt>When</dt><dd>" + prettyDate(b.date, true) + "<br>" + t12(b.start) + " – " + t12(b.end) + "</dd><dt>Price</dt><dd>" + money(b.price) + (b.mode === "van" ? " <small>(van price)</small>" : "") + "</dd></dl>";
  }
  function current() {
    var s = state.service, start = state.time, end = start + s.duration;
    return { mode: state.mode, serviceId: s.id, serviceName: s.name, price: priceFor(s), duration: s.duration, barberId: BEN.id, date: state.date, start: start, end: end };
  }
  function stepConfirm() {
    var b = current(), van = state.mode === "van";
    return head("Your details", 4) + summaryDL(b) +
      (waOn() ? '<p class="alert alert-demo alert-wa" role="note"><strong>How it works:</strong> tap the button below and WhatsApp opens with your booking typed out. Just press <strong>Send</strong> and Ben will confirm.</p>'
        : (isDemo() ? '<p class="alert alert-demo" role="note"><strong>Demo mode.</strong> No booking form is connected yet, so this request is only saved in this browser and the shop won\'t receive it. (Set <code>bookingEndpoint</code> in config.js.)</p>' : "")) +
      '<div class="alert alert-error" data-form-error hidden></div>' +
      '<form novalidate data-form><div class="form-grid">' +
      (van ? "" : '<p class="step-lede">Make your way to <strong>' + esc(C.address.line1) + ", " + esc(C.address.line2) + "</strong>. No address needed.</p>") +
      (van ? field("address", "Address for the van", "text", 'autocomplete="street-address" maxlength="200" required placeholder="Street, suburb"', "full", "Ben travels up to 10 km (flat $10 added). We'll park out front. Add parking tips in the notes.") : "") +
      field("name", "Your name", "text", 'autocomplete="name" required', "") +
      field("phone", "Mobile number", "tel", 'autocomplete="tel" inputmode="tel" required', "") +
      field("email", "Email", "email", 'autocomplete="email" required', "full") +
      '<div class="field full"><label for="f-notes">Notes <span class="opt">(optional)</span></label><textarea id="f-notes" name="notes" maxlength="500" placeholder="' + (van ? "Parking, gate codes, which door…" : "Anything we should know? e.g. reference photo, sensitive skin") + '"></textarea></div>' +
      '<div class="hp" aria-hidden="true"><label for="f-honey">Leave this empty</label><input id="f-honey" type="text" name="_honey" tabindex="-1" autocomplete="off"></div>' +
      '</div><div class="step-nav">' + backBtn(3) + (waOn() ? '<button type="submit" class="btn btn-wa" data-submit>' + WA_ICON + "Send booking on WhatsApp</button>" : '<button type="submit" class="btn btn-ink" data-submit>Confirm booking</button>') + "</div>" +
      '<p class="form-note">We only use these details for your appointment. See our <a href="privacy.html">privacy note</a>.</p></form>';
  }
  function field(name, label, type, attrs, cls, hint) {
    return '<div class="field ' + cls + '"><label for="f-' + name + '">' + label + '</label>' + (hint ? '<p class="hint" id="h-' + name + '">' + hint + "</p>" : "") +
      '<input id="f-' + name + '" name="' + name + '" type="' + type + '" ' + attrs + ' aria-describedby="' + (hint ? "h-" + name + " " : "") + "e-" + name + '"><p class="err" id="e-' + name + '"></p></div>';
  }
  function stepDone() {
    var b = state.done;
    var cal = '<div class="btn-row cal-row"><a class="btn btn-outline" data-ics href="#" download="street-cuts-booking.ics">Add to calendar (.ics)</a><a class="btn btn-outline" data-gcal href="#" target="_blank" rel="noopener">Google Calendar</a></div>';
    var call = '<p class="call-fallback">WhatsApp not working? Call or text Ben on <a href="tel:' + esc(C.phoneHref) + '">' + esc(C.phone) + "</a>.</p>";
    if (b.via === "whatsapp") {
      return '<div class="done"><div class="check check-wa" aria-hidden="true">' + WA_ICON + "</div>" +
        '<div class="step-head" style="justify-content:center;border:0;margin-bottom:0"><h2 id="step-title" tabindex="-1">Almost done.</h2></div>' +
        '<p class="sub sub-strong">Almost done: press Send in WhatsApp to request your booking.</p>' +
        '<p class="sub">Ben will reply on WhatsApp to confirm your time.</p>' + summaryDL(b) +
        '<div class="btn-row"><a class="btn btn-wa" href="' + esc(b.waUrl) + '" target="_blank" rel="noopener">' + WA_ICON + "Reopen WhatsApp</a></div>" + call + cal +
        '<p style="margin-top:1rem"><a class="link-arrow" href="book.html">Book another <span aria-hidden="true">&rarr;</span></a></p></div>';
    }
    var msg = b.demo ? "Demo booking saved in this browser. In live mode this goes straight to the shop."
      : "Cheers " + esc(b.name.split(" ")[0]) + ", we've got your booking" + (b.mode === "van" ? " and Ben's van will come to you" : "") + ". We'll call or text if anything needs to change.";
    return '<div class="done">' + '<div class="check" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M12 23l7 7 14-15"/></svg></div>' +
      '<div class="step-head" style="justify-content:center;border:0;margin-bottom:0"><h2 id="step-title" tabindex="-1">Chair locked in.</h2></div>' +
      '<p class="sub">' + msg + "</p>" + summaryDL(b) + cal.replace('btn btn-outline" data-ics','btn btn-ink" data-ics') +
      '<p style="margin-top:1.25rem"><a class="link-arrow" href="book.html">Book another chair <span aria-hidden="true">&rarr;</span></a></p></div>';
  }

  /* ---------------- render / navigation ---------------- */
  function render(focus) {
    card.innerHTML = state.done ? stepDone() : [null, stepWhere, stepService, stepTime, stepConfirm][state.step]();
    renderTracker();
    syncURL();
    if (state.done) wireCalendar();
    if (focus) {
      var h = document.getElementById("step-title");
      if (h) h.focus({ preventScroll: true });
      var top = card.getBoundingClientRect().top + window.scrollY - 110;
      if (window.innerWidth < 900 || card.getBoundingClientRect().top < 0) window.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      live.textContent = state.done ? (state.done.via === "whatsapp" ? "Almost done: press Send in WhatsApp to request your booking." : "Booking confirmed. Chair locked in.") : "Step " + state.step + " of " + N + ": " + STEPS[state.step - 1];
    }
  }
  function go(n) {
    state.step = n;
    if (n <= 2) state.time = null;
    render(true);
  }

  card.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || t.disabled) return;
    if (t.hasAttribute("data-mode")) {
      var m = t.getAttribute("data-mode");
      if (state.mode !== m) state.time = null;
      state.mode = m;
      go(state.service ? 3 : 2);
    } else if (t.hasAttribute("data-service")) {
      var s = findService(t.getAttribute("data-service"));
      if (!state.service || state.service.id !== s.id) state.time = null;
      state.service = s;
      go(3);
    } else if (t.hasAttribute("data-day")) {
      state.date = t.getAttribute("data-day"); state.time = null;
      render(false);
      var sel = card.querySelector('[data-day="' + state.date + '"]');
      if (sel) sel.focus();
      live.textContent = prettyDate(state.date, true) + " selected. " + card.querySelectorAll(".slot:not(:disabled)").length + " times available.";
    } else if (t.hasAttribute("data-time")) {
      state.time = +t.getAttribute("data-time"); go(4);
    } else if (t.hasAttribute("data-back")) {
      go(+t.getAttribute("data-back"));
    }
  });

  /* day tabs: arrow-key navigation */
  card.addEventListener("keydown", function (e) {
    if (!e.target.classList || !e.target.classList.contains("day")) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    var all = Array.prototype.slice.call(card.querySelectorAll(".day:not(:disabled)"));
    var i = all.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1);
    if (all[i]) { e.preventDefault(); all[i].focus(); }
  });

  /* ---------------- form ---------------- */
  var RULES = {
    address: function (v) { return v.trim().length >= 6 && /\d/.test(v) ? "" : "Please enter the street address for the van, e.g. 12 Example St, Truganina."; },
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    phone: function (v) { var d = v.replace(/[^\d]/g, ""); return /^[+\d][\d\s()-]*$/.test(v.trim()) && d.length >= 8 && d.length <= 15 ? "" : "Please enter a phone number we can call or text, e.g. 0412 345 678."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email, e.g. you@example.com."; }
  };
  function validate(form, only) {
    var firstBad = null;
    Object.keys(RULES).forEach(function (k) {
      if (only && only !== k) return;
      var input = form.elements[k]; if (!input) return;
      var msg = RULES[k](input.value), err = document.getElementById("e-" + k);
      input.setAttribute("aria-invalid", msg ? "true" : "false");
      err.textContent = msg;
      if (msg && !firstBad) firstBad = input;
    });
    return firstBad;
  }
  card.addEventListener("blur", function (e) {
    var f = e.target.form; if (!f || !f.hasAttribute("data-form") || !RULES[e.target.name]) return;
    if (e.target.value) validate(f, e.target.name);
  }, true);

  card.addEventListener("submit", function (e) {
    var form = e.target; if (!form.hasAttribute("data-form")) return;
    e.preventDefault();
    var bad = validate(form);
    if (bad) { bad.focus(); live.textContent = "Please fix the highlighted fields."; return; }
    if (form.elements._honey.value) return; // bot (honeypot filled in)
    var b = current();
    var still = slotsFor(b.date).filter(function (x) { return x.start === b.start && x.free.length; })[0];
    if (!still) {
      showError("Sorry, that time was just taken. Please pick another."); state.time = null; setTimeout(function () { go(3); }, 1200); return;
    }
    b.name = form.elements.name.value.trim(); b.phone = form.elements.phone.value.trim();
    b.email = form.elements.email.value.trim(); b.notes = form.elements.notes.value.trim();
    b.address = form.elements.address ? form.elements.address.value.trim() : "";
    b.demo = isDemo(); b.createdAt = new Date().toISOString();
    var btn = form.querySelector("[data-submit]");
    var finish = function () { saveBooking(b); state.done = b; render(true); };
    var req = emailRequest(b);

    if (waOn()) {
      // 1) WhatsApp click-to-chat is the main channel. Open it straight away (still inside the
      //    user's tap, so pop-up blockers allow it).
      b.via = "whatsapp";
      b.waUrl = "https://wa.me/" + C.whatsappNumber + "?text=" + encodeURIComponent(waMessage(b));
      window.open(b.waUrl, "_blank", "noopener");
      // 2) Email copy as a backup: fire and forget, never blocks WhatsApp.
      if (req) { try { fetch(req.url, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(req.payload) }).catch(function () {}); } catch (err) { } }
      finish();
      return;
    }

    btn.disabled = true; btn.textContent = "Sending…";
    if (!req) { setTimeout(finish, 400); return; }
    fetch(req.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(req.payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        // FormSubmit answers {success:"true"} normally. The very first submission to a new
        // address answers {success:"false", message:"...needs Activation..."}: the shop
        // owner must click the link in FormSubmit's email. Treat that as received.
        var ok = data.success === true || data.success === "true" || data.ok === true || endpoint() === "formspree";
        var activation = /activat/i.test(data.message || "");
        if (!ok && !activation) throw new Error(data.message || "Not accepted");
        b.pendingActivation = activation;
        if (activation && window.console) console.info("FormSubmit: this address isn't activated yet. Check the shop inbox for the 'Activate Form' email.");
        finish();
      });
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Confirm booking";
      showError("We couldn't send your booking just now. Please try again, or call or text us on <a href=\"tel:" + esc(C.phoneHref) + "\">" + esc(C.phone) + "</a>.");
    });
  });

  /* ---------------- WhatsApp + email payloads ---------------- */
  var WA_ICON = '<svg class="wa-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path d="M16 3.5A12.4 12.4 0 0 0 5.3 22.3L3.6 28.4l6.3-1.6A12.4 12.4 0 1 0 16 3.5z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M11.6 9.8c.4 0 .8 0 1 .6l1.2 2.8c.1.3 0 .6-.1.8l-.9 1.1c-.2.2-.2.5 0 .8a9 9 0 0 0 4 3.6c.3.1.6.1.8-.1l1.1-1.3c.2-.3.5-.3.8-.2l2.7 1.3c.3.1.5.4.4.8-.1 1.4-1.4 2.6-2.8 2.7-1.6.1-4.2-.6-6.6-2.9-2.6-2.4-3.5-4.9-3.5-6.5 0-1.4 1-3.4 1.9-3.5z" fill="currentColor"/></svg>';
  function waOn() { return !!(C.whatsappNumber && /^\d{8,15}$/.test(C.whatsappNumber)); }
  function waMessage(b) {
    var L = [
      "Hi Ben, I'd like to book with " + C.shopName + ":",
      "",
      "Where: " + (b.mode === "van" ? "Mobile van (please come to me)" : "Coming to the van (" + C.address.line1 + ", " + C.address.line2 + ")"),
      "Service: " + b.serviceName,
      "Price: " + money(b.price) + (b.mode === "van" ? " (van price)" : ""),
      "Date: " + prettyDate(b.date, true),
      "Time: " + t12(b.start) + " – " + t12(b.end) + " (Melbourne time)",
      "Duration: " + b.duration + " min",
      "",
      "Name: " + b.name,
      "Phone: " + b.phone,
      "Email: " + b.email
    ];
    if (b.mode === "van") L.push("Van address: " + b.address);
    L.push("Notes: " + (b.notes || "-"));
    return L.join("\n");
  }
  function emailRequest(b) {
    var ep = endpoint(); if (ep === "demo") return null;
    var when = prettyDate(b.date, true);
    var fields = {
      mode: b.mode === "van" ? "Mobile van (Ben comes to you)" : "Coming to the van",
      service: b.serviceName,
      date: when,
      time: t12(b.start) + " – " + t12(b.end) + " (Melbourne time)",
      duration: b.duration + " min",
      price: money(b.price) + " AUD" + (b.mode === "van" ? " (van price)" : ""),
      name: b.name,
      phone: b.phone,
      email: b.email,
      visit_address: b.mode === "van" ? b.address : "Client comes to the shop: " + C.address.line1 + ", " + C.address.line2,
      notes: b.notes || "-",
      sent_via: waOn() ? "Customer was sent to WhatsApp to confirm (this email is a backup copy)" : "Website booking form"
    };
    var subject = "New " + C.shopName + " booking: " + b.serviceName + " with Ben, " + when + " " + t12(b.start) + (b.mode === "van" ? " (VAN)" : "");
    var url, payload;
    if (ep === "formsubmit") {
      url = "https://formsubmit.co/ajax/" + encodeURIComponent(B.formsubmitTarget);
      payload = { _subject: subject, _template: "table", _captcha: "false", _honey: "", _replyto: b.email };
    } else {
      url = "https://formspree.io/f/" + encodeURIComponent(B.formspreeId);
      payload = { _subject: subject, _replyto: b.email };
    }
    Object.keys(fields).forEach(function (k) { payload[k] = fields[k]; });
    return { url: url, payload: payload };
  }
  function showError(msg) {
    var el = card.querySelector("[data-form-error]"); if (!el) return;
    el.innerHTML = msg; el.hidden = false; el.setAttribute("role", "alert");
  }

  /* ---------------- calendar links ---------------- */
  function icsStamp(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function wireCalendar() {
    var b = state.done, start = shopToUTC(b.date, b.start), end = shopToUTC(b.date, b.end);
    var title = b.serviceName + " with Ben, " + C.shopName;
    var where = b.mode === "van" && b.address ? b.address : (C.address.line1 + ", " + C.address.line2);
    var desc = (b.mode === "van" ? "Mobile van visit. " : "At the van, 16 Gingera St. ") + b.serviceName + " (" + b.duration + " min, " + money(b.price) + ") with Ben. Need to change it? Call or text " + C.phone + ".";
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Street Cutz//Booking//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
      "UID:" + Date.now() + "-" + Math.random().toString(36).slice(2) + "@street-cuts", "DTSTAMP:" + icsStamp(new Date()),
      "DTSTART:" + icsStamp(start), "DTEND:" + icsStamp(end), "SUMMARY:" + icsEsc(title), "LOCATION:" + icsEsc(where), "DESCRIPTION:" + icsEsc(desc),
      "BEGIN:VALARM", "TRIGGER:-PT1H", "ACTION:DISPLAY", "DESCRIPTION:" + icsEsc(title), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var a = card.querySelector("[data-ics]");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    var g = card.querySelector("[data-gcal]");
    g.href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(title) + "&dates=" + icsStamp(start) + "/" + icsStamp(end) +
      "&details=" + encodeURIComponent(desc) + "&location=" + encodeURIComponent(where);
  }

  render(false);
})();
