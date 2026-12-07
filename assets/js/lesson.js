/* JasminLearna — single lesson page: content, TOC, prev/next, related */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var slug = new URLSearchParams(window.location.search).get("slug");
    var wrap = document.getElementById("lesson-wrap");
    if (!slug) { wrap.innerHTML = '<div class="empty">No lesson was specified. <a href="lessons.html">Browse all lessons</a>.</div>'; return; }

    window.JL_getLessons().then(function (list) {
      var idx = -1;
      list.forEach(function (l, i) { if (l.slug === slug) idx = i; });
      if (idx === -1) {
        wrap.innerHTML = '<div class="empty">This lesson could not be found. <a href="lessons.html">Browse all lessons</a>.</div>';
        document.title = "Lesson not found — JasminLearna";
        return;
      }
      var l = list[idx];
      document.title = (l.seo_title || l.title + " — JasminLearna");
      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", l.seo_description || l.excerpt);
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", l.title);
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", l.excerpt);

      var ld = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: l.title,
        description: l.excerpt,
        author: { "@type": "Person", name: l.author_name },
        datePublished: l.published_at,
        dateModified: l.updated_at || l.published_at,
        publisher: { "@type": "Organization", name: "JasminLearna" }
      };
      var ldEl = document.getElementById("article-ld");
      if (ldEl) ldEl.textContent = JSON.stringify(ld);

      var prev = list[idx + 1] || null; /* list is newest-first: older = next index */
      var next = list[idx - 1] || null;
      var related = list.filter(function (x) { return x.slug !== slug && x.category_slug === l.category_slug; }).slice(0, 3);
      if (related.length < 3) {
        list.filter(function (x) { return x.slug !== slug && x.category_slug !== l.category_slug; })
          .slice(0, 3 - related.length).forEach(function (x) { related.push(x); });
      }

      var shareUrl = encodeURIComponent(window.location.href);
      var shareTitle = encodeURIComponent(l.title);
      wrap.innerHTML =
        '<div class="article-hero fade-up">' +
          '<span class="badge">' + window.JL_esc(window.JL_catName(l.category_slug)) + "</span> " +
          (l.is_sample ? '<span class="badge badge-sample">Sample lesson</span>' : "") +
          "<h1>" + window.JL_esc(l.title) + "</h1>" +
          '<p class="excerpt">' + window.JL_esc(l.excerpt) + "</p>" +
          '<div class="meta"><span>By ' + window.JL_esc(l.author_name) + ", English Teacher</span>" +
          "<span>Published " + window.JL_fmtDate(l.published_at) + "</span>" +
          (l.updated_at && l.updated_at !== l.published_at ? "<span>Updated " + window.JL_fmtDate(l.updated_at) + "</span>" : "") +
          "<span>" + l.reading_time + " min read</span></div>" +
        "</div>" +
        (l.featured_image
          ? '<figure class="article-img"><img src="' + window.JL_esc(l.featured_image) + '" alt="' + window.JL_esc(l.image_alt || l.title) + '" loading="lazy"><figcaption>' + window.JL_esc(l.image_alt || "") + "</figcaption></figure>"
          : "") +
        '<nav class="toc" id="toc" hidden><h2>Contents</h2><ol id="toc-list"></ol></nav>' +
        '<div class="prose" id="lesson-body"></div>' +
        '<div class="share-row"><strong>Share this lesson:</strong>' +
          '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + shareUrl + '">Facebook</a>' +
          '<a target="_blank" rel="noopener" href="https://wa.me/?text=' + shareTitle + "%20" + shareUrl + '">WhatsApp</a>' +
          '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + shareTitle + "&url=" + shareUrl + '">X</a>' +
        "</div>" +
        '<div class="prev-next">' +
          (prev ? '<a href="lesson.html?slug=' + encodeURIComponent(prev.slug) + '"><small>&larr; Previous lesson</small>' + window.JL_esc(prev.title) + "</a>" : "<span></span>") +
          (next ? '<a href="lesson.html?slug=' + encodeURIComponent(next.slug) + '" style="text-align:right"><small>Next lesson &rarr;</small>' + window.JL_esc(next.title) + "</a>" : "<span></span>") +
        "</div>" +
        (related.length ? '<section><h2>Related lessons</h2><div class="grid grid-3">' + related.map(window.JL_cardHTML).join("") + "</div></section>" : "");

      var body = document.getElementById("lesson-body");
      body.innerHTML = window.JL_sanitize(l.content);

      /* Table of contents from H2 headings */
      var heads = body.querySelectorAll("h2");
      if (heads.length > 1) {
        var toc = document.getElementById("toc");
        var ol = document.getElementById("toc-list");
        heads.forEach(function (h, i) {
          h.id = "section-" + (i + 1);
          var li = document.createElement("li");
          var a = document.createElement("a");
          a.href = "#section-" + (i + 1);
          a.textContent = h.textContent;
          li.appendChild(a);
          ol.appendChild(li);
        });
        toc.hidden = false;
      }
    });
  });
})();
