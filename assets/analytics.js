/*!
 * Anthony Medical & Chiropractic Center: shared GA4 analytics (all AMC sites).
 *
 * MEASUREMENT ID PLACEHOLDER: G-XXXXXXXXXX
 * The AMC GA4 property does not exist yet. While the ID below is the placeholder,
 * the Google tag library (gtag.js) is NOT loaded and nothing is sent to Google.
 * Events are still pushed to window.dataLayer, so they can be checked with a stub.
 * To turn tracking on, replace G-XXXXXXXXXX below with the real AMC GA4 measurement ID.
 *
 * Healthcare privacy: Google signals and ad personalization signals are off.
 * No PHI (names, phones, emails, dates of birth, insurance, message text) is put in
 * any event parameter. Only the clinic, the clinic's public phone number, where the
 * link sits on the page, the booking type, and the form's button label are sent.
 *
 * Events:
 *   phone_call_click       click on a tel: link
 *   book_appointment_click click on a TrackStat link (clinic.patienthealthcenters.org)
 *   generate_lead          fired by assets/lead-form.js only after the HighLevel webhook returns OK
 *   chat_lead_submit       fired by assets/amc-chat/widget.js only after the HighLevel webhook returns OK
 */
(function () {
  "use strict";

  var MEASUREMENT_ID = "G-XXXXXXXXXX"; // PLACEHOLDER: replace with the AMC GA4 measurement ID
  var PLACEHOLDER = "G-XXXXXXXXXX";

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (typeof window.gtag !== "function") window.gtag = gtag;

  var CLINICS = {
    "copperascove": "copperas-cove",
    "georgetown": "georgetown",
    "westgeorgetown": "west-georgetown",
    "hewitt": "hewitt",
    "jarrell": "jarrell",
    "killeen": "killeen",
    "northwaco": "north-waco",
    "pflugerville": "pflugerville",
    "roundrock": "round-rock",
    "taylor": "taylor",
    "temple": "temple",
    "waco": "waco"
  };

  function clinicLocation() {
    var host = (location.hostname || "").toLowerCase();
    var m = host.match(/^(?:www\.)?([a-z]+)\.anthonychiro\.com$/);
    if (m && CLINICS[m[1]]) return CLINICS[m[1]];
    if (host === "pflugerville.localember.com") return "pflugerville";
    var p = (location.pathname || "").match(/^\/(amc-([a-z]+)-design-preview)\//);
    if (p && CLINICS[p[2]]) return CLINICS[p[2]];
    return "main";
  }

  window.gtag("js", new Date());
  window.gtag("set", "allow_ad_personalization_signals", false);
  window.gtag("config", MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false
  });

  if (MEASUREMENT_ID !== PLACEHOLDER) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(s);
  }

  function linkArea(a) {
    if (a.closest(".scta")) return "sticky_bar";
    if (a.closest("header, .hdr")) return "header";
    if (a.closest("footer")) return "footer";
    if (a.closest(".hero, .phero")) return "hero";
    return "body";
  }

  function formatPhone(href) {
    var d = String(href || "").replace(/^tel:/i, "").replace(/\D/g, "");
    if (d.length === 11 && d.charAt(0) === "1") d = d.slice(1);
    if (d.length !== 10) return "";
    return "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6);
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var a = t.closest("a[href], a[data-href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    var target = href || a.getAttribute("data-href") || "";
    if (/^tel:/i.test(href)) {
      window.gtag("event", "phone_call_click", {
        clinic_location: clinicLocation(),
        phone_number: formatPhone(href),
        link_location: linkArea(a)
      });
      return;
    }
    if (/patienthealthcenters\.org/i.test(target)) {
      var type = /\/schedule/i.test(target) ? "existing_patient" : (/\/book/i.test(target) ? "new_patient" : "unknown");
      window.gtag("event", "book_appointment_click", {
        clinic_location: clinicLocation(),
        booking_type: type,
        link_location: linkArea(a)
      });
    }
  }, true);

  window.AMCAnalytics = { clinicLocation: clinicLocation, measurementId: MEASUREMENT_ID };
})();
