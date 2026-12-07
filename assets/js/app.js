/* ============================================================
   JasminLearna — shared frontend logic
   Data layer: reads from Supabase when configured in config.js,
   otherwise renders from the embedded fallback in data.js.
   Fallback mode NEVER writes anything anywhere.
   ============================================================ */
(function () {
  "use strict";

  var sb = null;
  if (window.JL_isConfigured() && window.supabase) {
    try {
      sb = window.supabase.createClient(
        window.JL_CONFIG.SUPABASE_URL,
        window.JL_CONFIG.SUPABASE_ANON_KEY
      );
    } catch (e) {
      sb = null;
    }
  }
  window.JL_sb = sb;
  window.JL_live = !!sb;

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  window.JL_esc = esc;

  /* Strip anything dangerous from stored lesson HTML before render.
     (Content is written only by the authenticated admin, but we
     sanitise on output as defence in depth.) */
  window.JL_sanitize = function (html) {
    var tpl = document.createElement("template");
    tpl.innerHTML = String(html || "");
    var bad = tpl.content.querySelectorAll(
      "script,style,iframe,object,embed,form,input,button,link,meta"
    );
    bad.forEach(function (n) { n.remove(); });
    tpl.content.querySelectorAll("*").forEach(function (el) {
      Array.prototype.slice.call(el.attributes).forEach(function (attr) {
        var name = attr.name.toLowerCase();
        if (name.indexOf("on") === 0) el.removeAttribute(attr.name);
        if ((name === "href" || name === "src") &&
            /^\s*javascript:/i.test(attr.value)) el.removeAttribute(attr.name);
      });
    });
    return tpl.innerHTML;
  };

  function fmtDate(d) {
    if (!d) return "";
    var dt = new Date(d);
    if (isNaN(dt)) return esc(d);
    return dt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }
  window.JL_fmtDate = fmtDate;

  function catName(slug) {
    var c = window.JL_FALLBACK.categories.filter(function (x) { return x.slug === slug; })[0];
    return c ? c.name : slug;
  }
  window.JL_catName = catName;

  /* Normalise a Supabase article row to the shape the UI uses. */
  function normRow(r) {
    return {
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt || "",
      category_slug: r.category_slug || (r.categories && r.categories.slug) || "",
      status: r.status,
      is_featured: !!r.is_featured,
      is_sample: !!r.is_sample,
      author_name: r.author_name || "Jasmin",
      published_at: r.published_at,
      updated_at: r.updated_at || r.published_at,
      reading_time: r.reading_time || 5,
      seo_title: r.seo_title || "",
      seo_description: r.seo_description || "",
      featured_image: r.featured_image || "",
      image_alt: r.image_alt || "",
      content: r.content || ""
    };
  }

  /* ---------- data access (all reads) ---------- */
  window.JL_getCategories = function () {
    if (!sb) return Promise.resolve(window.JL_FALLBACK.categories.slice());
    return sb.from("categories").select("*").order("sort_order", { ascending: true })
      .then(function (res) {
        if (res.error || !res.data) return window.JL_FALLBACK.categories.slice();
        return res.data;
      })
      .catch(function () { return window.JL_FALLBACK.categories.slice(); });
  };

  window.JL_getLessons = function () {
    if (!sb) {
      return Promise.resolve(window.JL_FALLBACK.lessons
        .filter(function (l) { return l.status === "published"; }).map(normRow));
    }
    return sb.from("articles")
      .select("*, categories(slug)")
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .then(function (res) {
        if (res.error || !res.data) {
          return window.JL_FALLBACK.lessons.filter(function (l) { return l.status === "published"; }).map(normRow);
        }
        return res.data.map(normRow);
      })
      .catch(function () {
        return window.JL_FALLBACK.lessons.filter(function (l) { return l.status === "published"; }).map(normRow);
      });
  };

  window.JL_getLesson = function (slug) {
    return window.JL_getLessons().then(function (list) {
      var found = list.filter(function (l) { return l.slug === slug; })[0] || null;
      if (!found) return null;
      if (!sb) return found;
      /* live mode: fetch full content row (listing query already has it,
         but fetch single row to also record a view) */
      sb.from("articles").select("id").eq("slug", slug).single()
        .then(function (r) {
          if (r && r.data) sb.from("article_views").insert({ article_id: r.data.id }).then(function () {}, function () {});
        }).catch(function () {});
      return found;
    });
  };

  /* ---------- rendering ---------- */
  window.JL_cardHTML = function (l) {
    var badges = "";
    if (l.is_featured) badges += '<span class="badge badge-featured">Featured</span> ';
    if (l.is_sample) badges += '<span class="badge badge-sample">Sample lesson</span>';
    return (
      '<article class="card jl-reveal">' +
        '<a class="card-img' + (l.featured_image ? " has-photo" : "") + '" href="lesson.html?slug=' + encodeURIComponent(l.slug) + '" aria-label="' + esc(l.title) + '">' +
          (l.featured_image
            ? '<img src="' + esc(l.featured_image) + '" alt="' + esc(l.image_alt || l.title) + '" loading="lazy">'
            : "<span><small>" + esc(catName(l.category_slug)) + "</small></span>") +
        "</a>" +
        '<div class="card-body">' +
          '<div class="card-meta"><span>' + esc(catName(l.category_slug)) + "</span></div>" +
          (badges ? "<div>" + badges + "</div>" : "") +
          '<h3><a href="lesson.html?slug=' + encodeURIComponent(l.slug) + '">' + esc(l.title) + "</a></h3>" +
          "<p>" + esc(l.excerpt) + "</p>" +
          '<div class="meta"><span>By ' + esc(l.author_name) + "</span><span>" + fmtDate(l.published_at) + "</span><span>" + l.reading_time + " min read</span></div>" +
        "</div>" +
      "</article>"
    );
  };

  /* ---------- newsletter (shared by all pages with the form) ---------- */
  window.JL_initNewsletter = function (formId, noteId) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var note = document.getElementById(noteId);
      var email = (form.querySelector("input[type=email]").value || "").trim();
      function show(msg, ok) {
        if (note) { note.textContent = msg; note.className = "form-note " + (ok ? "ok" : "err"); }
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { show("Please enter a valid email address.", false); return; }
      if (!sb) {
        show("Subscriptions open once the site setup is complete. Please check back soon.", false);
        return;
      }
      sb.from("newsletter_subscribers").insert({ email: email }).then(function (res) {
        if (res.error) {
          if (res.error.code === "23505") show("You are already subscribed. Thank you!", true);
          else show("Something went wrong. Please try again later.", false);
        } else {
          form.reset();
          show("Thank you for subscribing. You are on the list.", true);
        }
      });
    });
  };

  /* ---------- mobile nav ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var t = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");
    if (t && nav) t.addEventListener("click", function () { nav.classList.toggle("open"); });
  });
})();
