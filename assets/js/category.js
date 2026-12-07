/* JasminLearna — category page */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var slug = new URLSearchParams(window.location.search).get("slug");
    var head = document.getElementById("cat-head");
    var grid = document.getElementById("cat-lessons");
    Promise.all([window.JL_getCategories(), window.JL_getLessons()]).then(function (res) {
      var cat = res[0].filter(function (c) { return c.slug === slug; })[0];
      if (!cat) {
        head.innerHTML = "<h1>Category not found</h1><p><a href='lessons.html'>Browse all lessons</a></p>";
        return;
      }
      document.title = cat.name + " — JasminLearna";
      head.innerHTML =
        '<span class="kicker" style="color:#8a6d14;letter-spacing:.18em;text-transform:uppercase;font-size:.72rem;font-weight:700">Skill</span>' +
        "<h1>" + window.JL_esc(cat.name) + "</h1>" +
        '<p style="color:var(--muted);max-width:640px">' + window.JL_esc(cat.description || "") + "</p>";
      var list = res[1].filter(function (l) { return l.category_slug === slug; });
      grid.innerHTML = list.length
        ? list.map(window.JL_cardHTML).join("")
        : '<div class="empty">Lessons in this skill are coming soon. Please browse <a href="lessons.html">all lessons</a> meanwhile.</div>';
    });
  });
})();
