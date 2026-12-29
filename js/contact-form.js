/* =====================================================================
   VAGAS — CONTACT FORM (contact.html)
   Sends the message through WhatsApp, like the rental form.
   No backend is involved.
   ===================================================================== */

(function () {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const U = window.VAGAS_FORM_UTILS;
  const WA = window.VAGAS_WA;
  const summary = form.querySelector("[data-form-summary]");
  const done = document.querySelector("[data-contact-success]");

  const LABELS = {
    contactName: { label: "Name", target: "contactName" },
    contactPhone: { label: "Phone number", target: "contactPhone" },
    contactTopic: { label: "Topic", target: "contactTopic" },
    contactMessage: { label: "Message", target: "contactMessage" }
  };

  function validateField(key) {
    const f = form.elements;
    let msg = "";
    if (key === "contactName") msg = U.required(f.contactName.value, "Enter your name.");
    if (key === "contactPhone") msg = f.contactPhone.value.trim() ? U.phone(f.contactPhone.value) : "";
    if (key === "contactTopic") msg = U.required(f.contactTopic.value, "Choose what your message is about.");
    if (key === "contactMessage") msg = U.minLength(f.contactMessage.value, 5, "Write a short message.");
    U.setError(form, key, msg);
    return msg;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const errors = {};
    Object.keys(LABELS).forEach(function (k) {
      const m = validateField(k);
      if (m) errors[k] = m;
    });
    U.showSummary(summary, errors, LABELS);
    if (Object.keys(errors).length) return;

    const f = form.elements;
    const lines = [
      "Hello VAGAS,",
      "",
      "*" + f.contactTopic.value + "*",
      f.contactMessage.value.trim(),
      "",
      "From: " + f.contactName.value.trim()
    ];
    if (f.contactPhone.value.trim()) lines.push("Phone: " + U.formatPhone(f.contactPhone.value));
    const message = lines.join("\n");

    const opened = WA.open(message);
    done.querySelector("[data-contact-wa]").href = WA.buildUrl(message);
    done.querySelector("[data-contact-lead]").textContent = opened
      ? "WhatsApp has opened with your message. Press Send in WhatsApp to deliver it."
      : "Your browser stopped WhatsApp from opening. Use the button below, then press Send.";
    form.hidden = true;
    done.hidden = false;
    done.focus();
  });

  done.querySelector("[data-contact-reset]").addEventListener("click", function () {
    form.reset();
    done.hidden = true;
    form.hidden = false;
    form.elements.contactName.focus();
  });

  form.addEventListener("input", function (e) {
    const wrap = e.target.closest("[data-field]");
    if (wrap && wrap.classList.contains("has-error")) validateField(wrap.getAttribute("data-field"));
  });
})();
