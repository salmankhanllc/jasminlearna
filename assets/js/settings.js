/* ============================================================
   JasminLearna — Settings page logic
   - Chat display name: read/written in the chat_users table
     for the signed-in user (same account as the Learners' Chat).
   - Text size: stored on this device and applied by pwa.js
     on every page.
   - Updates: asks the service worker to check, reloads when a
     new version takes over.
   - Offline copy: clears the app caches.
   - Account: signs the current user out.
   ============================================================ */
(function () {
  "use strict";

  var sb = window.JL_sb || null;

  function status(id, msg) {
    var el = document.getElementById(id);
    if (el) el.textContent = msg;
  }

  /* ---------- chat name ---------- */
  var nameInput = document.getElementById("stName");
  var nameSave = document.getElementById("stNameSave");
  var currentUser = null;

  function loadName() {
    if (!sb || !nameInput) return;
    sb.auth.getUser().then(function (res) {
      var user = res && res.data ? res.data.user : null;
      if (!user) {
        status("stNameStatus", "Sign in on the Chat page first — your chat name will appear here.");
        return;
      }
      currentUser = user;
      sb.from("chat_users").select("display_name").eq("user_id", user.id).maybeSingle()
        .then(function (r) {
          if (!r.error && r.data && r.data.display_name) nameInput.value = r.data.display_name;
          status("stNameStatus", "Signed in — this name is shown in the Learners' Chat.");
        });
    });
  }
  if (sb && nameInput) {
    loadName();
    document.addEventListener("jl:settings-open", loadName);
    nameSave.addEventListener("click", function () {
      var name = (nameInput.value || "").trim();
      if (!currentUser) { status("stNameStatus", "Sign in on the Chat page first, then save your name here."); return; }
      if (name.length < 2) { status("stNameStatus", "Please enter a name of at least 2 characters."); return; }
      sb.from("chat_users").upsert({ user_id: currentUser.id, display_name: name }, { onConflict: "user_id" })
        .then(function (r) {
          status("stNameStatus", r.error ? "That name could not be saved. Please try again." : "Saved — your new name is now used in the Learners' Chat.");
        });
    });
  }

  /* ---------- text size ---------- */
  var sizeBtns = document.querySelectorAll(".st-size");
  function markSize() {
    var cur = "m";
    try { cur = localStorage.getItem("jl_text_size") || "m"; } catch (e) {}
    sizeBtns.forEach(function (b) { b.classList.toggle("st-size-active", b.getAttribute("data-size") === cur); });
  }
  sizeBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      var v = b.getAttribute("data-size");
      try { localStorage.setItem("jl_text_size", v); } catch (e) {}
      var map = { s: "15px", m: "16px", l: "17.5px" };
      document.documentElement.style.fontSize = map[v] || "16px";
      markSize();
      status("stSizeStatus", "Text size saved — it now applies across the whole app.");
    });
  });
  markSize();

  /* ---------- updates ---------- */
  var updBtn = document.getElementById("stUpdateBtn");
  if (updBtn) {
    updBtn.addEventListener("click", function () {
      status("stUpdateStatus", "Checking for updates…");
      if (!("serviceWorker" in navigator)) { status("stUpdateStatus", "You have the latest version."); return; }
      navigator.serviceWorker.getRegistration().then(function (reg) {
        if (!reg) { status("stUpdateStatus", "You have the latest version."); return; }
        var done = false;
        function latest() { if (!done) { done = true; status("stUpdateStatus", "You have the latest version."); } }
        reg.addEventListener("updatefound", function () {
          var sw = reg.installing;
          if (!sw) { latest(); return; }
          sw.addEventListener("statechange", function () {
            if (sw.state === "activated" && !done) { done = true; window.location.reload(); }
          });
        });
        reg.update().then(function () {
          if (reg.waiting) { window.location.reload(); }
          else { setTimeout(latest, 2500); }
        }).catch(latest);
      }).catch(function () { status("stUpdateStatus", "You have the latest version."); });
    });
  }

  /* ---------- offline copy ---------- */
  var clearBtn = document.getElementById("stClearCache");
  if (clearBtn) {
    clearBtn.addEventListener("click", function () {
      if (!("caches" in window)) { status("stCacheStatus", "There is no offline copy on this device."); return; }
      caches.keys().then(function (keys) {
        return Promise.all(keys.map(function (k) { return caches.delete(k); }));
      }).then(function () {
        status("stCacheStatus", "Offline copy cleared. The app will fetch fresh pages next time.");
      });
    });
  }

  /* ---------- account ---------- */
  var outBtn = document.getElementById("stSignOut");
  if (outBtn) {
    outBtn.addEventListener("click", function () {
      if (!sb) { status("stAccountStatus", "You are not signed in."); return; }
      sb.auth.signOut().then(function () {
        status("stAccountStatus", "Signed out. See you soon!");
        if (nameInput) nameInput.value = "";
        currentUser = null;
      });
    });
  }
})();


/* Chat page: Chat / Settings view switch (only where the tabs exist). */
(function () {
  var tabChat = document.getElementById("viewTabChat");
  var tabSettings = document.getElementById("viewTabSettings");
  var panel = document.getElementById("chat-settings");
  if (!tabChat || !tabSettings || !panel) return;
  var chatBlocks = ["chat-offline", "chat-auth", "chat-name", "chat-room"];
  function show(settings) {
    tabChat.classList.toggle("active", !settings);
    tabSettings.classList.toggle("active", settings);
    tabChat.setAttribute("aria-selected", String(!settings));
    tabSettings.setAttribute("aria-selected", String(settings));
    panel.hidden = !settings;
    chatBlocks.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = settings ? "none" : "";
    });
    if (settings) document.dispatchEvent(new Event("jl:settings-open"));
  }
  tabChat.addEventListener("click", function () { show(false); });
  tabSettings.addEventListener("click", function () { show(true); });
})();
