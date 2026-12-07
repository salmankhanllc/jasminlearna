/* JasminLearna — contact form: saves to Supabase contact_messages.
   In fallback mode (Supabase not yet configured) it does NOT fake-save:
   it tells the visitor honestly that the form opens after setup. */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = document.getElementById("contact-note");
      function show(msg, ok) { note.textContent = msg; note.className = "form-note " + (ok ? "ok" : "err"); }
      var name = document.getElementById("c-name").value.trim();
      var email = document.getElementById("c-email").value.trim();
      var subject = document.getElementById("c-subject").value.trim();
      var message = document.getElementById("c-message").value.trim();
      if (!name || !email || !message) { show("Please fill in your name, email and message.", false); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { show("Please enter a valid email address.", false); return; }
      if (!window.JL_sb) {
        show("The contact form opens once the site setup is complete. Please check back soon.", false);
        return;
      }
      window.JL_sb.from("contact_messages")
        .insert({ name: name, email: email, subject: subject, message: message })
        .then(function (res) {
          if (res.error) { show("Something went wrong sending your message. Please try again later.", false); return; }
          form.reset();
          show("Thank you — your message has been received. We will reply by email.", true);
        });
    });
  });
})();
