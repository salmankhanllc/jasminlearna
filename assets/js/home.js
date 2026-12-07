/* JasminLearna — home page */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    window.JL_initNewsletter("newsletter-form", "newsletter-note");
    var heroForm = document.getElementById("hero-search");
    if (heroForm) {
      heroForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var q = document.getElementById("hero-q").value.trim();
        window.location.href = "lessons.html" + (q ? "?q=" + encodeURIComponent(q) : "");
      });
    }
    Promise.all([window.JL_getLessons(), window.JL_getCategories()]).then(function (res) {
      var lessons = res[0], cats = res[1];
      var featured = lessons.filter(function (l) { return l.is_featured; })[0] || lessons[0];
      var fEl = document.getElementById("featured-lesson");
      if (fEl && featured) {
        fEl.innerHTML =
          '<a class="card-img jl-reveal" href="lesson.html?slug=' + encodeURIComponent(featured.slug) + '"><span><small>' +
          window.JL_esc(window.JL_catName(featured.category_slug)) + "</small>" + window.JL_esc(featured.title) + "</span></a>" +
          "<div class=\"jl-reveal\">" +
          (featured.is_sample ? '<span class="badge badge-sample">Sample lesson</span>' : "") +
          "<h2 style='font-size:2rem;margin-top:10px'><a href='lesson.html?slug=" + encodeURIComponent(featured.slug) + "'>" + window.JL_esc(featured.title) + "</a></h2>" +
          "<p style='color:var(--muted)'>" + window.JL_esc(featured.excerpt) + "</p>" +
          '<div class="meta"><span>By ' + window.JL_esc(featured.author_name) + "</span><span>" + window.JL_fmtDate(featured.published_at) + "</span><span>" + featured.reading_time + " min read</span></div>" +
          '<p style="margin-top:16px"><a class="btn" href="lesson.html?slug=' + encodeURIComponent(featured.slug) + '">Read the lesson</a></p>' +
          "</div>";
      }
      var latest = lessons.filter(function (l) { return !featured || l.slug !== featured.slug; }).slice(0, 6);
      var lEl = document.getElementById("latest-lessons");
      if (lEl) lEl.innerHTML = latest.map(window.JL_cardHTML).join("") || '<div class="empty">Lessons are coming soon.</div>';
      var cEl = document.getElementById("home-categories");
      if (cEl) {
        cEl.innerHTML = cats.map(function (c) {
          return '<a class="cat-card jl-reveal" href="category.html?slug=' + encodeURIComponent(c.slug) + '"><h3>' +
            window.JL_esc(c.name) + "</h3><p>" + window.JL_esc(c.description || "") + "</p></a>";
        }).join("");
      }
    });
  });
})();
