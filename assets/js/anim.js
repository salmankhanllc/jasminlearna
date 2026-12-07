/* ============================================================
   JasminLearna — animation & polish layer (no dependencies)
   - Scroll reveal with staggered grids (IntersectionObserver)
   - Sticky-header scrolled state
   - Homepage stat count-up
   - Back-to-top button
   Progressive enhancement: if this file fails, IO is missing,
   or the visitor prefers reduced motion, every element stays
   fully visible — hidden states are only ever applied by this
   file adding the .jl-anim class to <html>.
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- sticky header state (works even without IO) ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  }

  /* ---------- back-to-top ---------- */
  var toTop = document.createElement("button");
  toTop.type = "button";
  toTop.className = "to-top";
  toTop.setAttribute("aria-label", "Back to top");
  toTop.textContent = "↑";
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });
  document.body.appendChild(toTop);
  function onScrollTop() {
    toTop.classList.toggle("show", window.scrollY > 1000);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(function () {
        onScrollHeader(); onScrollTop(); ticking = false;
      });
    }
  }, { passive: true });
  onScrollHeader(); onScrollTop();

  if (reduced || !hasIO) return; /* content stays visible; counters keep their printed values */

  document.documentElement.classList.add("jl-anim");

  /* ---------- scroll reveal ---------- */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("jl-in");
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });

  function armReveal(el) {
    if (el.dataset.jlArmed) return;
    el.dataset.jlArmed = "1";
    /* stagger siblings inside the same parent (grids/cards) */
    var sibs = Array.prototype.filter.call(
      el.parentNode ? el.parentNode.children : [],
      function (n) { return n.classList && n.classList.contains("jl-reveal"); }
    );
    var idx = sibs.indexOf(el);
    el.style.transitionDelay = Math.min(Math.max(idx, 0) * 70, 350) + "ms";
    revealIO.observe(el);
  }
  function armAll(root) {
    (root || document).querySelectorAll(".jl-reveal").forEach(armReveal);
  }
  armAll(document);

  /* Cards and sections injected later by the page renderers */
  if ("MutationObserver" in window) {
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        m.addedNodes.forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.classList && n.classList.contains("jl-reveal")) armReveal(n);
          if (n.querySelectorAll) armAll(n);
        });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }

  /* Safety net: nothing may stay hidden if IO misbehaves */
  setTimeout(function () {
    document.querySelectorAll(".jl-reveal:not(.jl-in)").forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) el.classList.add("jl-in");
    });
  }, 2600);

  /* ---------- stat count-up ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 950, t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }
  var statIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { countUp(en.target); statIO.unobserve(en.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll("[data-count]").forEach(function (el) { statIO.observe(el); });
})();
