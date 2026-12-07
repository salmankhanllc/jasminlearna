/* ============================================================
   JasminLearna — Learners' Chat (chat.html)
   Accounts and messages live in Supabase:
     chat_users    (user_id, display_name, created_at)
     chat_messages (id, user_id, display_name, body, created_at)
   - Anyone signed in can read; you post and delete as yourself.
   - The teacher (profiles.role = 'admin') is badged "Teacher"
     and can delete any message.
   - Message text is only ever written with textContent — never
     as HTML — so nothing a user types can inject markup.
   In fallback mode (no Supabase client) the chat simply shows
   its "not available" panel.
   ============================================================ */
(function () {
  "use strict";

  var sb = window.JL_sb || null;

  /* ---------- elements ---------- */
  function $(id) { return document.getElementById(id); }
  var views = {
    offline: $("chat-offline"),
    auth: $("chat-auth"),
    name: $("chat-name"),
    room: $("chat-room")
  };
  var tabSignin = $("tab-signin"), tabSignup = $("tab-signup");
  var signinForm = $("signin-form"), signupForm = $("signup-form"), nameForm = $("name-form");
  var signinNote = $("signin-note"), signupNote = $("signup-note"), nameNote = $("name-note");
  var myNameEl = $("chat-myname"), signOutBtn = $("chat-signout");
  var listEl = $("chat-messages"), statusEl = $("chat-status");
  var sendForm = $("chat-send"), input = $("chat-input"),
      sendBtn = $("chat-send-btn"), sendNote = $("chat-send-note"),
      countEl = $("chat-count");

  /* ---------- state ---------- */
  var currentUser = null;
  var bootedFor = null;        // user id the room was started for
  var myName = null;
  var isAdmin = false;
  var adminIds = {};           // user_id -> true, for profiles.role = 'admin'
  var channel = null;
  var statusText = "Loading messages…";
  var statusIsErr = false;

  /* ---------- tiny storage helpers (pending chat name) ---------- */
  var NAME_KEY = "jl_chat_name";
  function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  function storeRemove(k) { try { window.localStorage.removeItem(k); } catch (e) {} }

  /* ---------- view + note helpers ---------- */
  function showView(which) {
    Object.keys(views).forEach(function (k) {
      if (views[k]) views[k].hidden = (k !== which);
    });
  }
  function note(el, msg, ok) {
    if (!el) return;
    el.textContent = msg || "";
    el.className = "form-note chat-note " + (msg ? (ok ? "ok" : "err") : "");
  }
  function friendlyErr(err, fallback) {
    var m = (err && err.message) || "";
    if (/invalid login credentials/i.test(m)) return "That email or password was not recognised. Please check them and try again.";
    if (/email not confirmed/i.test(m)) return "Please confirm your email first — open the confirmation link in your inbox, then sign in here.";
    if (/already registered|already been registered/i.test(m)) return "An account with this email already exists. Please sign in instead.";
    if (/password should be at least/i.test(m)) return "Please choose a password of at least 6 characters.";
    if (/unable to validate email|invalid format/i.test(m)) return "Please enter a valid email address.";
    return fallback || "Something went wrong. Please try again.";
  }
  function cleanName(raw) {
    return String(raw == null ? "" : raw).replace(/\s+/g, " ").trim().slice(0, 40);
  }

  /* ---------- tabs ---------- */
  function showTab(which) {
    var inMode = which === "signin";
    if (tabSignin) { tabSignin.classList.toggle("active", inMode); tabSignin.setAttribute("aria-selected", inMode ? "true" : "false"); }
    if (tabSignup) { tabSignup.classList.toggle("active", !inMode); tabSignup.setAttribute("aria-selected", inMode ? "false" : "true"); }
    if (signinForm) signinForm.hidden = !inMode;
    if (signupForm) signupForm.hidden = inMode;
  }
  if (tabSignin) tabSignin.addEventListener("click", function () { showTab("signin"); });
  if (tabSignup) tabSignup.addEventListener("click", function () { showTab("signup"); });

  /* ---------- auth forms ---------- */
  if (signupForm) signupForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = cleanName($("su-name").value);
    var email = ($("su-email").value || "").trim();
    var password = $("su-password").value || "";
    if (name.length < 2) { note(signupNote, "Please enter the name you would like to use in the chat.", false); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { note(signupNote, "Please enter a valid email address.", false); return; }
    if (password.length < 6) { note(signupNote, "Please choose a password of at least 6 characters.", false); return; }
    note(signupNote, "Creating your account…", true);
    /* Remember the chosen name: if email confirmation is required there
       is no session yet, and the chat_users row is written on first sign-in. */
    storeSet(NAME_KEY, name);
    sb.auth.signUp({
      email: email,
      password: password,
      options: {
        emailRedirectTo: new URL("chat.html", window.location.href).href,
        data: { display_name: name }
      }
    }).then(function (res) {
      if (res.error) {
        storeRemove(NAME_KEY);
        note(signupNote, friendlyErr(res.error), false);
        return;
      }
      if (res.data && res.data.session) {
        note(signupNote, "Account created — signing you in…", true);
        /* onAuthStateChange takes it from here */
      } else {
        note(signupNote, "Account created. Please check your email and click the confirmation link, then come back here and sign in.", true);
      }
    });
  });

  if (signinForm) signinForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var email = ($("si-email").value || "").trim();
    var password = $("si-password").value || "";
    if (!email || !password) { note(signinNote, "Please enter your email and password.", false); return; }
    note(signinNote, "Signing you in…", true);
    sb.auth.signInWithPassword({ email: email, password: password }).then(function (res) {
      if (res.error) {
        note(signinNote, friendlyErr(res.error), false);
        return;
      }
      note(signinNote, "", true);
      /* onAuthStateChange takes it from here */
    });
  });

  if (nameForm) nameForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var name = cleanName($("nm-name").value);
    if (name.length < 2) { note(nameNote, "Please enter the name you would like to use in the chat.", false); return; }
    if (!currentUser) return;
    note(nameNote, "Saving…", true);
    saveChatUser(currentUser.id, name).then(function (ok) {
      if (ok) startRoom(name);
      else note(nameNote, "That name could not be saved. Please try again.", false);
    });
  });

  if (signOutBtn) signOutBtn.addEventListener("click", function () {
    unsubscribe();
    sb.auth.signOut().then(function () {
      currentUser = null; bootedFor = null; myName = null; isAdmin = false;
      showView("auth");
    });
  });

  /* ---------- profile / chat_users ---------- */
  function saveChatUser(userId, name) {
    return sb.from("chat_users")
      .insert({ user_id: userId, display_name: name })
      .then(function (res) { return !res.error; })
      .catch(function () { return false; });
  }

  function loadAdminIds(userId) {
    return sb.from("profiles").select("id, role").eq("role", "admin")
      .then(function (res) {
        adminIds = {};
        if (!res.error && res.data) {
          res.data.forEach(function (r) { adminIds[r.id] = true; });
        }
        isAdmin = !!adminIds[userId];
      })
      .catch(function () { adminIds = {}; isAdmin = false; });
  }

  function ensureProfile(user) {
    sb.from("chat_users").select("display_name")
      .eq("user_id", user.id).maybeSingle()
      .then(function (res) {
        if (!res.error && res.data && res.data.display_name) {
          startRoom(res.data.display_name);
          return;
        }
        /* First sign-in after email confirmation: use the name chosen
           at sign-up, if we still have it. */
        var pending = cleanName(storeGet(NAME_KEY));
        if (pending.length >= 2) {
          saveChatUser(user.id, pending).then(function (ok) {
            if (ok) { storeRemove(NAME_KEY); startRoom(pending); }
            else showView("name");
          });
        } else {
          showView("name");
        }
      })
      .catch(function () { showView("name"); });
  }

  /* ---------- session handling ---------- */
  function handleSession(session) {
    if (!session || !session.user) {
      currentUser = null; bootedFor = null; myName = null; isAdmin = false;
      unsubscribe();
      showView("auth");
      return;
    }
    if (bootedFor === session.user.id) return; // already running for this user
    bootedFor = session.user.id;
    currentUser = session.user;
    ensureProfile(session.user);
  }

  /* ---------- the room ---------- */
  function startRoom(name) {
    myName = name;
    if (myNameEl) myNameEl.textContent = name;
    showView("room");
    loadAdminIds(currentUser.id).then(function () {
      loadMessages();
      subscribe();
    });
  }

  function setStatus(text, isErr) {
    statusText = text; statusIsErr = !!isErr;
    refreshStatus();
  }
  function refreshStatus() {
    if (!statusEl || !listEl) return;
    var hasMsgs = !!listEl.querySelector(".chat-msg");
    statusEl.hidden = hasMsgs;
    if (!hasMsgs) {
      statusEl.textContent = statusText;
      statusEl.className = "chat-status" + (statusIsErr ? " err" : "");
    }
  }
  function nearBottom() {
    return listEl.scrollHeight - listEl.scrollTop - listEl.clientHeight < 140;
  }
  function scrollToBottom() {
    listEl.scrollTop = listEl.scrollHeight;
  }

  function fmtTime(ts) {
    var d = new Date(ts);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) +
      ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  }

  function messageEl(m) {
    var wrap = document.createElement("div");
    wrap.className = "chat-msg" + (currentUser && m.user_id === currentUser.id ? " own" : "");
    wrap.setAttribute("data-id", String(m.id));

    var head = document.createElement("div");
    head.className = "chat-msg-head";

    var name = document.createElement("span");
    name.className = "chat-msg-name";
    name.textContent = m.display_name || "Learner";
    head.appendChild(name);

    if (adminIds[m.user_id]) {
      var badge = document.createElement("span");
      badge.className = "teacher-badge";
      badge.textContent = "Teacher";
      head.appendChild(badge);
    }

    var time = document.createElement("time");
    time.className = "chat-msg-time";
    time.textContent = fmtTime(m.created_at);
    head.appendChild(time);

    if (currentUser && (m.user_id === currentUser.id || isAdmin)) {
      var del = document.createElement("button");
      del.type = "button";
      del.className = "chat-del";
      del.textContent = "×";
      del.title = "Delete this message";
      del.setAttribute("aria-label", "Delete this message");
      del.addEventListener("click", function () { deleteMessage(m.id); });
      head.appendChild(del);
    }

    var body = document.createElement("p");
    body.className = "chat-msg-body";
    body.textContent = m.body || "";

    wrap.appendChild(head);
    wrap.appendChild(body);
    return wrap;
  }

  function addMessage(m, forceScroll) {
    if (!m || m.id == null) return;
    if (listEl.querySelector('[data-id="' + m.id + '"]')) return; // already shown
    var stick = forceScroll || nearBottom();
    listEl.appendChild(messageEl(m));
    refreshStatus();
    if (stick) scrollToBottom();
  }

  function removeMessage(id) {
    var el = listEl.querySelector('[data-id="' + id + '"]');
    if (el) el.remove();
    if (!listEl.querySelector(".chat-msg")) setStatus("No messages yet — say hello and start the conversation!", false);
    refreshStatus();
  }

  function loadMessages() {
    setStatus("Loading messages…", false);
    sb.from("chat_messages")
      .select("id, user_id, display_name, body, created_at")
      .order("created_at", { ascending: false })
      .limit(50)
      .then(function (res) {
        if (res.error || !res.data) {
          setStatus("Messages could not be loaded. Please check your connection and refresh the page.", true);
          return;
        }
        /* newest-first from the query -> reverse into reading order */
        listEl.querySelectorAll(".chat-msg").forEach(function (n) { n.remove(); });
        res.data.slice().reverse().forEach(function (m) {
          listEl.appendChild(messageEl(m));
        });
        if (!res.data.length) setStatus("No messages yet — say hello and start the conversation!", false);
        refreshStatus();
        scrollToBottom();
      })
      .catch(function () {
        setStatus("Messages could not be loaded. Please check your connection and refresh the page.", true);
      });
  }

  function deleteMessage(id) {
    sb.from("chat_messages").delete().eq("id", id).then(function (res) {
      if (res.error) {
        note(sendNote, "That message could not be deleted.", false);
        return;
      }
      removeMessage(id);
    });
  }

  /* ---------- sending ---------- */
  function updateCount() {
    if (countEl && input) countEl.textContent = String(input.value.length);
  }
  function sendMessage() {
    if (!currentUser || !myName) return;
    var body = (input.value || "").trim();
    if (!body) return;
    if (body.length > 500) {
      note(sendNote, "Messages are limited to 500 characters.", false);
      return;
    }
    sendBtn.disabled = true;
    sb.from("chat_messages")
      .insert({ user_id: currentUser.id, display_name: myName, body: body })
      .select("id, user_id, display_name, body, created_at")
      .single()
      .then(function (res) {
        sendBtn.disabled = false;
        if (res.error) {
          note(sendNote, friendlyErr(res.error, "Your message could not be sent. Please try again."), false);
          return;
        }
        note(sendNote, "", true);
        input.value = "";
        updateCount();
        addMessage(res.data, true); /* realtime echo is de-duplicated by id */
        input.focus();
      });
  }
  if (sendForm) sendForm.addEventListener("submit", function (ev) {
    ev.preventDefault();
    sendMessage();
  });
  if (input) {
    input.addEventListener("input", updateCount);
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" && !ev.shiftKey) {
        ev.preventDefault();
        sendMessage();
      }
    });
  }

  /* ---------- realtime ---------- */
  function subscribe() {
    if (channel) return;
    try {
      channel = sb.channel("jl-learners-chat")
        .on("postgres_changes",
          { event: "INSERT", schema: "public", table: "chat_messages" },
          function (payload) { addMessage(payload.new, false); })
        .on("postgres_changes",
          { event: "DELETE", schema: "public", table: "chat_messages" },
          function (payload) {
            if (payload.old && payload.old.id != null) removeMessage(payload.old.id);
          })
        .subscribe();
    } catch (e) {
      channel = null; /* live updates off; the list still loads and sends */
    }
  }
  function unsubscribe() {
    if (channel && sb) {
      try { sb.removeChannel(channel); } catch (e) {}
      channel = null;
    }
  }

  /* ---------- boot ---------- */
  if (!sb) {
    showView("offline");
    return;
  }
  showView("auth");
  sb.auth.getSession().then(function (res) {
    handleSession(res.data && res.data.session);
  });
  sb.auth.onAuthStateChange(function (_event, session) {
    handleSession(session);
  });
})();
