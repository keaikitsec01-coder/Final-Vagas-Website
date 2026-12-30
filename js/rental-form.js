/* =====================================================================
   VAGAS — RENTAL INQUIRY FORM (rent.html)
   Validates the form, builds a structured WhatsApp message and opens
   WhatsApp. Nothing is stored on a server: an inquiry only reaches VAGAS
   when the student presses Send in WhatsApp.

   FUTURE: when a backend exists, send `payload` to it inside
   submitInquiry() before (or instead of) opening WhatsApp.
   ===================================================================== */

(function () {
  const form = document.querySelector("[data-rental-form]");
  if (!form) return;

  const cfg = window.VAGAS_CONFIG;
  const U = window.VAGAS_FORM_UTILS;
  const P = window.VAGAS_PRICING;
  const WA = window.VAGAS_WA;

  const els = {
    institution: form.querySelector("#institution"),
    institutionOtherWrap: form.querySelector('[data-field="institutionOther"]'),
    institutionOther: form.querySelector("#institutionOther"),
    institutionNote: form.querySelector("[data-institution-note]"),
    programme: form.querySelector("#programme"),
    programmeWrap: form.querySelector('[data-field="programme"]'),
    programmeOther: form.querySelector("#programmeOther"),
    programmeOtherWrap: form.querySelector('[data-field="programmeOther"]'),
    programmeOtherLabel: form.querySelector('label[for="programmeOther"] .label-text'),
    level: form.querySelector("#levelOfStudy"),
    accommodationGroup: form.querySelector("[data-accommodation-options]"),
    locationLabel: form.querySelector('label[for="location"] .label-text'),
    locationHint: form.querySelector("#location-hint"),
    location: form.querySelector("#location"),
    packageGroup: form.querySelector("[data-package-options]"),
    startDate: form.querySelector("#startDate"),
    notes: form.querySelector("#notes"),
    notesCount: form.querySelector("[data-notes-count]"),
    summary: form.querySelector("[data-form-summary]"),
    submit: form.querySelector('button[type="submit"]')
  };
  const success = document.querySelector("[data-form-success]");
  const selectionPanel = document.querySelector("[data-selection]");

  /* Labels used in the error summary */
  const LABELS = {
    firstName: { label: "Name", target: "firstName" },
    surname: { label: "Surname", target: "surname" },
    phone: { label: "Contact number", target: "phone" },
    studentId: { label: "Student ID", target: "studentId" },
    email: { label: "Email", target: "email" },
    institution: { label: "Institution", target: "institution" },
    institutionOther: { label: "Institution name", target: "institutionOther" },
    programme: { label: "Programme of study", target: "programme" },
    programmeOther: { label: "Programme of study", target: "programmeOther" },
    levelOfStudy: { label: "Level of study", target: "levelOfStudy" },
    accommodationType: { label: "Residence type", target: "acc-" + cfg.accommodationTypes[0].id },
    location: { label: "Accommodation", target: "location" },
    package: { label: "Fridge size", target: "pkg-" + cfg.packages[0].id },
    startDate: { label: "Start date", target: "startDate" },
    consent: { label: "Confirmation", target: "consent" }
  };

  /* ---------- Build options from config ---------- */

  function buildInstitutions() {
    const opts = ['<option value="">Choose your institution</option>'];
    cfg.institutions.forEach(function (i) {
      opts.push(
        '<option value="' + i.id + '">' + i.shortName + " – " + i.name +
        (i.status === "active" ? "" : " (coming soon)") + "</option>"
      );
    });
    opts.push('<option value="other">Other institution</option>');
    els.institution.innerHTML = opts.join("");
  }

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  function buildLevels() {
    els.level.innerHTML = ['<option value="">Choose your level</option>']
      .concat(cfg.levelsOfStudy.map(function (l) { return '<option value="' + esc(l) + '">' + esc(l) + "</option>"; }))
      .join("");
  }

  /**
   * Programme list depends on the institution:
   * - institution with a list in config → drop-down grouped by school (+ "Other programme")
   * - any other institution → the student types their programme
   * - none chosen yet → disabled drop-down asking for the institution first
   */
  function buildProgrammes() {
    const instId = els.institution.value;
    const inst = cfg.institutions.find(function (i) { return i.id === instId; });
    const groups = inst && inst.programmes ? (cfg.programmes || {})[inst.programmes] : null;
    const previous = els.programme.value;

    if (!instId) {
      els.programmeWrap.hidden = false;
      els.programme.disabled = true;
      els.programme.innerHTML = '<option value="">Choose your institution first</option>';
    } else if (groups && groups.length) {
      els.programmeWrap.hidden = false;
      els.programme.disabled = false;
      els.programme.innerHTML =
        '<option value="">Choose your programme</option>' +
        groups.map(function (g) {
          return '<optgroup label="' + esc(g.school) + '">' +
            g.list.map(function (name) { return '<option value="' + esc(name) + '">' + esc(name) + "</option>"; }).join("") +
            "</optgroup>";
        }).join("") +
        '<option value="other">Other programme</option>';
      if (previous && Array.prototype.some.call(els.programme.options, function (o) { return o.value === previous; })) els.programme.value = previous;
    } else {
      els.programmeWrap.hidden = true;
      els.programme.disabled = false;
      els.programme.innerHTML = '<option value="">Choose your programme</option>';
    }
    updateProgrammeOther();
  }

  /** Free-text programme: shown for "Other programme" or institutions without a list. */
  function updateProgrammeOther() {
    const typed = els.programmeWrap.hidden || els.programme.value === "other";
    els.programmeOtherWrap.hidden = !typed;
    els.programmeOtherLabel.textContent = els.programmeWrap.hidden ? "Programme of study" : "Name of your programme";
    if (!typed) U.setError(form, "programmeOther", "");
    if (els.programmeWrap.hidden) U.setError(form, "programme", "");
  }

  /** The programme exactly as it should appear in the message. */
  function programmeValue() {
    if (els.programmeWrap.hidden || els.programme.value === "other") return els.programmeOther.value.trim();
    return els.programme.value;
  }

  function buildAccommodation() {
    els.accommodationGroup.innerHTML = cfg.accommodationTypes
      .map(function (a) {
        return (
          '<label class="choice" for="acc-' + a.id + '">' +
          '<input type="radio" name="accommodationType" id="acc-' + a.id + '" value="' + a.id + '">' +
          '<span class="choice__box"><span class="choice__title">' + a.label + "</span></span></label>"
        );
      })
      .join("");
  }

  function buildPackages() {
    els.packageGroup.innerHTML = P.allPackages()
      .map(function (pk) {
        const detail =
          pk.litres + " litres, plus " + P.format(pk.serviceFee) + " service fee (" + P.feeCoversText() + "). Total per semester: " + P.format(pk.total);
        return (
          '<label class="choice choice--package" for="pkg-' + pk.id + '">' +
          '<input type="radio" name="package" id="pkg-' + pk.id + '" value="' + pk.id + '">' +
          '<span class="choice__box">' +
          (pk.image ? '<img class="choice__img" src="' + pk.image + '" alt="" width="800" height="800">' : "") +
          '<span class="choice__title">' + pk.name + "</span>" +
          '<span class="choice__price">' + P.format(pk.rental) + " <small>" + pk.perLabel + "</small></span>" +
          '<span class="choice__detail">' + detail + "</span>" +
          "</span></label>"
        );
      })
      .join("");
  }

  /* ---------- Dynamic behaviour ---------- */

  function onInstitutionChange() {
    const val = els.institution.value;
    const inst = cfg.institutions.find(function (i) { return i.id === val; });
    const isOther = val === "other";

    els.institutionOtherWrap.hidden = !isOther;
    if (!isOther) U.setError(form, "institutionOther", "");

    let note = "";
    if (isOther) {
      note = "VAGAS currently serves " + activeNames() + ". You can still send an inquiry to register your interest.";
    } else if (inst && inst.status !== "active") {
      note = "VAGAS isn't available at " + inst.shortName + " yet. You can still send an inquiry to register your interest.";
    }
    els.institutionNote.textContent = note;
    els.institutionNote.hidden = !note;
  }

  function activeNames() {
    return cfg.institutions
      .filter(function (i) { return i.status === "active"; })
      .map(function (i) { return i.shortName; })
      .join(", ");
  }

  function onAccommodationChange() {
    const val = getRadio("accommodationType");
    const acc = cfg.accommodationTypes.find(function (a) { return a.id === val; });
    if (acc) {
      els.locationLabel.textContent = acc.locationLabel;
      els.locationHint.textContent = acc.locationHint;
    }
  }

  function updateSelection() {
    if (!selectionPanel) return;
    const pk = P.getPackage(getRadio("package"));
    if (!pk) {
      selectionPanel.innerHTML =
        '<p class="selection__empty">Choose a fridge size and its price breakdown will appear here.</p>';
      return;
    }
    const rows = pk.lineItems
      .map(function (li) { return "<div><dt>" + li.label + "</dt><dd>" + P.format(li.amount) + "</dd></div>"; })
      .join("");
    selectionPanel.innerHTML =
      '<p class="selection__name">' + pk.name + "</p>" +
      '<p class="selection__price">' + P.format(pk.rental) + " <span>" + pk.perLabel + " + service fee</span></p>" +
      '<dl class="selection__rows">' + rows +
      '<div class="is-total"><dt>Total ' + pk.perLabel + "</dt><dd>" + P.format(pk.total) + "</dd></div></dl>";
  }

  function getRadio(name) {
    const checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  function setRadio(name, value) {
    const input = form.querySelector('input[name="' + name + '"][value="' + value + '"]');
    if (input) input.checked = true;
  }

  /* ---------- Validation ---------- */

  function validateField(key) {
    const f = form.elements;
    let msg = "";
    switch (key) {
      case "firstName": msg = U.minLength(f.firstName.value, 2, "Enter your name."); break;
      case "surname": msg = U.minLength(f.surname.value, 2, "Enter your surname."); break;
      case "phone": msg = U.phone(f.phone.value); break;
      case "studentId": msg = U.studentId(f.studentId.value); break;
      case "email": msg = U.email(f.email.value); break;
      case "institution": msg = U.required(f.institution.value, "Choose your institution."); break;
      case "institutionOther":
        msg = f.institution.value === "other" ? U.required(f.institutionOther.value, "Enter the name of your institution.") : "";
        break;
      case "programme":
        msg = els.programmeWrap.hidden ? "" : U.required(els.programme.value, els.programme.disabled ? "Choose your institution, then your programme." : "Choose your programme of study.");
        break;
      case "programmeOther":
        msg = els.programmeOtherWrap.hidden ? "" : U.minLength(f.programmeOther.value, 3, "Enter your programme of study.");
        break;
      case "levelOfStudy": msg = U.required(f.levelOfStudy.value, "Choose your level of study."); break;
      case "accommodationType": msg = U.required(getRadio("accommodationType"), "Choose on campus or off campus."); break;
      case "location": msg = U.minLength(f.location.value, 3, "Enter your accommodation, for example: Block C, room 12."); break;
      case "package": msg = U.required(getRadio("package"), "Choose a fridge size."); break;
      case "startDate": msg = U.futureDate(f.startDate.value); break;
      case "consent": msg = f.consent.checked ? "" : "Tick this box to confirm you understand this is an inquiry."; break;
    }
    U.setError(form, key, msg);
    return msg;
  }

  function validateAll() {
    const errors = {};
    Object.keys(LABELS).forEach(function (k) {
      const m = validateField(k);
      if (m) errors[k] = m;
    });
    return errors;
  }

  /* ---------- Message ---------- */

  function makeReference() {
    const d = new Date();
    const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return "VG-" + ymd + "-" + rand;
  }

  function collect() {
    const f = form.elements;
    const instId = f.institution.value;
    const inst = cfg.institutions.find(function (i) { return i.id === instId; });
    const acc = cfg.accommodationTypes.find(function (a) { return a.id === getRadio("accommodationType"); });
    return {
      reference: makeReference(),
      firstName: f.firstName.value.trim(),
      surname: f.surname.value.trim(),
      phone: U.recordPhone(f.phone.value),
      studentId: f.studentId.value.replace(/[\s-]/g, "").toUpperCase(),
      email: f.email.value.trim(),
      institutionId: instId,
      institution: instId === "other" ? f.institutionOther.value.trim() : inst ? inst.shortName + " (" + inst.name + ")" : "",
      programme: programmeValue(),
      levelOfStudy: f.levelOfStudy.value,
      residenceType: acc ? (acc.recordValue || acc.label) : "",
      accommodation: f.location.value.trim(),
      packageId: getRadio("package"),
      packageSummary: P.summaryText(getRadio("package")),
      startDate: f.startDate.value,
      notes: f.notes.value.trim(),
      createdAt: new Date().toISOString()
    };
  }

  function buildMessage(d) {
    const lines = [
      "Hello VAGAS, I'd like to request a fridge rental.",
      "",
      "*Rental inquiry " + d.reference + "*",
      "Name: " + d.firstName,
      "Surname: " + d.surname,
      "Contact number: " + d.phone,
      "Student ID: " + d.studentId,
      "Accommodation: " + d.accommodation,
      "Residence type: " + d.residenceType,
      "Programme: " + d.programme,
      "Level of study: " + d.levelOfStudy,
      "Institution: " + d.institution
    ];
    if (d.email) lines.push("Email: " + d.email);
    lines.push(
      "",
      "Fridge: " + d.packageSummary,
      "Preferred start date: " + (d.startDate ? U.prettyDate(d.startDate) : "Flexible")
    );
    if (d.notes) lines.push("Additional information: " + d.notes);
    lines.push("", "I understand this is an inquiry and that VAGAS will confirm availability and rental arrangements.");
    return lines.join("\n");
  }

  /* ---------- Submit ---------- */

  function submitInquiry(payload, message) {
    // FUTURE: if (cfg.features.inquiryApi) { fetch(cfg.features.inquiryApi, { method: "POST", body: JSON.stringify(payload) }) }
    return WA.open(message);
  }

  function showSuccess(payload, message, opened) {
    success.querySelector("[data-success-ref]").textContent = payload.reference;
    success.querySelector("[data-success-message]").textContent = message;
    const link = success.querySelector("[data-success-wa]");
    link.href = WA.buildUrl(message);
    success.querySelector("[data-success-lead]").textContent = opened
      ? "WhatsApp has opened with your details filled in. Press Send in WhatsApp to deliver your inquiry to VAGAS."
      : "Your browser stopped WhatsApp from opening automatically. Use the button below to open it, then press Send.";
    success.querySelector("[data-success-nonumber]").hidden = WA.isConfigured();

    form.hidden = true;
    success.hidden = false;
    success.focus();
    window.scrollTo({ top: success.getBoundingClientRect().top + window.scrollY - 100, behavior: "smooth" });

    const copyBtn = success.querySelector("[data-copy-message]");
    copyBtn.onclick = function () {
      U.copyText(message).then(function (ok) {
        copyBtn.querySelector("span:last-child").textContent = ok ? "Message copied" : "Copy failed: select the text above";
      });
    };
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const errors = validateAll();
    U.showSummary(els.summary, errors, LABELS);
    if (Object.keys(errors).length) return;

    const payload = collect();
    const message = buildMessage(payload);
    const opened = submitInquiry(payload, message);
    showSuccess(payload, message, opened);
  });

  success.querySelector("[data-edit-inquiry]").addEventListener("click", function () {
    success.hidden = true;
    form.hidden = false;
    form.querySelector("#firstName").focus();
  });

  /* Validate a field when the user leaves it; clear errors as they fix them */
  form.addEventListener("focusout", function (e) {
    const wrap = e.target.closest("[data-field]");
    if (!wrap || e.target.value === "") return;
    validateField(wrap.getAttribute("data-field"));
  });
  form.addEventListener("input", function (e) {
    const wrap = e.target.closest("[data-field]");
    if (wrap && wrap.classList.contains("has-error")) validateField(wrap.getAttribute("data-field"));
  });
  form.addEventListener("change", function (e) {
    if (e.target.name === "institution") { onInstitutionChange(); buildProgrammes(); }
    if (e.target.name === "programme") updateProgrammeOther();
    if (e.target.name === "accommodationType") onAccommodationChange();
    if (e.target.name === "package") {
      updateSelection();
      try { sessionStorage.setItem("vagas-package", e.target.value); } catch (err) { /* ignore */ }
    }
    const wrap = e.target.closest("[data-field]");
    if (wrap && (e.target.type === "radio" || e.target.type === "checkbox" || e.target.tagName === "SELECT")) {
      validateField(wrap.getAttribute("data-field"));
    }
  });

  els.notes.addEventListener("input", function () {
    els.notesCount.textContent = els.notes.value.length + " / " + els.notes.maxLength;
  });

  /* ---------- Init ---------- */
  buildInstitutions();
  buildProgrammes();
  buildLevels();
  buildAccommodation();
  buildPackages();
  els.startDate.min = U.todayISO();

  // Pre-select a package from ?package=... or an earlier choice
  const fromUrl = new URLSearchParams(window.location.search).get("package");
  let remembered = null;
  try { remembered = sessionStorage.getItem("vagas-package"); } catch (e) { /* ignore */ }
  const preset = [fromUrl, remembered].find(function (id) {
    return id && cfg.packages.some(function (p) { return p.id === id; });
  });
  if (preset) setRadio("package", preset);
  updateSelection();
})();
