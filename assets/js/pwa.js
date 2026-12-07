/* ============================================================
   JasminLearna — progressive web app support
   - Registers sw.js (paths are derived from this script's own
     URL, so everything works under any base path, e.g. the
     /jasminlearna/ subpath on GitHub Pages).
   - Captures Chrome's beforeinstallprompt and reveals every
     .pwa-install-btn on the page (topbar, footer, homepage
     strip) only while installation is actually available.
   Silent and harmless on browsers without PWA support, and if
   any expected element is absent.
   ============================================================ */
(function () {
  "use strict";

  /* Base URL of the site root, derived from this script's location:
     ".../assets/js/pwa.js" -> ".../" */
  var base = "";
  var script = document.currentScript;
  if (script && script.src) {
    base = script.src.replace(/assets\/js\/pwa\.js(\?.*)?$/, "");
  }

  /* ---------- service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      try {
        navigator.serviceWorker.register(base + "sw.js", { scope: base })
          .catch(function () { /* offline support simply stays off */ });
      } catch (e) { /* unsupported — the site works as before */ }
    });
  }

  /* ---------- install prompt ---------- */
  var deferredPrompt = null;
  var buttons = [];

  function collectButtons() {
    buttons = Array.prototype.slice.call(
      document.querySelectorAll(".pwa-install-btn")
    );
    buttons.forEach(function (btn) {
      if (!btn.__jlInstallBound) {
        btn.__jlInstallBound = true;
        btn.addEventListener("click", onInstallClick);
      }
    });
  }

  function setButtonsVisible(visible) {
    collectButtons();
    buttons.forEach(function (btn) {
      if (visible) btn.removeAttribute("hidden");
      else btn.setAttribute("hidden", "");
    });
  }

  function onInstallClick() {
    if (!deferredPrompt) return;
    var prompt = deferredPrompt;
    deferredPrompt = null;
    setButtonsVisible(false);
    try {
      prompt.prompt();
      if (prompt.userChoice && prompt.userChoice.then) {
        prompt.userChoice.then(function () {}, function () {});
      }
    } catch (e) { /* prompt already consumed — nothing to do */ }
  }

  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    setButtonsVisible(true);
  });

  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    setButtonsVisible(false);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", collectButtons);
  } else {
    collectButtons();
  }
})();

/* Updates button: check for a newer version of the site/app and refresh. */
(function () {
  var btn = document.getElementById("jlUpdatesBtn");
  if (!btn) return;
  var busy = false;
  btn.addEventListener("click", function () {
    if (busy) return;
    busy = true;
    var original = btn.textContent;
    btn.disabled = true;
    btn.textContent = "Checking…";
    function latest() {
      btn.textContent = "You have the latest version ✓";
      setTimeout(function () { btn.textContent = original; btn.disabled = false; busy = false; }, 2600);
    }
    if (!("serviceWorker" in navigator)) { latest(); return; }
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) { latest(); return; }
      var reloaded = false;
      function onUpdateFound() {
        var sw = reg.installing || reg.waiting;
        if (!sw) { latest(); return; }
        if (sw.state === "activated" || sw.state === "redundant") { latest(); return; }
        sw.addEventListener("statechange", function () {
          if (sw.state === "activated" && !reloaded) { reloaded = true; window.location.reload(); }
          else if (sw.state === "redundant") { latest(); }
        });
        setTimeout(function () { if (!reloaded) latest(); }, 5000);
      }
      reg.addEventListener("updatefound", onUpdateFound);
      reg.update().then(function () {
        if (reg.waiting) { onUpdateFound(); }
        else if (!reg.installing) { setTimeout(function () { if (!reloaded && busy) latest(); }, 2500); }
      }).catch(function () { latest(); });
    }).catch(function () { latest(); });
  });
})();

/* Saved text size (set on the Settings page) + app-nav active state. */
(function () {
  try {
    var s = localStorage.getItem("jl_text_size");
    var map = { s: "15px", m: "16px", l: "17.5px" };
    if (s && map[s]) document.documentElement.style.fontSize = map[s];
  } catch (e) {}
  var page = window.location.pathname.split("/").pop() || "index.html";
  if (page === "lesson.html" || page === "category.html") page = "lessons.html";
  document.querySelectorAll(".appnav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });
})();
