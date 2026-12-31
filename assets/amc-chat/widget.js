/*!
 * Anthony Medical & Chiropractic Center: native appointment-request chat widget.
 * Replaces the Inception Quriobot "Natalie" widget. No third-party libraries.
 * Flow and copy replicated from the saved Quriobot flow (amc-quriobot-flow.json).
 * Include: <link rel="stylesheet" href="widget.css"> and <script src="widget.js" defer></script>
 */
(function () {
  "use strict";

  /* ======================================================================
   * CONFIG
   * ==================================================================== */

  // Local Ember Ops + GHL Worker: paste each clinic's HighLevel inbound webhook
  // URL as the value for its slug. Leave a value as "" to keep that clinic in
  // prototype mode (the payload is logged to the console and the visitor still
  // sees the confirmation). Never commit API keys here; inbound webhook URLs only.
  const LOCATION_WEBHOOKS = {
    "copperas-cove": "https://services.leadconnectorhq.com/hooks/RZotCXbZEKIVj4JcSzB9/webhook-trigger/152951af-b76d-5e5e-b41a-00d62af7f88d",
    "georgetown": "https://services.leadconnectorhq.com/hooks/MUgNJXFDI37JQpZpTpdS/webhook-trigger/1fa615e4-ec8a-5660-85c0-abbee44f6e59",
    "jarrell": "https://services.leadconnectorhq.com/hooks/SHV4XTWnUnmduWh52G1R/webhook-trigger/dafb42b4-4a82-50db-aa84-25571958d13a",
    "killeen": "https://services.leadconnectorhq.com/hooks/D3AT2bRo2MHoztDpBnij/webhook-trigger/62f98384-9989-5729-95bb-86d80a291704",
    "north-waco": "https://services.leadconnectorhq.com/hooks/vU5cyrX4SORsZ2rmClvB/webhook-trigger/19dac464-409c-5227-b264-2d3e4ab273eb",
    "round-rock": "https://services.leadconnectorhq.com/hooks/ioWHY709CfQ6zCZOWgIf/webhook-trigger/b506496f-dc8d-5028-9d74-8e41ee315b82",
    "taylor": "https://services.leadconnectorhq.com/hooks/y9bZSuwhMoo1pGfewZ43/webhook-trigger/e48ae5f7-c65a-5830-840f-a7f3c15f3d9d",
    "temple": "https://services.leadconnectorhq.com/hooks/xK0nD7qjPFwlYLNPNYpS/webhook-trigger/59b78112-004e-553e-8a4a-e5727a96abd2",
    "waco": "https://services.leadconnectorhq.com/hooks/3LcfZ77ab6tOLigOTzRt/webhook-trigger/e007753b-89b5-545f-bfdb-fbafdf706724",
    "west-georgetown": "https://services.leadconnectorhq.com/hooks/tpQkMet4Y9d2i5WnxmmP/webhook-trigger/44d157d6-507c-50b8-a97e-76e944b89771",
    "hewitt": "https://services.leadconnectorhq.com/hooks/7PVuIOHahZDdAMyFxhwe/webhook-trigger/bc9ee286-ae69-5115-bc38-829f0026d6ae",
    "pflugerville": "https://services.leadconnectorhq.com/hooks/AwwjOnDZvTMk7G8GAvmY/webhook-trigger/8c8764ca-145b-530e-9ad2-ddb0bfe3bec0"
  };

  const CONFIG = {
    teaserDelayMs: 1000,      // Quriobot auto-showed the teaser after 1000 ms
    typingMs: 450,            // short typing indicator before bot replies
    brandName: "Anthony Medical & Chiropractic Center",
    assistantName: "Natalie",
    source: "anthonychiro.com"
  };

  /* ======================================================================
   * FLOW COPY (exact text from the Quriobot flow)
   * ==================================================================== */

  const COPY = {
    teaserTitle: "Can I help you?",
    teaserButton: "How can we help?",
    greeting: [
      "Hi! \u{1F44B}\u{1F3FC} My name is Natalie and I'm your assistant here at Anthony Medical & Chiropractic Center.",
      "Please choose an option below to learn about us or request an appointment \u{1F447}\u{1F3FC}"
    ],
    optAppointment: "I'd like to request an appointment.",
    optOffers: "Tell me about your current special offers.",
    soundsGreat: "Sounds great!",
    offersIntro: "We are currently running a few special offers. \u{1F601}",
    offers: [
      { price: "$59", text: "Initial Consultation, Chiropractic Adjustment and 30-Minute Massage" },
      { price: "$89", text: "Initial Consultation, Chiropractic Adjustment and 1-Hour Massage" },
      { price: "$89", text: "Initial Consultation, Chiropractic Adjustment and Acupuncture Session" }
    ],
    offersNote: "Keep in mind that these specials are cash-priced packages. We accept most major health insurance and will verify your coverage at no cost to you.",
    scheduleAsk: "Would you like to schedule an appointment to take advantage of one of those awesome offers?",
    noThanks: [
      "No worries, feel free to check out our website and let us know if you have any questions at all.",
      "We look forward to hearing from you!"
    ],
    patientTypeAsk: "Are you a new or existing patient?",
    patientTypes: ["New Patient", "Existing Patient"],
    locationAsk: "Which of our 12 convenient locations are you interested in?",
    locationThanks: "Great, thanks!",
    nameIntro: "Next, I\u2019ll need some basic information...",
    firstNameAsk: "What is your first name?",
    firstNameThanks: "Awesome, thanks!",
    lastNameAsk: "And what is your last name?",
    dayAsk: "What day of the week usually works best for you?",
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    dayThanks: "Got it!",
    timeAsk: "Would you prefer a morning or afternoon appointment?",
    times: ["Morning", "Afternoon"],
    timeThanks: "Okay, that sounds good.",
    phoneIntro: "Now, we'll need to confirm the appointment request with you.",
    phoneAsk: "What is your phone number?",
    phonePlaceholder: "(000) 000-0000",
    emailAsk: "And how about an email address?",
    emailPlaceholder: "Your email address",
    review: [
      "Perfect, you\u2019re all set!",
      "You'll need to have your insurance card handy if you would like us to verify your benefits.",
      "We\u2019ll reach out shortly, please click on the button below to confirm your appointment request."
    ],
    submit: "Request Appointment"
  };

  // 12 Texas locations. The first 11 use the exact names and addresses from the Quriobot flow, in the same order.
  // Pflugerville (address verified on pflugerville.localember.com and the new AMC site) is inserted alphabetically.
  const LOCATIONS = [
    { slug: "copperas-cove", name: "Copperas Cove", street: "1856 Patriot Cir", cityLine: "Copperas Cove, TX 76522" },
    { slug: "georgetown", name: "Georgetown", street: "101 Cooperative Way #235", cityLine: "Georgetown, TX 78626" },
    { slug: "jarrell", name: "Jarrell", street: "531 Town Center Blvd", cityLine: "Jarrell, TX 76537" },
    { slug: "killeen", name: "Killeen", street: "900 W Central Texas Expressway", cityLine: "Killeen, TX 76541" },
    { slug: "north-waco", name: "North Waco", street: "1139 North Loop 340", cityLine: "Waco, TX 76705" },
    { slug: "pflugerville", name: "Pflugerville", street: "1009 W. Pecan St., Units 201 & 203", cityLine: "Pflugerville, TX 78660" },
    { slug: "round-rock", name: "Round Rock", street: "2201 Double Creek Dr #4001", cityLine: "Round Rock, TX 78664" },
    { slug: "taylor", name: "Taylor", street: "816 N Main St", cityLine: "Taylor, TX 76574" },
    { slug: "temple", name: "Temple", street: "61 North Kegley Road", cityLine: "Temple, TX 76502" },
    { slug: "waco", name: "Waco", street: "5000 W Waco Drive Suite B", cityLine: "Waco, TX 76710" },
    { slug: "west-georgetown", name: "West Georgetown", street: "4887 Williams Dr #103", cityLine: "Georgetown, TX 78633" },
    { slug: "hewitt", name: "Hewitt", street: "518 North Hewitt Drive", cityLine: "Hewitt, TX 76643" }
  ];

  /* ======================================================================
   * ICONS (inline SVG)
   * ==================================================================== */

  const ICON = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H8l-5 3 1.4-4.2A8 8 0 1 1 21 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01" stroke-width="2.6"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    restart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M9 15l2 2 4-4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  /* ======================================================================
   * STATE
   * ==================================================================== */

  const state = {
    open: false,
    started: false,
    step: "greeting",
    path: null,            // "appointment" | "offers"
    scheduleOffers: null,  // true | false | null
    patientType: "",       // "New Patient" | "Existing Patient"
    location: null,
    firstName: "",
    lastName: "",
    day: "",
    timeOfDay: "",
    phone: "",
    email: "",
    smsInformational: false,
    smsPromotional: false,
    submitted: false,
    log: [],               // rendered transcript entries
    history: []            // snapshots for Back
  };

  let root, panel, logEl, liveEl, launcher, teaser, backBtn, lastFocus = null;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ======================================================================
   * HELPERS
   * ==================================================================== */

  function el(tag, cls, attrs) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (const k in attrs) {
      if (k === "html") n.innerHTML = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    return n;
  }

  function announce(text) {
    if (!liveEl) return;
    liveEl.textContent = "";
    window.setTimeout(function () { liveEl.textContent = text; }, 30);
  }

  function snapshot() {
    state.history.push(JSON.stringify({
      step: state.step, path: state.path, scheduleOffers: state.scheduleOffers, patientType: state.patientType, location: state.location,
      firstName: state.firstName, lastName: state.lastName, day: state.day, timeOfDay: state.timeOfDay,
      phone: state.phone, email: state.email, smsInformational: state.smsInformational, smsPromotional: state.smsPromotional, submitted: state.submitted, log: state.log
    }));
    updateBack();
  }

  function updateBack() {
    if (backBtn) backBtn.disabled = state.history.length === 0;
  }

  function scrollLog(toEntry) {
    window.requestAnimationFrame(function () {
      if (toEntry) {
        const top = toEntry.offsetTop - logEl.offsetTop - 8;
        logEl.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
      } else {
        logEl.scrollTop = logEl.scrollHeight;
      }
    });
  }

  /* ======================================================================
   * TRANSCRIPT RENDERING
   * ==================================================================== */

  function botEntry(lines) { return { kind: "bot", lines: lines }; }
  function userEntry(text) { return { kind: "user", text: text }; }

  function renderLog(animateFrom) {
    logEl.textContent = "";
    if (state.step === "done") return;
    state.log.forEach(function (entry, i) {
      const animate = animateFrom != null && i >= animateFrom;
      if (entry.kind === "bot") {
        const row = el("div", "amcw-row bot" + (animate ? " amcw-anim" : ""));
        row.appendChild(el("span", "amcw-mini", { "aria-hidden": "true", text: "N" }));
        const b = el("div", "amcw-bubble");
        entry.lines.forEach(function (t) { b.appendChild(el("p", "", { text: t })); });
        row.appendChild(b);
        logEl.appendChild(row);
        if (entry.lines[0] === COPY.offersIntro) {
          const ob = el("div", "amcw-block amcw-offers-inline");
          ob.appendChild(offerList());
          logEl.appendChild(ob);
        }
      } else if (entry.kind === "user") {
        const row = el("div", "amcw-row user" + (animate ? " amcw-anim" : ""));
        row.appendChild(el("div", "amcw-bubble", { text: entry.text }));
        logEl.appendChild(row);
      }
    });
  }

  function clearBlock() {
    // Only remove the interactive step controls, the confirmation card and the typing
    // indicator. Transcript content such as the inline special-offer cards
    // (.amcw-offers-inline) must stay, including when the log is re-rendered after Back.
    logEl.querySelectorAll(".amcw-block:not(.amcw-offers-inline), .amcw-done, .amcw-typing-row").forEach(function (n) { n.remove(); });
  }

  /* ======================================================================
   * STEP DEFINITIONS
   * ==================================================================== */

  const PROGRESS = { greeting: 5, offers: 20, schedule: 30, offersEnd: 100, patientType: 35, location: 40, firstName: 50, lastName: 58, day: 66, time: 74, phone: 82, email: 90, review: 96, done: 100, noThanksDone: 100 };

  function setProgress() {
    const bar = root.querySelector(".amcw-progress span");
    if (bar) bar.style.width = (PROGRESS[state.step] || 0) + "%";
  }

  function focusFirst(container) {
    const f = container.querySelector("input, button:not([disabled])");
    if (f) f.focus({ preventScroll: true });
  }

  function renderStep(opts) {
    opts = opts || {};
    clearBlock();
    setProgress();
    const step = state.step;
    let block = null;
    let anchor = null;

    if (step === "greeting") block = choicesBlock([
      { label: COPY.optAppointment, icon: ICON.calendar, value: "appointment" },
      { label: COPY.optOffers, icon: ICON.tag, value: "offers" }
    ], onGreetingChoice);
    else if (step === "offers" || step === "schedule") block = step === "offers" ? offersPendingBlock() : offersBlock();
    else if (step === "offersEnd") block = endBlock();
    else if (step === "patientType") block = chipsBlock(COPY.patientTypes, "New or existing patient", onPatientType);
    else if (step === "location") { block = locationsBlock(); anchor = "question"; }
    else if (step === "firstName") block = inputBlock({ id: "amcw-first", label: "First name", autocomplete: "given-name", placeholder: "Type here", value: state.firstName, validate: validateName("first name") }, function (v) {
      state.firstName = v; snapshot(); state.log.push(userEntry(v), botEntry([COPY.firstNameThanks]), botEntry([COPY.lastNameAsk])); state.step = "lastName"; advance();
    });
    else if (step === "lastName") block = inputBlock({ id: "amcw-last", label: "Last name", autocomplete: "family-name", placeholder: "Type here", value: state.lastName, validate: validateName("last name") }, function (v) {
      state.lastName = v; snapshot(); state.log.push(userEntry(v), botEntry([COPY.dayAsk])); state.step = "day"; advance();
    });
    else if (step === "day") block = chipsBlock(COPY.days, "Preferred day", function (d) {
      state.day = d; snapshot(); state.log.push(userEntry(d), botEntry([COPY.dayThanks]), botEntry([COPY.timeAsk])); state.step = "time"; advance();
    });
    else if (step === "time") block = chipsBlock(COPY.times, "Preferred time of day", function (t) {
      state.timeOfDay = t; snapshot(); state.log.push(userEntry(t), botEntry([COPY.timeThanks]), botEntry([COPY.phoneIntro, COPY.phoneAsk])); state.step = "phone"; advance();
    });
    else if (step === "phone") {
      block = inputBlock({ id: "amcw-phone", label: "Phone number", type: "tel", inputmode: "tel", autocomplete: "tel", placeholder: COPY.phonePlaceholder, value: state.phone, validate: validatePhone }, function (v) {
        var infoBox = block.querySelector('input[name="sms_consent_informational"]');
        var promoBox = block.querySelector('input[name="sms_consent_promotional"]');
        state.smsInformational = !!(infoBox && infoBox.checked);
        state.smsPromotional = !!(promoBox && promoBox.checked);
        state.phone = formatPhone(v); snapshot(); state.log.push(userEntry(state.phone), botEntry([COPY.emailAsk])); state.step = "email"; advance();
      });
      block.appendChild(consentBlock());
    }
    else if (step === "email") block = inputBlock({ id: "amcw-email", label: "Email address", type: "email", inputmode: "email", autocomplete: "email", placeholder: COPY.emailPlaceholder, value: state.email, validate: validateEmail }, function (v) {
      state.email = v; snapshot(); state.log.push(userEntry(v), botEntry(COPY.review)); state.step = "review"; advance();
    });
    else if (step === "review") { block = reviewBlock(); anchor = true; }
    else if (step === "done") { block = doneBlock(); anchor = true; }

    if (block) logEl.appendChild(block);

    if (opts.focus !== false && block) focusFirst(block);
    if (anchor === "question" && block) {
      let q = block.previousElementSibling;
      // Also keep the visitor's preceding answer (for example "New Patient") fully in view,
      // so it is not left clipped at the top edge of the log.
      if (q && q.previousElementSibling && q.previousElementSibling.classList.contains("user")) q = q.previousElementSibling;
      if (q && (q.classList.contains("bot") || q.classList.contains("user"))) scrollLog(q); else scrollLog();
    } else if (step === "done" && block) {
      window.requestAnimationFrame(function () { logEl.scrollTop = logEl.scrollHeight; });
    } else if (anchor && block) scrollLog(block.previousElementSibling && block.previousElementSibling.classList.contains("bot") ? block.previousElementSibling : block);
    else scrollLog();
  }

  // Adds a typing indicator, then re-renders the log with the new entries.
  function advance() {
    const from = logEl.children.length;
    clearBlock();
    renderLog(null);
    const delay = reduceMotion ? 0 : CONFIG.typingMs;
    if (delay) {
      const row = el("div", "amcw-row bot amcw-typing-row", { "aria-hidden": "true" });
      row.appendChild(el("span", "amcw-mini", { text: "N" }));
      row.appendChild(el("div", "amcw-bubble", { html: '<span class="amcw-typing"><i></i><i></i><i></i></span>' }));
      logEl.appendChild(row);
      scrollLog();
    }
    window.setTimeout(function () {
      if (state.step === "offers") {
        // Quriobot followed the offers with the cash/insurance note and the schedule question automatically.
        state.log.push(botEntry([COPY.offersNote]), botEntry([COPY.scheduleAsk]));
        state.step = "schedule";
      }
      renderLog(from);
      renderStep();
      const lastBot = lastBotLines();
      if (lastBot) announce(lastBot);
    }, delay);
  }

  function lastBotLines() {
    for (let i = state.log.length - 1; i >= 0; i--) if (state.log[i].kind === "bot") return state.log[i].lines.join(" ");
    return "";
  }

  /* ---------- Block builders ---------- */

  function choicesBlock(items, onPick) {
    const block = el("div", "amcw-block");
    const list = el("div", "amcw-choices", { role: "group", "aria-label": "Choose an option" });
    items.forEach(function (it) {
      const b = el("button", "amcw-choice", { type: "button" });
      b.appendChild(el("span", "amcw-ico", { html: it.icon, "aria-hidden": "true" }));
      b.appendChild(el("span", "", { text: it.label }));
      b.appendChild(el("span", "amcw-arrow", { html: ICON.arrow, "aria-hidden": "true" }));
      b.addEventListener("click", function () { onPick(it.value, it.label); });
      list.appendChild(b);
    });
    block.appendChild(list);
    return block;
  }

  function chipsBlock(labels, groupLabel, onPick, primaryFirst) {
    const block = el("div", "amcw-block");
    const list = el("div", "amcw-choices chips", { role: "group", "aria-label": groupLabel });
    labels.forEach(function (label, i) {
      const b = el("button", "amcw-chip" + (primaryFirst && i === 0 ? " primary" : ""), { type: "button", text: label });
      b.addEventListener("click", function () { onPick(label); });
      list.appendChild(b);
    });
    block.appendChild(list);
    return block;
  }

  function offersPendingBlock() {
    return null;
  }

  function offerList() {
    const ul = el("ul", "amcw-offers", { "aria-label": "Current special offers" });
    COPY.offers.forEach(function (o) {
      const li = el("li", "amcw-offer");
      li.appendChild(el("span", "amcw-price", { text: o.price }));
      li.appendChild(el("span", "amcw-offer-text", { text: o.text }));
      ul.appendChild(li);
    });
    return ul;
  }

  function offersBlock() {
    const block = el("div", "amcw-block");
    const chips = chipsBlock(["Yes", "No"], "Schedule an appointment?", onScheduleChoice, true);
    block.appendChild(chips.firstChild);
    return block;
  }

  function endBlock() {
    const block = el("div", "amcw-block");
    const row = el("div", "amcw-choices chips");
    const again = el("button", "amcw-chip", { type: "button", text: "Start over" });
    again.addEventListener("click", restart);
    const close = el("button", "amcw-chip", { type: "button", text: "Close chat" });
    close.addEventListener("click", function () { closePanel(); });
    row.appendChild(again); row.appendChild(close);
    block.appendChild(row);
    return block;
  }

  function locationsBlock() {
    const block = el("div", "amcw-block");
    const search = el("div", "amcw-search");
    search.innerHTML = ICON.search;
    const input = el("input", "", { type: "search", id: "amcw-loc-search", placeholder: "Search by city or address", autocomplete: "off", "aria-label": "Search locations by city or address", "aria-controls": "amcw-loc-list" });
    search.appendChild(input);
    const count = el("p", "amcw-count", { "aria-live": "polite" });
    const ul = el("ul", "amcw-locs", { id: "amcw-loc-list", "aria-label": "Locations" });
    const empty = el("p", "amcw-empty", { text: "No locations match that search.", hidden: "" });
    block.appendChild(search); block.appendChild(count); block.appendChild(ul); block.appendChild(empty);

    function draw(q) {
      q = (q || "").trim().toLowerCase();
      ul.textContent = "";
      const matches = LOCATIONS.filter(function (l) {
        return !q || (l.name + " " + l.street + " " + l.cityLine).toLowerCase().indexOf(q) !== -1;
      });
      matches.forEach(function (l) {
        const li = el("li");
        const b = el("button", "amcw-loc", { type: "button", "data-slug": l.slug });
        b.setAttribute("aria-label", l.name + ", " + l.street + ", " + l.cityLine);
        b.appendChild(el("span", "amcw-pin", { html: ICON.pin, "aria-hidden": "true" }));
        const t = el("span", "amcw-loc-text");
        t.appendChild(el("strong", "", { text: l.name }));
        t.appendChild(el("span", "", { text: l.street }));
        t.appendChild(el("span", "", { text: l.cityLine }));
        b.appendChild(t);
        b.appendChild(el("span", "amcw-arrow", { html: ICON.arrow, "aria-hidden": "true" }));
        b.addEventListener("click", function () { onLocation(l); });
        li.appendChild(b);
        ul.appendChild(li);
      });
      empty.hidden = matches.length !== 0;
      count.textContent = matches.length + (matches.length === 1 ? " location" : " locations");
    }
    input.addEventListener("input", function () { draw(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { const f = ul.querySelector("button"); if (f) { e.preventDefault(); f.focus(); } }
      if (e.key === "Enter") { const f = ul.querySelector("button"); if (f) { e.preventDefault(); f.click(); } }
    });
    ul.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const btns = Array.prototype.slice.call(ul.querySelectorAll("button"));
      const i = btns.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      const n = e.key === "ArrowDown" ? Math.min(btns.length - 1, i + 1) : i - 1;
      if (n < 0) input.focus(); else btns[n].focus();
    });
    draw("");
    return block;
  }

  function inputBlock(cfg, onSubmit) {
    const block = el("div", "amcw-block");
    const form = el("form", "amcw-form", { novalidate: "" });
    const label = el("label", "amcw-sr", { for: cfg.id, text: cfg.label });
    const input = el("input", "", { id: cfg.id, type: cfg.type || "text", placeholder: cfg.placeholder, autocomplete: cfg.autocomplete || "off", "aria-describedby": cfg.id + "-err" });
    if (cfg.inputmode) input.setAttribute("inputmode", cfg.inputmode);
    input.value = cfg.value || "";
    const send = el("button", "amcw-send", { type: "submit", "aria-label": "Send " + cfg.label.toLowerCase(), html: ICON.send });
    const err = el("p", "amcw-err", { id: cfg.id + "-err", role: "alert" });
    form.appendChild(label); form.appendChild(input); form.appendChild(send);
    block.appendChild(form); block.appendChild(err);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const v = input.value.trim().replace(/\s+/g, " ");
      const msg = cfg.validate(v);
      if (msg) { err.textContent = msg; input.setAttribute("aria-invalid", "true"); input.focus(); return; }
      err.textContent = ""; input.removeAttribute("aria-invalid");
      onSubmit(v);
    });
    input.addEventListener("input", function () { if (err.textContent) { err.textContent = ""; input.removeAttribute("aria-invalid"); } });
    return block;
  }

  function summaryList(includeContact) {
    const dl = el("dl", "amcw-summary");
    const l = state.location;
    const rows = [["Patient type", state.patientType], ["Location", l ? l.name : ""]];
    if (l) rows.push(["Address", l.street + ", " + l.cityLine]);
    rows.push(["Name", (state.firstName + " " + state.lastName).trim()]);
    rows.push(["Preferred day", state.day]);
    rows.push(["Time of day", state.timeOfDay]);
    if (includeContact) { rows.push(["Phone", state.phone]); rows.push(["Email", state.email]); }
    rows.forEach(function (r) {
      const d = el("div");
      d.appendChild(el("dt", "", { text: r[0] }));
      d.appendChild(el("dd", "", { text: r[1] }));
      dl.appendChild(d);
    });
    return dl;
  }

  function reviewBlock() {
    const block = el("div", "amcw-block");
    block.appendChild(summaryList(true));
    const btn = el("button", "amcw-primary", { type: "button" });
    btn.appendChild(el("span", "", { text: COPY.submit }));
    btn.addEventListener("click", function () { submitRequest(btn); });
    block.appendChild(btn);
    const err = el("p", "amcw-err", { role: "alert", id: "amcw-submit-err" });
    block.appendChild(err);
    return block;
  }

  function doneBlock() {
    const done = el("div", "amcw-done", { tabindex: "-1" });
    done.appendChild(el("div", "amcw-done-ico", { html: ICON.check, "aria-hidden": "true" }));
    done.appendChild(el("h3", "", { text: "Thank you, " + state.firstName + "! Your appointment request was sent." }));
    done.appendChild(summaryList(false));
    const row = el("div", "amcw-choices chips", { style: "justify-content:center" });
    const close = el("button", "amcw-secondary", { type: "button", text: "Close chat" });
    close.addEventListener("click", function () { closePanel(); });
    row.appendChild(close);
    done.appendChild(row);
    return done;
  }

  /* ---------- Validation ---------- */

  function validateName(which) {
    return function (v) {
      if (!v) return "Please enter your " + which + ".";
      if (v.length < 2) return "Please enter your full " + which + ".";
      if (!/[A-Za-z\u00C0-\u024F]/.test(v)) return "Please enter your " + which + " using letters.";
      return "";
    };
  }
  function digits(v) { return v.replace(/\D/g, ""); }
  function validatePhone(v) {
    if (!v) return "Please enter your phone number.";
    let d = digits(v);
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    if (d.length !== 10) return "Please enter a 10-digit phone number";
    return "";
  }
  function formatPhone(v) {
    let d = digits(v);
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }
  function validateEmail(v) {
    if (!v) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Please enter a valid email address";
    return "";
  }

  /* ======================================================================
   * CHOICE HANDLERS
   * ==================================================================== */

  function onGreetingChoice(value, label) {
    state.path = value;
    snapshot();
    state.log.push(userEntry(label));
    if (value === "appointment") {
      state.log.push(botEntry([COPY.soundsGreat]), botEntry([COPY.patientTypeAsk]));
      state.step = "patientType";
    } else {
      state.log.push(botEntry([COPY.offersIntro]));
      state.step = "offers";
    }
    advance();
  }

  function onScheduleChoice(answer) {
    snapshot();
    state.log.push(userEntry(answer));
    if (answer === "Yes") {
      state.scheduleOffers = true;
      state.log.push(botEntry([COPY.soundsGreat]), botEntry([COPY.patientTypeAsk]));
      state.step = "patientType";
    } else {
      state.scheduleOffers = false;
      state.log.push(botEntry(COPY.noThanks));
      state.step = "offersEnd";
    }
    advance();
  }

  function onPatientType(type) {
    snapshot();
    state.patientType = type;
    state.log.push(userEntry(type), botEntry([COPY.locationAsk]));
    state.step = "location";
    advance();
  }

  function onLocation(l) {
    state.location = l;
    snapshot();
    state.log.push(userEntry(l.name), botEntry([COPY.locationThanks]), botEntry([COPY.nameIntro, COPY.firstNameAsk]));
    state.step = "firstName";
    advance();
  }

  /* ======================================================================
   * SUBMIT
   * ==================================================================== */

  function consentDisplayName() {
    var loc = null;
    if (typeof siteClinic === "function") loc = siteClinic();
    if (!loc) loc = state.location;
    if (!loc || !loc.name) return "Anthony Medical & Chiropractic Center";
    if (loc.slug === "pflugerville") return "Anthony Medical & Chiropractic Center - Pflugerville (Waco Integrated Medical)";
    if (loc.slug === "georgetown") return "Anthony Medical & Chiropractic Center - Georgetown";
    return "Anthony Medical & Chiropractic Center - " + loc.name;
  }

  function consentSentence(lead) {
    const span = el("span");
    span.appendChild(document.createTextNode(lead));
    span.appendChild(el("span", "consent-who", { text: consentDisplayName() }));
    span.appendChild(document.createTextNode(" at the mobile number provided. Message frequency varies. Msg & data rates may apply. Reply HELP for help or STOP to opt out. Consent is not a condition of care or purchase."));
    return span;
  }

  function consentBlock() {
    const wrap = el("div", "amcw-consent");
    function box(name, lead, on) {
      const lab = el("label");
      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = name;
      input.value = "Yes";
      input.checked = !!on;
      input.addEventListener("change", function () {
        if (name === "sms_consent_informational") state.smsInformational = input.checked;
        else state.smsPromotional = input.checked;
      });
      lab.appendChild(input);
      lab.appendChild(consentSentence(lead));
      return lab;
    }
    wrap.appendChild(box("sms_consent_informational", "By checking this box, I agree to receive informational and customer-care text messages (appointment reminders, office updates, and inquiry responses) from ", state.smsInformational));
    wrap.appendChild(box("sms_consent_promotional", "By checking this box, I agree to receive promotional and marketing text messages (special offers and wellness promotions) from ", state.smsPromotional));
    const p = el("p");
    p.appendChild(document.createTextNode("View our "));
    p.appendChild(el("a", "", { href: "/privacy-policy/", text: "Privacy Policy" }));
    p.appendChild(document.createTextNode(" and "));
    p.appendChild(el("a", "", { href: "/terms-service/", text: "SMS Terms & Conditions" }));
    p.appendChild(document.createTextNode("."));
    wrap.appendChild(p);
    return wrap;
  }

  function buildPayload() {
    const l = state.location || {};
    return {
      patient_type: state.patientType,          // "New Patient" or "Existing Patient"
      path: state.path === "offers" ? "special_offers" : "appointment",
      offer: "",                                // offers are shown as information; the flow does not ask which one
      viewed_special_offers: state.path === "offers",
      location_slug: l.slug || "",
      location_name: l.name || "",
      location_address: l ? l.street + ", " + l.cityLine : "",
      location_street: l.street || "",
      location_city_state_zip: l.cityLine || "",
      first_name: state.firstName,
      last_name: state.lastName,
      full_name: (state.firstName + " " + state.lastName).trim(),
      preferred_day: state.day,
      time_of_day: state.timeOfDay,
      phone: state.phone,
      email: state.email,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      source: CONFIG.source,
      sms_consent_informational: state.smsInformational ? "Yes" : "No",
      sms_consent_promotional: state.smsPromotional ? "Yes" : "No"
    };
  }

  function submitRequest(btn) {
    if (state.submitted) return;
    const payload = buildPayload();
    const slug = payload.location_slug;
    const url = LOCATION_WEBHOOKS[slug] || "";
    const errEl = logEl.querySelector("#amcw-submit-err");
    btn.disabled = true;

    function finish() {
      state.submitted = true;
      state.step = "done";
      renderLog(null);
      renderStep();
      announce("Thank you, " + state.firstName + ". Your appointment request was sent. We will reach out shortly to confirm your appointment.");
    }

    if (!url) {
      console.info("[AMC chat widget] Prototype mode: no webhook configured for location '" + slug + "'. Payload that would be sent:", payload);
      window.setTimeout(finish, reduceMotion ? 0 : 350);
      return;
    }

    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      finish();
      if (typeof window.gtag === "function") {
        window.gtag("event", "chat_lead_submit", { clinic_location: slug });
      }
    }).catch(function (err) {
      console.error("[AMC chat widget] Submit failed:", err);
      btn.disabled = false;
      if (errEl) errEl.textContent = "Sorry, that did not go through. Please try again, or call the office.";
    });
  }

  /* ======================================================================
   * BACK / RESTART
   * ==================================================================== */

  function goBack() {
    if (!state.history.length) return;
    const snap = JSON.parse(state.history.pop());
    Object.keys(snap).forEach(function (k) { state[k] = snap[k]; });
    updateBack();
    renderLog(null);
    renderStep();
    announce("Went back.");
  }

  function restart() {
    state.history = [];
    state.path = null; state.scheduleOffers = null; state.patientType = ""; state.location = null;
    state.firstName = ""; state.lastName = ""; state.day = ""; state.timeOfDay = ""; state.phone = ""; state.email = "";
    state.smsInformational = false; state.smsPromotional = false;
    state.submitted = false;
    state.log = [botEntry(COPY.greeting)];
    state.step = "greeting";
    updateBack();
    renderLog(0);
    renderStep();
    announce("Chat restarted. " + COPY.greeting.join(" "));
  }

  /* ======================================================================
   * OPEN / CLOSE
   * ==================================================================== */

  function openPanel() {
    if (state.open) return;
    state.open = true;
    lastFocus = document.activeElement;
    hideTeaser(false);
    panel.hidden = false;
    panel.classList.remove("is-closing");
    root.classList.add("is-open");
    launcher.setAttribute("aria-expanded", "true");
    launcher.setAttribute("aria-label", "Close chat");
    launcher.innerHTML = ICON.close;
    if (!state.started) {
      state.started = true;
      state.log = [botEntry(COPY.greeting)];
      state.step = "greeting";
      renderLog(0);
      renderStep({ focus: false });
    }
    const closeBtn = panel.querySelector(".amcw-close");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closePanel() {
    if (!state.open) return;
    state.open = false;
    const done = function () {
      panel.hidden = true;
      panel.classList.remove("is-closing");
    };
    if (reduceMotion) done(); else { panel.classList.add("is-closing"); window.setTimeout(done, 180); }
    root.classList.remove("is-open");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-label", "Open chat. " + CONFIG.assistantName + " can help you request an appointment.");
    launcher.innerHTML = ICON.chat;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus) && lastFocus !== document.body) lastFocus.focus({ preventScroll: true });
    else launcher.focus({ preventScroll: true });
  }

  function hideTeaser(remember) {
    if (teaser) teaser.hidden = true;
    if (remember) { try { sessionStorage.setItem("amcw-teaser-dismissed", "1"); } catch (e) {} }
  }

  function trapFocus(e) {
    if (e.key !== "Tab" || !state.open) return;
    const f = Array.prototype.filter.call(panel.querySelectorAll("button:not([disabled]), input, [href], [tabindex]:not([tabindex='-1'])"), function (n) { return n.offsetParent !== null; });
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ======================================================================
   * BUILD DOM
   * ==================================================================== */

  function build() {
    root = el("div", "amcw-root");

    panel = el("div", "amcw-panel", { role: "dialog", "aria-modal": "false", "aria-labelledby": "amcw-title", hidden: "" });

    const header = el("div", "amcw-header");
    backBtn = el("button", "amcw-hbtn amcw-back", { type: "button", "aria-label": "Go back to the previous question", html: ICON.back, disabled: "" });
    backBtn.addEventListener("click", goBack);
    header.appendChild(backBtn);
    header.appendChild(el("span", "amcw-avatar", { "aria-hidden": "true", text: "N" }));
    const id = el("div", "amcw-id");
    id.appendChild(el("strong", "", { id: "amcw-title", text: CONFIG.assistantName }));
    id.appendChild(el("span", "", { text: CONFIG.brandName }));
    header.appendChild(id);
    const restartBtn = el("button", "amcw-hbtn amcw-restart", { type: "button", "aria-label": "Restart chat", title: "Restart chat", html: ICON.restart });
    restartBtn.addEventListener("click", restart);
    header.appendChild(restartBtn);
    const closeBtn = el("button", "amcw-hbtn amcw-close", { type: "button", "aria-label": "Close chat", html: ICON.close });
    closeBtn.addEventListener("click", function () { closePanel(); });
    header.appendChild(closeBtn);
    panel.appendChild(header);

    const prog = el("div", "amcw-progress", { "aria-hidden": "true" });
    prog.appendChild(el("span"));
    panel.appendChild(prog);

    logEl = el("div", "amcw-log", { role: "log", "aria-live": "polite", "aria-relevant": "additions", "aria-label": "Conversation with " + CONFIG.assistantName });
    panel.appendChild(logEl);

    liveEl = el("div", "amcw-sr", { "aria-live": "polite", role: "status" });
    panel.appendChild(liveEl);

    const footer = el("div", "amcw-footer");
    footer.innerHTML = ICON.lock;
    footer.appendChild(el("span", "", { text: "Appointment requests go directly to your chosen clinic." }));
    panel.appendChild(footer);

    root.appendChild(panel);

    const wrap = el("div", "amcw-launcher-wrap");
    teaser = el("div", "amcw-teaser", { hidden: "" });
    const tMain = el("button", "amcw-teaser-main", { type: "button" });
    tMain.appendChild(el("span", "amcw-teaser-avatar", { "aria-hidden": "true", text: "N" }));
    const tt = el("span", "amcw-teaser-text");
    tt.appendChild(el("strong", "", { text: COPY.teaserTitle }));
    tt.appendChild(el("span", "", { text: COPY.teaserButton }));
    tMain.appendChild(tt);
    tMain.addEventListener("click", openPanel);
    teaser.appendChild(tMain);
    const tClose = el("button", "amcw-teaser-close", { type: "button", "aria-label": "Dismiss message", html: ICON.close });
    tClose.addEventListener("click", function () { hideTeaser(true); launcher.focus({ preventScroll: true }); });
    teaser.appendChild(tClose);
    wrap.appendChild(teaser);

    launcher = el("button", "amcw-launcher", { type: "button", "aria-expanded": "false", "aria-haspopup": "dialog", "aria-label": "Open chat. " + CONFIG.assistantName + " can help you request an appointment.", html: ICON.chat });
    launcher.addEventListener("click", function () { state.open ? closePanel() : openPanel(); });
    wrap.appendChild(launcher);
    root.appendChild(wrap);

    document.body.appendChild(root);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && state.open) { e.preventDefault(); closePanel(); }
      trapFocus(e);
    });

    let dismissed = false;
    try { dismissed = sessionStorage.getItem("amcw-teaser-dismissed") === "1"; } catch (e) {}
    if (!dismissed) window.setTimeout(function () { if (!state.open && !(window.matchMedia && window.matchMedia("(max-width: 390px)").matches)) teaser.hidden = false; }, CONFIG.teaserDelayMs);
  }

  // Public API for testing or host-page buttons.
  window.AMCChatWidget = {
    open: function () { openPanel(); },
    close: function () { closePanel(); },
    restart: function () { restart(); },
    getPayload: buildPayload,
    webhooks: LOCATION_WEBHOOKS,
    locations: LOCATIONS
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
