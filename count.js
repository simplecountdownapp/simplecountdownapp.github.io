// Counts this visit: the page, where it came from, the country and the kind of device. No cookie, nothing stored on the device,
// no ID. What is counted: https://simplecountapp.com/privacy/#website
// Source: simple-count/tools/site-visits (edit it there; store_link.py copies it into the site).
(function () {
  var me = document.currentScript, page = me && me.getAttribute("data-page");
  if (!page || !navigator.sendBeacon || navigator.webdriver) return;
  // github.io forwards its pages here (2 Dec 2026) and sets scForward: the visit is counted after the forward.
  if (window.scForward) return;
  if (location.hostname !== "simplecountapp.com" && location.hostname !== "simplecountdownapp.github.io") return;
  var utm = /[?&]utm_source=([A-Za-z0-9._-]{1,40})/.exec(location.search);
  // A visit forwarded from github.io brings the referrer it had there as #via=<host> ("-" = none; ?via= until 22 Dec 2026); the page's first
  // line (store_link.forward) takes it out of the address at once and leaves it in window.scVia.
  var from = window.scVia ? [0, window.scVia] : /^[a-z-]+:\/\/([^\/:?#]+)/i.exec(document.referrer);
  // Only the kind of device (4 Dec 2026). iPadOS Safari calls itself a Mac: a touch screen tells them apart.
  var ua = navigator.userAgent, dev = /iPhone|iPod/.test(ua) ? "iphone"
    : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "ipad"
    : /Android/.test(ua) ? "android" : "computer";
  function send(kind) {
    navigator.sendBeacon("https://visits.simplecountapp.com/v",
      JSON.stringify({ p: page, k: kind, r: from ? from[1] : "", u: utm ? utm[1] : "", d: dev }));
  }
  // A reload or the back button is not a new visit; a page loaded in the background counts once it is seen.
  var nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
  if (!nav || nav.type === "navigate" || nav.type === "prerender") {
    if (document.visibilityState === "visible") send("view");
    else document.addEventListener("visibilitychange", function seen() {
      if (document.visibilityState !== "visible") return;
      document.removeEventListener("visibilitychange", seen);
      send("view");
    });
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="https://apps.apple.com/"]');
    if (a && a.href.indexOf("id6761277550") > 0) send("tap");
  }, true);
})();
