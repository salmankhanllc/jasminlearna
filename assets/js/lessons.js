/* JasminLearna — lessons listing: search, category filter, sort */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(window.location.search);
    var state = { q: params.get("q") || "", cat: "all", sort: "newest" };
    var all = [];
    var grid = document.getElementById("lessons-grid");
    var chips = document.getElementById("cat-chips");
    var search = document.getElementById("lesson-search");
    var sortSel = document.getElementById("lesson-sort");
    if (search) search.value = state.q;

    function render() {
      var list = all.filter(function (l) {
        var okCat = state.cat === "all" || l.category_slug === state.cat;
        var q = state.q.toLowerCase();
        var okQ = !q || (l.title + " " + l.excerpt + " " + window.JL_catName(l.category_slug)).toLowerCase().indexOf(q) !== -1;
        return okCat && okQ;
      });
      list.sort(function (a, b) {
        if (state.sort === "oldest") return new Date(a.published_at) - new Date(b.published_at);
        if (state.sort === "az") return a.title.localeCompare(b.title);
        return new Date(b.published_at) - new Date(a.published_at);
      });
      grid.innerHTML = list.length
        ? list.map(window.JL_cardHTML).join("")
        : '<div class="empty">No lessons match your search yet. Try a different word, or browse a category above.</div>';
      var count = document.getElementById("result-count");
      if (count) count.textContent = list.length + (list.length === 1 ? " lesson" : " lessons");
    }

    Promise.all([window.JL_getLessons(), window.JL_getCategories()]).then(function (res) {
      all = res[0];
      var cats = res[1];
      chips.innerHTML = '<button class="chip active" data-cat="all">All lessons</button>' +
        cats.map(function (c) {
          return '<button class="chip" data-cat="' + window.JL_esc(c.slug) + '">' + window.JL_esc(c.name) + "</button>";
        }).join("");
      chips.addEventListener("click", function (e) {
        var b = e.target.closest(".chip");
        if (!b) return;
        chips.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        state.cat = b.getAttribute("data-cat");
        render();
      });
      render();
    });

    if (search) search.addEventListener("input", function () { state.q = search.value; render(); });
    if (sortSel) sortSel.addEventListener("change", function () { state.sort = sortSel.value; render(); });
  });
})();
