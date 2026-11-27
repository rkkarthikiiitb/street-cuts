/* Street Cuts — booking flow. No backend: Formspree (or demo mode) / optional Cal.com embed. */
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
  var STEPS = ["Pick a service", "Choose your barber", "Select a time", "Confirm"];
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
  function candidates(iso) {
    var pool = state.barber && state.barber !== "any" ? [findBarber(state.barber)] : C.barbers;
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

  /* ---------------- state ---------------- */
  var state = { step: 1, service: null, barber: null, barberLocked: false, date: null, time: null, done: null };
  var q = new URLSearchParams(location.search);
  var qs = findService(q.get("service")), qbRaw = q.get("barber"), qb = qbRaw === "any" ? "any" : (findBarber(qbRaw) ? qbRaw : null);
  if (qs) state.service = qs;
  if (qb) { state.barber = qb; state.barberLocked = true; }
  state.step = state.service ? (state.barber ? 3 : 2) : 1;

  function syncURL() {
    var p = new URLSearchParams();
    if (state.service) p.set("service", state.service.id);
    if (state.barber) p.set("barber", state.barber);
    var s = p.toString();
    try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); } catch (e) { }
  }

  /* ---------------- tracker ---------------- */
  var tracker = document.querySelector("[data-tracker]");
  var bar = Array.prototype.slice.call(document.querySelectorAll(".tracker-bar span"));
  var now = document.querySelector("[data-tracker-now]");
  var sumEl = document.querySelector("[data-tracker-summary]");
  function barberLabel() { return state.barber === "any" ? "Any barber" : (findBarber(state.barber) || {}).name; }
  function renderTracker() {
    var cur = state.done ? 5 : state.step;
    tracker.innerHTML = STEPS.map(function (label, i) {
      var n = i + 1, text = n + ". " + (n === 4 && state.done ? "Confirmed" : label);
      var attrs = n === cur || (n === 4 && state.done) ? ' aria-current="step"' : "";
      if (n < cur && !state.done) return '<li><button type="button" data-goto="' + n + '"' + attrs + ">" + text + ' <span class="tick" aria-hidden="true">&#10003;</span><span class="sr-only">(done, go back to this step)</span></button></li>';
      return '<li><span class="step"' + attrs + ">" + text + (n < cur ? ' <span class="tick" aria-hidden="true">&#10003;</span>' : "") + "</span></li>";
    }).join("");
    bar.forEach(function (s, i) { s.className = state.done || i + 1 < cur ? "done" : (i + 1 === cur ? "active" : ""); });
    now.innerHTML = state.done ? "<strong>Confirmed</strong>" : "Step " + cur + " of 4: <strong>" + STEPS[cur - 1] + "</strong>";
    var rows = [];
    if (state.service) rows.push(["Service", esc(state.service.name) + " &middot; " + money(state.service.price)]);
    if (state.barber && (state.step > 2 || state.barberLocked)) rows.push(["Barber", esc(barberLabel())]);
    if (state.date && state.time != null && state.step > 3) rows.push(["Time", prettyDate(state.date) + ", " + t12(state.time)]);
    sumEl.innerHTML = rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
  }
  tracker.addEventListener("click", function (e) {
    var b = e.target.closest("[data-goto]"); if (!b) return;
    go(+b.getAttribute("data-goto"));
  });

  /* ---------------- step rendering ---------------- */
  function head(title, n) {
    return '<div class="step-head"><h2 id="step-title" tabindex="-1">' + title + '</h2><span class="step-count">' + (n ? "Step " + n + " of 4" : "Done") + "</span></div>";
  }
  function picked() {
    var c = [];
    if (state.service) c.push(esc(state.service.name) + " &middot; " + state.service.duration + " min &middot; " + money(state.service.price));
    if (state.barber && state.step >= 3) c.push(state.barber === "any" ? "Any barber" : "with " + esc(barberLabel()));
    return c.length ? '<div class="picked">' + c.map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</div>" : "";
  }
  var backBtn = function (to) { return '<button type="button" class="btn btn-back" data-back="' + to + '"><span aria-hidden="true">&larr;</span> Back</button>'; };

  function step1() {
    return head("Pick a service", 1) + '<ul class="choice-list">' + C.services.map(function (s) {
      var on = !!(state.service && state.service.id === s.id);
      return '<li><button type="button" class="choice" data-service="' + esc(s.id) + '" aria-pressed="' + on + '">' +
        '<span><span class="choice-name">' + esc(s.name) + '</span><span class="choice-meta">' + s.duration + " min" + (s.blurb ? " &middot; " + esc(s.blurb) : "") + "</span></span>" +
        '<span class="choice-price">' + money(s.price) + '</span><span class="choice-go" aria-hidden="true">&rarr;</span></button></li>';
    }).join("") + "</ul>";
  }
  function step2() {
    var any = '<li><button type="button" class="barber-choice" data-barber="any" aria-pressed="' + (state.barber === "any") + '"><span class="any-art" aria-hidden="true">Any</span><span class="b-body"><strong>Any barber</strong><small>First chair free. Most times available.</small></span></button></li>';
    return head("Choose your barber", 2) + picked() + '<ul class="barber-choices">' + any + C.barbers.map(function (b) {
      var days = (b.workingDays || []).map(function (d) { return DAY_SHORT[d]; }).join(", ");
      return '<li><button type="button" class="barber-choice" data-barber="' + esc(b.id) + '" aria-pressed="' + (state.barber === b.id) + '">' +
        '<img src="' + esc(b.photo) + '" alt="" width="300" height="300" loading="lazy"><span class="b-body"><strong>' + esc(b.name) + "</strong><small>" + esc(b.specialty) + "<br>Works " + days + "</small></span></button></li>";
    }).join("") + '</ul><div class="step-nav">' + backBtn(1) + "</div>";
  }
  function dayList() {
    var today = shopNow().date, out = [];
    for (var i = 0; i < (B.daysAhead || 14); i++) {
      var iso = addDays(today, i), slots = slotsFor(iso);
      var open = slots.some(function (s) { return s.free.length; });
      var reason = !hoursFor(iso) ? "closed" : (!candidates(iso).length ? "barber off" : (!open ? "fully booked" : ""));
      out.push({ iso: iso, i: i, open: open, reason: reason });
    }
    return out;
  }
  function step3() {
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
      body = '<p class="empty-note">No times left in the next ' + (B.daysAhead || 14) + " days" + (state.barber && state.barber !== "any" ? " with " + esc(barberLabel()) + '. Try <button type="button" class="link-arrow" style="background:none;border:0;padding:0;font:inherit;text-decoration:underline;cursor:pointer" data-barber-any>any barber</button>' : "") + ". Or call us on " + esc(C.phone) + ".</p>";
    } else {
      var slots = slotsFor(state.date), groups = [["Morning", 0, 720], ["Afternoon", 720, 1020], ["Evening", 1020, 1440]];
      body = '<p class="sr-only" id="slot-help">Times are in shop time. Unavailable times are crossed out.</p>' + groups.map(function (g) {
        var gs = slots.filter(function (s) { return s.start >= g[1] && s.start < g[2]; });
        if (!gs.length) return "";
        return '<p class="slot-group">' + g[0] + '</p><ul class="slots" aria-describedby="slot-help">' + gs.map(function (s) {
          var ok = s.free.length > 0;
          return '<li><button type="button" class="slot" data-time="' + s.start + '" aria-pressed="' + (state.time === s.start) + '"' + (ok ? "" : ' disabled aria-label="' + t12(s.start) + ', taken"') + ">" + t12(s.start) + "</button></li>";
        }).join("") + "</ul>";
      }).join("");
    }
    return head("Select a time", 3) + picked() + tabs + body + '<div class="step-nav">' + backBtn(state.barberLocked ? 1 : 2) + "</div>";
  }
  function isDemo() { return !B.formspreeId || B.formspreeId === "YOUR_FORM_ID"; }
  function summaryDL(b) {
    return '<dl class="summary"><dt>Service</dt><dd>' + esc(b.serviceName) + "</dd><dt>Barber</dt><dd>" + esc(b.barberLabel) + "</dd>" +
      "<dt>When</dt><dd>" + prettyDate(b.date, true) + "<br>" + t12(b.start) + " – " + t12(b.end) + "</dd><dt>Price</dt><dd>" + money(b.price) + "</dd></dl>";
  }
  function current() {
    var s = state.service, start = state.time, end = start + s.duration;
    var label = barberLabel(), assigned = state.barber;
    if (state.barber === "any") {
      var free = (slotsFor(state.date).filter(function (x) { return x.start === start; })[0] || { free: [] }).free;
      assigned = free[0] ? free[0].id : null;
      label = "Any barber" + (free[0] ? " (we've pencilled in " + free[0].name + ")" : "");
    }
    return { serviceId: s.id, serviceName: s.name, price: s.price, duration: s.duration, barberId: assigned, barberChoice: state.barber, barberLabel: label, date: state.date, start: start, end: end };
  }
  function step4() {
    var b = current();
    return head("Confirm", 4) + summaryDL(b) +
      (isDemo() ? '<p class="alert alert-demo" role="note"><strong>Demo mode.</strong> No booking form is connected yet, so this request is only saved in this browser and the shop won\'t receive it. (Set <code>formspreeId</code> in config.js.)</p>' : "") +
      '<div class="alert alert-error" data-form-error hidden></div>' +
      '<form novalidate data-form><div class="form-grid">' +
      field("name", "Your name", "text", 'autocomplete="name" required', "") +
      field("phone", "Mobile number", "tel", 'autocomplete="tel" inputmode="tel" required', "") +
      field("email", "Email", "email", 'autocomplete="email" required', "full") +
      (C.mobileService ? '<div class="field full"><label for="f-address">Address for a mobile visit <span class="opt">(optional, leave blank to come to us)</span></label><input id="f-address" name="address" type="text" autocomplete="street-address" maxlength="200"></div>' : "") +
      '<div class="field full"><label for="f-notes">Notes <span class="opt">(optional)</span></label><textarea id="f-notes" name="notes" maxlength="500" placeholder="Anything we should know? e.g. reference photo, sensitive skin"></textarea></div>' +
      '<div class="hp" aria-hidden="true"><label for="f-gotcha">Leave this empty</label><input id="f-gotcha" type="text" name="_gotcha" tabindex="-1" autocomplete="off"></div>' +
      '</div><div class="step-nav">' + backBtn(3) + '<button type="submit" class="btn btn-ink" data-submit>Confirm booking</button></div>' +
      '<p class="form-note">We only use these details for your appointment. See our <a href="privacy.html">privacy note</a>.</p></form>';
  }
  function field(name, label, type, attrs, cls) {
    return '<div class="field ' + cls + '"><label for="f-' + name + '">' + label + '</label><input id="f-' + name + '" name="' + name + '" type="' + type + '" ' + attrs + ' aria-describedby="e-' + name + '"><p class="err" id="e-' + name + '" aria-live="off"></p></div>';
  }
  function stepDone() {
    var b = state.done;
    return '<div class="done">' + '<div class="check" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M12 23l7 7 14-15"/></svg></div>' +
      head("Chair locked in.", 0).replace('class="step-head"', 'class="step-head" style="justify-content:center;border:0;margin-bottom:0"').replace('<span class="step-count">Done</span>', "") +
      '<p class="sub">' + (b.demo ? "Demo booking saved in this browser. In live mode this goes straight to the shop." : "Cheers " + esc(b.name.split(" ")[0]) + ", we've got your booking. If anything needs to change we'll call or text you.") + "</p>" +
      summaryDL(b) +
      '<div class="btn-row"><a class="btn btn-ink" data-ics href="#" download="street-cuts-booking.ics">Add to calendar (.ics)</a><a class="btn btn-outline" data-gcal href="#" target="_blank" rel="noopener">Google Calendar</a></div>' +
      '<p style="margin-top:1.25rem"><a class="link-arrow" href="book.html">Book another chair <span aria-hidden="true">&rarr;</span></a></p></div>';
  }

  /* ---------------- render / navigation ---------------- */
  function render(focus) {
    var html = state.done ? stepDone() : [null, step1, step2, step3, step4][state.step]();
    card.innerHTML = html;
    renderTracker();
    syncURL();
    if (state.done) wireCalendar();
    if (focus) {
      var h = document.getElementById("step-title");
      if (h) h.focus({ preventScroll: true });
      var top = card.getBoundingClientRect().top + window.scrollY - 110;
      if (window.innerWidth < 900 || card.getBoundingClientRect().top < 0) window.scrollTo({ top: Math.max(0, top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      live.textContent = state.done ? "Booking confirmed. Chair locked in." : "Step " + state.step + " of 4: " + STEPS[state.step - 1];
    }
  }
  function go(n) {
    state.step = n;
    if (n < 4) { /* keep earlier choices, clear later ones */ }
    if (n <= 2) { state.time = null; }
    if (n === 2 && state.barberLocked) state.barberLocked = false;
    render(true);
  }

  card.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t || t.disabled) return;
    if (t.hasAttribute("data-service")) {
      var s = findService(t.getAttribute("data-service"));
      if (!state.service || state.service.id !== s.id) { state.time = null; }
      state.service = s;
      go(state.barber && state.barberLocked ? 3 : 2);
    } else if (t.hasAttribute("data-barber")) {
      var b = t.getAttribute("data-barber");
      if (state.barber !== b) state.time = null;
      state.barber = b; go(3);
    } else if (t.hasAttribute("data-barber-any")) {
      state.barber = "any"; state.barberLocked = false; state.date = null; go(3);
    } else if (t.hasAttribute("data-day")) {
      state.date = t.getAttribute("data-day"); state.time = null;
      render(false);
      var first = card.querySelector('.slot:not(:disabled)'); var sel = card.querySelector('[data-day="' + state.date + '"]');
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
    name: function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    phone: function (v) { var d = v.replace(/[^\d]/g, ""); return /^[+\d][\d\s()-]*$/.test(v.trim()) && d.length >= 8 && d.length <= 15 ? "" : "Please enter a phone number we can call or text, e.g. 0412 345 678."; },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Please enter a valid email, e.g. you@example.com."; }
  };
  function validate(form, only) {
    var firstBad = null;
    Object.keys(RULES).forEach(function (k) {
      if (only && only !== k) return;
      var input = form.elements[k], msg = RULES[k](input.value), err = document.getElementById("e-" + k);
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
    if (form.elements._gotcha.value) return; // bot
    // Re-check the slot is still free (another tab may have taken it).
    var b = current();
    var still = slotsFor(b.date).filter(function (x) { return x.start === b.start && x.free.length; })[0];
    if (!still || (b.barberChoice !== "any" && !still.free.some(function (f) { return f.id === b.barberId; }))) {
      showError("Sorry, that time was just taken. Please pick another."); state.time = null; setTimeout(function () { go(3); }, 1200); return;
    }
    b.name = form.elements.name.value.trim(); b.phone = form.elements.phone.value.trim();
    b.email = form.elements.email.value.trim(); b.notes = form.elements.notes.value.trim();
    b.address = form.elements.address ? form.elements.address.value.trim() : "";
    b.demo = isDemo(); b.createdAt = new Date().toISOString();
    var btn = form.querySelector("[data-submit]");
    btn.disabled = true; btn.textContent = "Sending…";
    var finish = function () { saveBooking(b); state.done = b; render(true); };
    if (b.demo) { setTimeout(finish, 400); return; }
    fetch("https://formspree.io/f/" + encodeURIComponent(B.formspreeId), {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: "New booking: " + b.serviceName + ", " + prettyDate(b.date, true) + " " + t12(b.start),
        _replyto: b.email,
        name: b.name, phone: b.phone, email: b.email,
        service: b.serviceName + " (" + b.duration + " min, " + money(b.price) + ")",
        barber: b.barberLabel,
        date: prettyDate(b.date, true),
        time: t12(b.start) + " – " + t12(b.end) + " Melbourne time",
        mobile_visit_address: b.address || "(client comes to the shop)",
        notes: b.notes || "-"
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      finish();
    }).catch(function () {
      btn.disabled = false; btn.textContent = "Confirm booking";
      showError("We couldn't send your booking just now. Please try again, or call us on " + esc(C.phone) + ".");
    });
  });
  function showError(msg) {
    var el = card.querySelector("[data-form-error]"); if (!el) return;
    el.innerHTML = msg; el.hidden = false; el.setAttribute("role", "alert");
  }

  /* ---------------- calendar links ---------------- */
  function icsStamp(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function icsEsc(s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n"); }
  function wireCalendar() {
    var b = state.done, start = shopToUTC(b.date, b.start), end = shopToUTC(b.date, b.end);
    var title = b.serviceName + " at " + C.shopName;
    var where = b.address || (C.address.line1 + ", " + C.address.line2);
    var desc = b.serviceName + " (" + b.duration + " min, " + money(b.price) + ") — " + b.barberLabel + ". Need to change it? Call " + C.phone + ".";
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Street Cuts//Booking//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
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
