/* =====================================================================
   VAGAS — SHARED FORM HELPERS
   Validation rules and error display used by the rental and contact forms.
   ===================================================================== */

window.VAGAS_FORM_UTILS = (function () {
  /* ---------- Validators: return "" when valid, or an error message ---------- */

  function name(value) {
    const v = value.trim();
    if (!v) return "Enter your full name.";
    if (v.length < 3 || v.split(/\s+/).length < 2) return "Enter your first name and surname.";
    return "";
  }

  /** Normalises a phone number: keeps digits and a leading +. */
  function cleanPhone(value) {
    const v = value.trim();
    return (v.charAt(0) === "+" ? "+" : "") + v.replace(/\D/g, "");
  }

  /**
   * Accepts Botswana mobiles (71 234 567, +267 71 234 567, 26771234567)
   * and other international numbers written with a leading +.
   */
  function phone(value) {
    const v = cleanPhone(value);
    if (!v) return "Enter your phone number so VAGAS can reach you.";
    if (/^(\+?267)?7\d{7}$/.test(v)) return "";
    if (/^\+\d{8,15}$/.test(v)) return "";
    return "Enter a Botswana mobile number like 71 234 567, or an international number starting with +.";
  }

  /** Student ID: letters/digits only, 5 to 12 characters (BIUST IDs are 8 digits). */
  function studentId(value) {
    const v = value.replace(/[\s-]/g, "");
    if (!v) return "Enter your student ID.";
    return /^[A-Za-z0-9]{5,12}$/.test(v) ? "" : "Enter your student ID as shown on your student card, for example 24012345.";
  }

  /** Number as kept in VAGAS records: Botswana mobiles as 267XXXXXXXX, others unchanged. */
  function recordPhone(value) {
    const v = cleanPhone(value);
    const m = v.match(/^(?:\+?267)?(7\d{7})$/);
    return m ? "267" + m[1] : v;
  }

  /** Formats a valid number for display, e.g. "+267 71 234 567". */
  function formatPhone(value) {
    const v = cleanPhone(value);
    const m = v.match(/^(?:\+?267)?(7\d)(\d{3})(\d{3})$/);
    return m ? "+267 " + m[1] + " " + m[2] + " " + m[3] : v;
  }

  function email(value) {
    const v = value.trim();
    if (!v) return ""; // optional
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address, like name@example.com, or leave it blank.";
  }

  function required(value, message) {
    return String(value || "").trim() ? "" : message;
  }

  function minLength(value, n, message) {
    return String(value || "").trim().length >= n ? "" : message;
  }

  /** Date string (yyyy-mm-dd) must not be in the past. Optional. */
  function futureDate(value) {
    if (!value) return "";
    const picked = new Date(value + "T00:00:00");
    if (isNaN(picked)) return "Choose a valid date.";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return picked < today ? "Choose today or a date in the future." : "";
  }

  function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }

  function prettyDate(value) {
    if (!value) return "";
    const d = new Date(value + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  }

  /* ---------- Error display ----------
     Each field sits in <div class="field" data-field="key"> with
     a <p class="field__error" id="key-error"> inside it. */

  function setError(form, key, message) {
    const wrap = form.querySelector('[data-field="' + key + '"]');
    if (!wrap) return;
    const err = wrap.querySelector(".field__error");
    const controls = wrap.querySelectorAll("input, select, textarea");
    wrap.classList.toggle("has-error", !!message);
    if (err) err.textContent = message || "";
    controls.forEach(function (c) {
      if (message) c.setAttribute("aria-invalid", "true");
      else c.removeAttribute("aria-invalid");
    });
  }

  /** Shows a summary box listing the problems, with links to each field. */
  function showSummary(box, errors, labels) {
    const keys = Object.keys(errors).filter(function (k) { return errors[k]; });
    if (!keys.length) {
      box.hidden = true;
      box.innerHTML = "";
      return;
    }
    box.hidden = false;
    box.innerHTML =
      '<p class="form-alert__title">' +
      (keys.length === 1 ? "One detail needs fixing" : keys.length + " details need fixing") +
      "</p><ul>" +
      keys
        .map(function (k) {
          return '<li><a href="#' + (labels[k] ? labels[k].target : k) + '">' + (labels[k] ? labels[k].label : k) + ": " + errors[k] + "</a></li>";
        })
        .join("") +
      "</ul>";
    box.focus();
  }

  /** Copies text to the clipboard; resolves true/false. */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallback(); });
    }
    return Promise.resolve(fallback());

    function fallback() {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
  }

  return {
    name: name,
    phone: phone,
    cleanPhone: cleanPhone,
    formatPhone: formatPhone,
    recordPhone: recordPhone,
    studentId: studentId,
    email: email,
    required: required,
    minLength: minLength,
    futureDate: futureDate,
    todayISO: todayISO,
    prettyDate: prettyDate,
    setError: setError,
    showSummary: showSummary,
    copyText: copyText
  };
})();
