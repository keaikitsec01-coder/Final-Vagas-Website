/* =====================================================================
   VAGAS — MAIN SITE BEHAVIOUR
   Runs on every page after config.js, icons.js, whatsapp.js,
   components.js and pricing.js.
   ===================================================================== */

(function () {
  const cfg = window.VAGAS_CONFIG;
  const icon = window.VAGAS_ICONS.svg;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.documentElement.classList.add("js");

  /* ---------- Icons: <span data-icon="name"> ---------- */
  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (el) {
      if (!el.firstElementChild) el.innerHTML = icon(el.getAttribute("data-icon"));
      el.setAttribute("aria-hidden", "true");
    });
  }

  /* ---------- Placeholders ----------
     <span class="ph" data-public="Neutral public text">Owner note</span>
     When showPlaceholderMarkers is false, the public text is shown instead. */
  function placeholder(ownerText, publicText) {
    return '<span class="ph" data-public="' + publicText.replace(/"/g, "&quot;") + '">' + ownerText + "</span>";
  }

  function processPlaceholders() {
    if (cfg.site.showPlaceholderMarkers) return;
    document.querySelectorAll(".ph").forEach(function (el) {
      el.textContent = el.getAttribute("data-public") || "";
      el.classList.remove("ph");
    });
    document.querySelectorAll("[data-sample-section]").forEach(function (el) {
      el.hidden = true;
    });
  }

  /* ---------- Campus list: <ul data-campuses> ---------- */
  function renderCampuses() {
    document.querySelectorAll("[data-campuses]").forEach(function (list) {
      list.innerHTML = cfg.institutions
        .map(function (inst) {
          const active = inst.status === "active";
          return (
            '<li class="campus' + (active ? " campus--active" : "") + (inst.logo ? " campus--logo" : "") + '">' +
            (inst.logo
              ? '<span class="campus__logo"><img src="' + inst.logo + '" alt="' + inst.name + ' logo" loading="lazy"></span>'
              : "") +
            '<span class="campus__short">' + inst.shortName + "</span>" +
            '<span class="campus__name">' + inst.name +
            (inst.location ? '<span class="campus__loc">' + inst.location + "</span>" : "") + "</span>" +
            '<span class="campus__status">' + (active ? "Now serving" : "Coming soon") + "</span>" +
            "</li>"
          );
        })
        .join("");
    });

    // Plain-text list of active campuses, e.g. in FAQ answers
    const active = cfg.institutions.filter(function (i) { return i.status === "active"; });
    const soon = cfg.institutions.filter(function (i) { return i.status !== "active"; });
    document.querySelectorAll("[data-active-campuses]").forEach(function (el) {
      el.textContent = active.map(function (i) { return i.name + " (" + i.shortName + ")"; }).join(", ");
    });
    document.querySelectorAll("[data-active-campuses-short]").forEach(function (el) {
      el.textContent = active.map(function (i) { return i.shortName; }).join(", ");
    });
    document.querySelectorAll("[data-soon-campuses]").forEach(function (el) {
      el.textContent = soon.map(function (i) { return i.shortName; }).join(", ");
    });
  }

  /* ---------- Contact details: <div data-contact-details> ---------- */
  function renderContactDetails() {
    const b = cfg.business;
    document.querySelectorAll("[data-contact-details]").forEach(function (wrap) {
      const socials = Object.keys(b.social).filter(function (k) { return b.social[k]; });
      const socialHTML = socials.length
        ? socials
            .map(function (k) {
              const label = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X" }[k] || k;
              return '<a href="' + b.social[k] + '" target="_blank" rel="noopener">' + label + "</a>";
            })
            .join(" &nbsp;/&nbsp; ")
        : placeholder("Add social media links in js/config.js", "Social media pages coming soon.");

      const rows = [
        ["whatsapp", "WhatsApp",
          b.phoneDisplay
            ? '<a data-whatsapp href="#">' + b.phoneDisplay + "</a>"
            : '<a data-whatsapp href="#">Message VAGAS on WhatsApp</a>'],
        ["mail", "Email",
          b.email ? '<a href="mailto:' + b.email + '">' + b.email + "</a>"
                  : placeholder("Add the business email in js/config.js", "Email address coming soon. Please use WhatsApp for now.")],
        ["pin", "Where we operate", b.operatingArea],
        ["clock", "Hours",
          b.hours ? b.hours
                  : placeholder("Add business hours in js/config.js", "Send a WhatsApp message any time and we'll reply as soon as we can.")],
        ["users", "Social media", socialHTML]
      ];
      wrap.innerHTML =
        '<dl class="contact-list">' +
        rows
          .map(function (r) {
            return '<div class="contact-list__row"><dt><span data-icon="' + r[0] + '"></span>' + r[1] + "</dt><dd>" + r[2] + "</dd></div>";
          })
          .join("") +
        "</dl>";
    });
  }

  /* ---------- Header: sticky shadow + mobile menu ---------- */
  function initHeader() {
    const header = document.querySelector("[data-header]");
    if (!header) return;
    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".site-nav");

    function onScroll() {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function setOpen(open) {
      header.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () {
      setOpen(!header.classList.contains("is-open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && header.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 960px)").addEventListener("change", function (mq) {
      if (mq.matches) setOpen(false);
    });
  }

  /* ---------- FAQ accordion ----------
     Markup: <div class="accordion"><div class="accordion__item">
               <h3 class="accordion__q">Question</h3>
               <div class="accordion__a">Answer</div></div></div>
     Without JavaScript every answer stays visible. */
  let accordionCount = 0;
  function initAccordions() {
    document.querySelectorAll(".accordion").forEach(function (acc) {
      acc.querySelectorAll(".accordion__item").forEach(function (item) {
        const q = item.querySelector(".accordion__q");
        const a = item.querySelector(".accordion__a");
        if (!q || !a) return;
        const id = "faq-" + ++accordionCount;

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "accordion__trigger";
        btn.id = id + "-q";
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", id + "-a");
        btn.innerHTML = '<span>' + q.innerHTML + '</span><span class="accordion__sign" aria-hidden="true"></span>';
        q.innerHTML = "";
        q.appendChild(btn);

        a.id = id + "-a";
        a.setAttribute("role", "region");
        a.setAttribute("aria-labelledby", btn.id);
        a.innerHTML = '<div class="accordion__inner">' + a.innerHTML + "</div>";
        a.inert = true;

        btn.addEventListener("click", function () {
          const open = btn.getAttribute("aria-expanded") !== "true";
          btn.setAttribute("aria-expanded", String(open));
          item.classList.toggle("is-open", open);
          a.inert = !open;
        });
      });
    });
  }

  /* ---------- Gentle reveal for [data-reveal] (used sparingly) ---------- */
  function initReveal() {
    const items = document.querySelectorAll("[data-reveal]");
    if (!items.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Back to top ---------- */
  function initBackToTop() {
    const btn = document.querySelector("[data-back-to-top]");
    if (!btn) return;
    function onScroll() {
      btn.classList.toggle("is-visible", window.scrollY > 640);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      const skip = document.querySelector(".brand");
      if (skip) skip.focus({ preventScroll: true });
    });
  }

  /* ---------- Structured data (SEO) ---------- */
  function injectStructuredData() {
    const b = cfg.business;
    const P = window.VAGAS_PRICING;
    const data = {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: b.name,
      description: b.description,
      areaServed: { "@type": "Country", name: "Botswana" },
      currenciesAccepted: cfg.pricing.currencyCode,
      makesOffer: P.allPackages().map(function (pk) {
        return {
          "@type": "Offer",
          name: pk.name,
          price: pk.total,
          priceCurrency: cfg.pricing.currencyCode,
          description: pk.description
        };
      })
    };
    if (b.siteUrl) data.url = b.siteUrl;
    if (b.email) data.email = b.email;
    if (b.phoneDisplay) data.telephone = b.phoneDisplay;
    const sameAs = Object.keys(b.social).map(function (k) { return b.social[k]; }).filter(Boolean);
    if (sameAs.length) data.sameAs = sameAs;
    addJsonLd(data);

    // FAQ rich results on the FAQ page
    if (document.body.getAttribute("data-page") === "faq") {
      const qa = [];
      document.querySelectorAll(".accordion__item").forEach(function (item) {
        const q = item.querySelector(".accordion__trigger span");
        const a = item.querySelector(".accordion__inner");
        if (q && a && !a.querySelector(".ph")) {
          qa.push({
            "@type": "Question",
            name: q.textContent.trim(),
            acceptedAnswer: { "@type": "Answer", text: a.textContent.trim().replace(/\s+/g, " ") }
          });
        }
      });
      if (qa.length) addJsonLd({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa });
    }
  }
  function addJsonLd(obj) {
    const s = document.createElement("script");
    s.type = "application/ld+json";
    s.textContent = JSON.stringify(obj);
    document.head.appendChild(s);
  }

  /* ---------- Year in footer etc. ---------- */
  function fillSimpleValues() {
    document.querySelectorAll("[data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });
  }

  /* ---------- Run ---------- */
  renderCampuses();
  renderContactDetails();
  window.VAGAS_PRICING.hydrate();
  initAccordions();
  hydrateIcons();
  processPlaceholders();
  window.VAGAS_WA.hydrateLinks();
  initHeader();
  initReveal();
  initBackToTop();
  fillSimpleValues();
  injectStructuredData();

  // Expose helpers for other scripts (rental form, contact form)
  window.VAGAS_UI = { hydrateIcons: hydrateIcons, placeholder: placeholder };
})();
