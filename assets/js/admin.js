/* ============================================================
   JasminLearna — admin desk
   - Supabase Auth email + password sign-in (no public sign-up).
   - All writes go through Supabase with Row Level Security:
     only an authenticated admin session can write.
   - If config.js still holds placeholders, the setup-pending
     screen is shown and nothing is signed in or saved.
   ============================================================ */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = window.JL_esc;

  if (!window.JL_isConfigured() || !window.supabase) {
    $("setup-view").classList.remove("hidden");
    return;
  }
  /* Invite / recovery arrival: if she opens the email invitation (or a
     password-reset) link, Supabase lands her here with #type=invite or
     #type=recovery in the URL and a live session, but no password yet.
     Capture the type NOW, before the client below processes and clears
     the hash. Any failure here must never disturb the normal flow. */
  var arrivalType = null;
  try {
    var rawHash = window.location.hash || "";
    if (rawHash.indexOf("type=invite") !== -1) arrivalType = "invite";
    else if (rawHash.indexOf("type=recovery") !== -1) arrivalType = "recovery";
  } catch (e) { arrivalType = null; }
  var pwGate = !!arrivalType; // true while a password must be set before entering
  var pwDone = false;         // true once the password has been set in this visit

  var sb = window.supabase.createClient(window.JL_CONFIG.SUPABASE_URL, window.JL_CONFIG.SUPABASE_ANON_KEY);
  var catsCache = [];

  function slugify(s) {
    return String(s || "").toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function show(view) {
    ["setup-view", "login-view", "setpw-view", "app-view"].forEach(function (id) { $(id).classList.add("hidden"); });
    $(view).classList.remove("hidden");
  }

  function showSetPassword() {
    if (arrivalType === "invite") {
      $("setpw-sub").textContent = "Welcome to JasminLearna. Your admin account is confirmed — now choose a password to finish setting it up. You will sign in with this password from now on.";
    } else {
      $("setpw-sub").textContent = "Choose a new password for your admin account. You will sign in with this password from now on.";
    }
    show("setpw-view");
  }

  function switchPanel(name) {
    document.querySelectorAll("[data-panel]").forEach(function (p) {
      p.classList.toggle("hidden", p.getAttribute("data-panel") !== name);
    });
    document.querySelectorAll("#side-nav a[data-view]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-view") === name);
    });
    if (name === "dashboard") loadDashboard();
    if (name === "lessons") loadLessons();
    if (name === "categories") loadCategories();
    if (name === "subscribers") loadSubscribers();
    if (name === "messages") loadMessages();
    if (name === "editor") fillCategorySelect();
  }

  /* ---------- auth ---------- */
  $("login-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var note = $("login-note");
    note.textContent = "Signing in…"; note.className = "form-note";
    sb.auth.signInWithPassword({
      email: $("login-email").value.trim(),
      password: $("login-password").value
    }).then(function (res) {
      if (res.error) { note.textContent = "Sign-in failed: " + res.error.message; note.className = "form-note err"; return; }
      enterApp(res.data.user);
    });
  });

  $("reset-link").addEventListener("click", function (e) {
    e.preventDefault();
    var email = $("login-email").value.trim();
    var note = $("login-note");
    if (!email) { note.textContent = "Type your email above first, then click reset."; note.className = "form-note err"; return; }
    sb.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.href.split("#")[0].split("?")[0]
    }).then(function (res) {
      note.textContent = res.error ? ("Reset failed: " + res.error.message)
        : "Password reset email sent — check your inbox.";
      note.className = "form-note " + (res.error ? "err" : "ok");
    });
  });

  $("signout-link").addEventListener("click", function (e) {
    e.preventDefault();
    sb.auth.signOut().then(function () { show("login-view"); });
  });

  function enterApp(user) {
    /* Role gate: this desk opens ONLY for an account whose profile role
       is "admin" (the teacher). A student who lands here — for example by
       tapping an email-confirmation link — is signed out and told plainly;
       the dashboard never renders for a non-admin account. */
    sb.from("profiles").select("role").eq("id", user.id).single().then(function (r) {
      if (!r.data || r.data.role !== "admin") {
        sb.auth.signOut().then(function () {
          show("login-view");
          var note = $("login-note");
          note.textContent = "This desk is for the academy teacher only. Student accounts sign in on the Chat page of the website or in the app.";
          note.className = "form-note err";
        }, function () { show("login-view"); });
        return;
      }
      $("admin-email").textContent = user.email || "";
      show("app-view");
      loadCategoriesCache().then(function () { switchPanel("dashboard"); });
    });
  }

  /* Recovery links also fire this event when Supabase processes them;
     route them through the same set-password card as invite arrivals. */
  try {
    sb.auth.onAuthStateChange(function (event) {
      if (event === "PASSWORD_RECOVERY" && !pwDone) {
        arrivalType = arrivalType || "recovery";
        pwGate = true;
        showSetPassword();
      }
    });
  } catch (e) { /* best-effort only — normal sign-in flow is unaffected */ }

  $("setpw-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var note = $("setpw-note");
    var pw1 = $("setpw-new").value;
    var pw2 = $("setpw-confirm").value;
    function fail(msg) { note.textContent = msg; note.className = "form-note err"; }
    if (pw1.length < 8) { fail("Your password must be at least 8 characters long."); return; }
    if (pw1 !== pw2) { fail("The two passwords do not match — please type the same password in both fields."); return; }
    var btn = $("setpw-btn");
    btn.disabled = true;
    note.textContent = "Setting your password…"; note.className = "form-note";
    sb.auth.updateUser({ password: pw1 }).then(function (res) {
      btn.disabled = false;
      if (res.error) { fail("Could not set the password: " + res.error.message); return; }
      pwDone = true; pwGate = false;
      try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch (e2) {}
      note.textContent = "Password set — welcome to your admin desk."; note.className = "form-note ok";
      var user = (res.data && res.data.user) || null;
      setTimeout(function () {
        if (user) { enterApp(user); return; }
        sb.auth.getSession().then(function (r) {
          if (r.data && r.data.session) enterApp(r.data.session.user);
          else show("login-view");
        });
      }, 900);
    });
  });

  sb.auth.getSession().then(function (res) {
    /* Invite/recovery arrival: she has a session but no password yet —
       the set-password card comes first, before the dashboard.
       If neither the hash nor the event is present (e.g. she refreshed
       after arriving), pwGate is false and the normal flow below runs:
       she is not trapped and can use "Forgot password" later. */
    if (pwGate && !pwDone) { showSetPassword(); return; }
    if (res.data && res.data.session) enterApp(res.data.session.user);
    else show("login-view");
  });

  /* ---------- navigation ---------- */
  document.querySelectorAll("#side-nav a[data-view]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); switchPanel(a.getAttribute("data-view")); });
  });
  $("new-lesson-btn").addEventListener("click", function () { resetEditor(); switchPanel("editor"); });

  /* ---------- data helpers ---------- */
  function count(table, filter) {
    var q = sb.from(table).select("id", { count: "exact", head: true });
    if (filter) q = filter(q);
    return q.then(function (r) { return r.count || 0; }).catch(function () { return 0; });
  }
  function loadCategoriesCache() {
    return sb.from("categories").select("*").order("sort_order", { ascending: true })
      .then(function (r) { catsCache = r.data || []; });
  }
  function catOptions(selectedId) {
    return catsCache.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === selectedId ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("");
  }
  function fillCategorySelect(selectedId) {
    $("ed-category").innerHTML = catOptions(selectedId);
  }

  /* ---------- dashboard ---------- */
  function loadDashboard() {
    Promise.all([
      count("articles", function (q) { return q.eq("status", "published"); }),
      count("articles", function (q) { return q.eq("status", "draft"); }),
      count("categories"),
      count("newsletter_subscribers"),
      count("article_views"),
      count("contact_messages")
    ]).then(function (v) {
      $("st-published").textContent = v[0];
      $("st-drafts").textContent = v[1];
      $("st-cats").textContent = v[2];
      $("st-subs").textContent = v[3];
      $("st-views").textContent = v[4];
      $("st-msgs").textContent = v[5];
    });
    sb.from("articles").select("title,slug,status,published_at,created_at").order("created_at", { ascending: false }).limit(5)
      .then(function (r) {
        $("dash-recent-lessons").innerHTML = (r.data && r.data.length)
          ? "<table class='tbl'><tr><th>Lesson</th><th>Status</th><th>Date</th></tr>" +
            r.data.map(function (a) {
              return "<tr><td>" + esc(a.title) + "</td><td><span class='pill " + a.status + "'>" + a.status + "</span></td><td>" +
                window.JL_fmtDate(a.published_at || a.created_at) + "</td></tr>";
            }).join("") + "</table>"
          : "No lessons yet.";
      });
    sb.from("contact_messages").select("name,email,subject,created_at,is_read").order("created_at", { ascending: false }).limit(5)
      .then(function (r) {
        $("dash-recent-msgs").innerHTML = (r.data && r.data.length)
          ? "<table class='tbl'><tr><th>From</th><th>Subject</th><th>Date</th></tr>" +
            r.data.map(function (m) {
              return "<tr><td>" + esc(m.name) + " (" + esc(m.email) + ")</td><td>" + esc(m.subject || "—") + "</td><td>" +
                window.JL_fmtDate(m.created_at) + "</td></tr>";
            }).join("") + "</table>"
          : "No messages yet.";
      });
  }

  /* ---------- lessons list ---------- */
  function loadLessons() {
    sb.from("articles").select("*, categories(name)").order("created_at", { ascending: false })
      .then(function (r) {
        var el = $("lessons-table");
        if (!r.data || !r.data.length) { el.innerHTML = "No lessons yet. Create your first lesson."; return; }
        el.innerHTML = "<table class='tbl'><tr><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th>Date</th><th>Actions</th></tr>" +
          r.data.map(function (a) {
            return "<tr><td><strong>" + esc(a.title) + "</strong><br><small>" + esc(a.slug) + "</small></td>" +
              "<td>" + esc(a.categories ? a.categories.name : "—") + "</td>" +
              "<td><span class='pill " + a.status + "'>" + a.status + "</span></td>" +
              "<td>" + (a.is_featured ? "Yes" : "—") + "</td>" +
              "<td>" + window.JL_fmtDate(a.published_at || a.created_at) + "</td>" +
              "<td style='white-space:nowrap'>" +
              "<button class='btn btn-small btn-outline' data-act='edit' data-id='" + a.id + "'>Edit</button> " +
              (a.status === "published"
                ? "<button class='btn btn-small btn-outline' data-act='unpublish' data-id='" + a.id + "'>Unpublish</button> "
                : "<button class='btn btn-small' data-act='publish' data-id='" + a.id + "'>Publish</button> ") +
              "<button class='btn btn-small btn-danger' data-act='del' data-id='" + a.id + "'>Delete</button></td></tr>";
          }).join("") + "</table>";
        el.querySelectorAll("button[data-act]").forEach(function (b) {
          b.addEventListener("click", function () { lessonAction(b.getAttribute("data-act"), b.getAttribute("data-id")); });
        });
      });
  }

  function lessonAction(act, id) {
    if (act === "edit") {
      sb.from("articles").select("*").eq("id", id).single().then(function (r) {
        if (r.data) { fillEditor(r.data); switchPanel("editor"); }
      });
    } else if (act === "del") {
      if (!window.confirm("Delete this lesson permanently? This cannot be undone.")) return;
      sb.from("articles").delete().eq("id", id).then(loadLessons);
    } else if (act === "publish" || act === "unpublish") {
      var upd = act === "publish"
        ? { status: "published", published_at: new Date().toISOString() }
        : { status: "draft" };
      sb.from("articles").update(upd).eq("id", id).then(loadLessons);
    }
  }

  /* ---------- editor ---------- */
  function resetEditor() {
    $("lesson-form").reset();
    $("ed-id").value = "";
    $("ed-reading").value = 5;
    $("editor-title").textContent = "Create Lesson";
    $("ed-note").textContent = "";
    $("preview-box").classList.add("hidden");
    fillCategorySelect();
  }
  function fillEditor(a) {
    resetEditor();
    $("editor-title").textContent = "Edit Lesson";
    $("ed-id").value = a.id;
    $("ed-title").value = a.title || "";
    $("ed-slug").value = a.slug || "";
    $("ed-excerpt").value = a.excerpt || "";
    $("ed-content").value = a.content || "";
    $("ed-image").value = a.featured_image || "";
    $("ed-image-alt").value = a.image_alt || "";
    $("ed-seo-title").value = a.seo_title || "";
    $("ed-seo-desc").value = a.seo_description || "";
    $("ed-reading").value = a.reading_time || 5;
    $("ed-status").value = a.status || "draft";
    $("ed-featured").checked = !!a.is_featured;
    $("ed-sample").checked = !!a.is_sample;
    if (a.published_at) $("ed-published-at").value = new Date(a.published_at).toISOString().slice(0, 16);
    fillCategorySelect(a.category_id);
  }

  /* formatting toolbar: wraps selection in the chosen tag */
  $("ed-toolbar").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-wrap]");
    if (!b) return;
    var ta = $("ed-content");
    var kind = b.getAttribute("data-wrap");
    var s = ta.selectionStart, en = ta.selectionEnd;
    var sel = ta.value.substring(s, en) || "text";
    var insert;
    if (kind === "ul") insert = "<ul>\n<li>" + sel + "</li>\n<li>…</li>\n</ul>";
    else if (kind === "ol") insert = "<ol>\n<li>" + sel + "</li>\n<li>…</li>\n</ol>";
    else if (kind === "link") insert = '<a href="https://example.com">' + sel + "</a>";
    else if (kind === "table") insert = "<table>\n<tr><th>Column 1</th><th>Column 2</th></tr>\n<tr><td>" + sel + "</td><td>…</td></tr>\n</table>";
    else insert = "<" + kind + ">" + sel + "</" + kind + ">";
    ta.setRangeText(insert, s, en, "end");
    ta.focus();
  });

  $("ed-preview").addEventListener("click", function () {
    $("preview-body").innerHTML = window.JL_sanitize($("ed-content").value);
    $("preview-box").classList.remove("hidden");
  });
  $("ed-cancel").addEventListener("click", function () { switchPanel("lessons"); });

  $("lesson-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var note = $("ed-note");
    var title = $("ed-title").value.trim();
    var slug = slugify($("ed-slug").value || title);
    if (!title || !$("ed-content").value.trim()) { note.textContent = "Title and content are required."; note.className = "form-note err"; return; }
    var status = $("ed-status").value;
    var row = {
      title: title,
      slug: slug,
      excerpt: $("ed-excerpt").value.trim(),
      content: window.JL_sanitize($("ed-content").value),
      category_id: $("ed-category").value || null,
      featured_image: $("ed-image").value.trim(),
      image_alt: $("ed-image-alt").value.trim(),
      seo_title: $("ed-seo-title").value.trim(),
      seo_description: $("ed-seo-desc").value.trim(),
      reading_time: parseInt($("ed-reading").value, 10) || 5,
      status: status,
      is_featured: $("ed-featured").checked,
      is_sample: $("ed-sample").checked,
      published_at: $("ed-published-at").value
        ? new Date($("ed-published-at").value).toISOString()
        : (status === "published" ? new Date().toISOString() : null)
    };
    var id = $("ed-id").value;
    var op = id ? sb.from("articles").update(row).eq("id", id) : sb.from("articles").insert(row);
    note.textContent = "Saving…"; note.className = "form-note";
    op.then(function (res) {
      if (res.error) {
        note.textContent = "Save failed: " + res.error.message +
          (res.error.code === "23505" ? " (That slug is already used — change the slug.)" : "");
        note.className = "form-note err";
        return;
      }
      note.textContent = "Saved. " + (status === "published" ? "The lesson is live on the website." : "Saved as " + status + ".");
      note.className = "form-note ok";
      if (!id) resetEditor();
    });
  });

  /* ---------- categories ---------- */
  function loadCategories() {
    sb.from("categories").select("*").order("sort_order", { ascending: true }).then(function (r) {
      catsCache = r.data || [];
      var el = $("cats-table");
      if (!catsCache.length) { el.innerHTML = "No categories yet."; return; }
      el.innerHTML = "<table class='tbl'><tr><th>Order</th><th>Name</th><th>Slug</th><th>Description</th><th>Actions</th></tr>" +
        catsCache.map(function (c) {
          return "<tr><td>" + c.sort_order + "</td><td><strong>" + esc(c.name) + "</strong></td><td>" + esc(c.slug) +
            "</td><td>" + esc(c.description || "") + "</td><td style='white-space:nowrap'>" +
            "<button class='btn btn-small btn-outline' data-act='edit' data-id='" + c.id + "'>Edit</button> " +
            "<button class='btn btn-small btn-danger' data-act='del' data-id='" + c.id + "'>Delete</button></td></tr>";
        }).join("") + "</table>";
      el.querySelectorAll("button[data-act]").forEach(function (b) {
        b.addEventListener("click", function () { catAction(b.getAttribute("data-act"), b.getAttribute("data-id")); });
      });
    });
  }
  function catAction(act, id) {
    var c = catsCache.filter(function (x) { return x.id === id; })[0];
    if (act === "edit" && c) {
      $("cat-id").value = c.id; $("cat-name").value = c.name; $("cat-slug").value = c.slug;
      $("cat-order").value = c.sort_order; $("cat-desc").value = c.description || "";
    }
    if (act === "del") {
      count("articles", function (q) { return q.eq("category_id", id); }).then(function (n) {
        if (n > 0) {
          window.alert("This category still has " + n + " lesson(s). Move those lessons to another category first (edit each lesson), then delete this category.");
          return;
        }
        if (!window.confirm("Delete this category?")) return;
        sb.from("categories").delete().eq("id", id).then(function () { loadCategories(); });
      });
    }
  }
  $("cat-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var note = $("cat-note");
    var row = {
      name: $("cat-name").value.trim(),
      slug: slugify($("cat-slug").value || $("cat-name").value),
      description: $("cat-desc").value.trim(),
      sort_order: parseInt($("cat-order").value, 10) || 0
    };
    var id = $("cat-id").value;
    var op = id ? sb.from("categories").update(row).eq("id", id) : sb.from("categories").insert(row);
    op.then(function (res) {
      if (res.error) { note.textContent = "Save failed: " + res.error.message; note.className = "form-note err"; return; }
      note.textContent = "Category saved."; note.className = "form-note ok";
      $("cat-form").reset(); $("cat-id").value = "";
      loadCategories();
    });
  });
  $("cat-cancel").addEventListener("click", function () { $("cat-form").reset(); $("cat-id").value = ""; });

  /* ---------- subscribers ---------- */
  function loadSubscribers() {
    sb.from("newsletter_subscribers").select("*").order("subscribed_at", { ascending: false }).then(function (r) {
      var el = $("subs-table");
      if (!r.data || !r.data.length) { el.innerHTML = "No subscribers yet."; return; }
      el.innerHTML = "<table class='tbl'><tr><th>Email</th><th>Subscribed</th><th>Status</th><th></th></tr>" +
        r.data.map(function (s) {
          return "<tr><td>" + esc(s.email) + "</td><td>" + window.JL_fmtDate(s.subscribed_at) + "</td><td>" +
            (s.is_active ? "Active" : "Unsubscribed") + "</td>" +
            "<td><button class='btn btn-small btn-danger' data-id='" + s.id + "'>Remove</button></td></tr>";
        }).join("") + "</table>";
      el.querySelectorAll("button[data-id]").forEach(function (b) {
        b.addEventListener("click", function () {
          if (!window.confirm("Remove this subscriber?")) return;
          sb.from("newsletter_subscribers").delete().eq("id", b.getAttribute("data-id")).then(loadSubscribers);
        });
      });
    });
  }

  /* ---------- messages ---------- */
  function loadMessages() {
    sb.from("contact_messages").select("*").order("created_at", { ascending: false }).then(function (r) {
      var el = $("msgs-table");
      if (!r.data || !r.data.length) { el.innerHTML = "No messages yet."; return; }
      el.innerHTML = "<table class='tbl'><tr><th>From</th><th>Subject</th><th>Message</th><th>Date</th><th></th></tr>" +
        r.data.map(function (m) {
          return "<tr><td><strong>" + esc(m.name) + "</strong><br><small>" + esc(m.email) + "</small></td><td>" +
            esc(m.subject || "—") + (m.is_read ? "" : " <span class='pill draft'>New</span>") + "</td><td>" + esc(m.message) + "</td><td>" +
            window.JL_fmtDate(m.created_at) + "</td><td style='white-space:nowrap'>" +
            (m.is_read ? "" : "<button class='btn btn-small btn-outline' data-act='read' data-id='" + m.id + "'>Mark read</button> ") +
            "<button class='btn btn-small btn-danger' data-act='del' data-id='" + m.id + "'>Delete</button></td></tr>";
        }).join("") + "</table>";
      el.querySelectorAll("button[data-act]").forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-id");
          if (b.getAttribute("data-act") === "read") sb.from("contact_messages").update({ is_read: true }).eq("id", id).then(loadMessages);
          else if (window.confirm("Delete this message?")) sb.from("contact_messages").delete().eq("id", id).then(loadMessages);
        });
      });
    });
  }
})();
