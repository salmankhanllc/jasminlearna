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
