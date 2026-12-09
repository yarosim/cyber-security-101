/* First-party attribution. Reads utm_* and document.referrer into sessionStorage
   and copies them into hidden form fields named utm and source. No cookies. */
(function () {
  var KEY = "cs101_attr";

  function readStore() {
    try {
      var parsed = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (!parsed || typeof parsed !== "object") return { utm: {}, referrer: "" };
      if (!parsed.utm || typeof parsed.utm !== "object") parsed.utm = {};
      if (typeof parsed.referrer !== "string") parsed.referrer = "";
      return parsed;
    } catch (e) {
      return { utm: {}, referrer: "" };
    }
  }

  function writeStore(data) {
    try { sessionStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  var stored = readStore();
  var params = new URLSearchParams(window.location.search);
  var changed = false;
  params.forEach(function (value, key) {
    if (key.indexOf("utm_") !== 0 || !value) return;
    stored.utm[key] = String(value).slice(0, 200);
    changed = true;
  });
  if (!stored.referrer && document.referrer) {
    stored.referrer = String(document.referrer).slice(0, 500);
    changed = true;
  }
  if (changed) writeStore(stored);

  var parts = [];
  Object.keys(stored.utm).forEach(function (key) {
    parts.push(encodeURIComponent(key) + "=" + encodeURIComponent(stored.utm[key]));
  });
  var utmValue = parts.join("&");
  document.querySelectorAll("form").forEach(function (form) {
    var utmField = form.querySelector('input[name="utm"]');
    if (utmField && utmValue) utmField.value = utmValue;
    var sourceField = form.querySelector('input[name="source"]');
    if (sourceField && stored.referrer) sourceField.value = stored.referrer;
  });

  var bar = document.getElementById("sticky-cta");
  if (!bar) return;
  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var show = max > 80 && (window.scrollY / max) >= 0.4;
    if (show) {
      bar.removeAttribute("hidden");
      document.body.classList.add("has-sticky-pad");
    } else {
      bar.setAttribute("hidden", "");
      document.body.classList.remove("has-sticky-pad");
    }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();
