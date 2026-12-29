/* =====================================================================
   VAGAS — SHARED COMPONENTS (header, footer, floating buttons)
   Edit navigation links once here and every page updates.
   Each page marks its slot with <div id="site-header"> / <div id="site-footer">
   and sets <body data-page="..."> so the current link is highlighted.
   ===================================================================== */

(function () {
  const cfg = window.VAGAS_CONFIG;
  const icon = window.VAGAS_ICONS.svg;
  const page = document.body.getAttribute("data-page") || "";

  /* Main navigation — add or reorder pages here */
  const NAV = [
    { id: "home", label: "Home", href: "index.html" },
    { id: "packages", label: "Packages", href: "packages.html" },
    { id: "how", label: "How it works", href: "how-it-works.html" },
    { id: "about", label: "About", href: "about.html" },
    { id: "faq", label: "FAQ", href: "faq.html" },
    { id: "contact", label: "Contact", href: "contact.html" }
  ];

  /* The VAGAS mark: a bar fridge reduced to a rounded rectangle,
     a freezer line and a cyan handle. Used in header, footer, favicon. */
  const MARK =
    '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
    '<rect width="32" height="32" rx="9" fill="#0B2350"/>' +
    '<rect x="9" y="5.5" width="14" height="21" rx="3.5" fill="none" stroke="#fff" stroke-width="2"/>' +
    '<path d="M9 12.5h14" stroke="#fff" stroke-width="2"/>' +
    '<path d="M12.5 15.8v5.4" stroke="#18C5EC" stroke-width="2.4" stroke-linecap="round"/>' +
    "</svg>";

  function brand(extraClass) {
    return (
      '<a class="brand ' + (extraClass || "") + '" href="index.html" aria-label="VAGAS home">' +
      MARK + '<span class="brand-word">VAGAS</span></a>'
    );
  }

  /* ---------------- Header ---------------- */
  const headerSlot = document.getElementById("site-header");
  if (headerSlot) {
    const links = NAV.map(function (l) {
      const current = l.id === page ? ' aria-current="page"' : "";
      return '<li><a href="' + l.href + '"' + current + ">" + l.label + "</a></li>";
    }).join("");

    headerSlot.outerHTML =
      '<a class="skip-link" href="#main">Skip to content</a>' +
      '<header class="site-header" data-header>' +
      '<div class="container site-header__inner">' +
      brand() +
      '<nav class="site-nav" id="site-nav" aria-label="Main">' +
      '<ul class="site-nav__list">' + links + "</ul>" +
      '<a class="btn btn-primary site-nav__cta" href="rent.html">Rent a Fridge</a>' +
      '<a class="site-nav__wa" data-whatsapp href="#">' + icon("whatsapp") + "Chat on WhatsApp</a>" +
      "</nav>" +
      '<a class="btn btn-primary btn-sm site-header__cta" href="rent.html">Rent a Fridge</a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">' +
      '<span class="nav-toggle__open">' + icon("menu") + "</span>" +
      '<span class="nav-toggle__close">' + icon("close") + "</span></button>" +
      "</div></header>";
  }

  /* ---------------- Footer ---------------- */
  const footerSlot = document.getElementById("site-footer");
  if (footerSlot) {
    const b = cfg.business;
    const year = new Date().getFullYear();

    const activeCampuses = cfg.institutions
      .filter(function (i) { return i.status === "active"; })
      .map(function (i) { return "<li>" + i.shortName + (i.location ? ", " + i.location : "") + "</li>"; })
      .join("");
    const soonCampuses = cfg.institutions
      .filter(function (i) { return i.status !== "active"; })
      .map(function (i) { return i.shortName; })
      .join(", ");

    const contactItems = [
      '<li><a data-whatsapp href="#">' + icon("whatsapp") + "WhatsApp us</a></li>",
      b.email ? '<li><a href="mailto:' + b.email + '">' + icon("mail") + b.email + "</a></li>" : "",
      b.phoneDisplay ? '<li><span>' + icon("phone") + b.phoneDisplay + "</span></li>" : ""
    ].join("");

    const socials = Object.keys(b.social)
      .filter(function (k) { return b.social[k]; })
      .map(function (k) {
        const label = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", x: "X" }[k] || k;
        return '<a class="social-link" href="' + b.social[k] + '" target="_blank" rel="noopener" aria-label="VAGAS on ' + label + '">' + icon(k) + "</a>";
      })
      .join("");

    footerSlot.outerHTML =
      '<footer class="site-footer">' +
      '<div class="container site-footer__grid">' +
      '<div class="site-footer__brand">' + brand("brand--light") +
      "<p>Bar fridge rentals for students in Botswana, per semester.</p>" +
      (socials ? '<div class="social-row">' + socials + "</div>" : "") +
      "</div>" +
      '<nav class="site-footer__col" aria-label="Footer"><h2>Explore</h2><ul>' +
      '<li><a href="packages.html">Rental packages</a></li>' +
      '<li><a href="how-it-works.html">How it works</a></li>' +
      '<li><a href="rent.html">Rent a fridge</a></li>' +
      '<li><a href="faq.html">FAQ</a></li>' +
      '<li><a href="about.html">About VAGAS</a></li>' +
      "</ul></nav>" +
      '<div class="site-footer__col"><h2>Campuses</h2><ul>' + activeCampuses + "</ul>" +
      (soonCampuses ? '<p class="site-footer__soon">Coming soon: ' + soonCampuses + "</p>" : "") +
      "</div>" +
      '<div class="site-footer__col"><h2>Get in touch</h2><ul class="site-footer__contact">' + contactItems + "</ul>" +
      '<p class="site-footer__soon"><a href="contact.html">All contact options</a></p></div>' +
      "</div>" +
      '<div class="container site-footer__base">' +
      "<p>© " + year + " " + b.name + ". All rights reserved.</p>" +
      "<p>Prices in " + cfg.pricing.currencyName + " (" + cfg.pricing.currencyCode + "). Rentals are confirmed by VAGAS after you send an inquiry.</p>" +
      "</div></footer>";
  }

  /* ---------------- Floating buttons ---------------- */
  const hideWA = (cfg.site.hideFloatingWhatsAppOn || []).indexOf(page) !== -1;
  const floating = document.createElement("div");
  floating.className = "floating-actions";
  floating.innerHTML =
    '<button class="back-to-top" type="button" aria-label="Back to top" data-back-to-top>' + icon("arrow-up") + "</button>" +
    (hideWA
      ? ""
      : '<a class="wa-float" data-whatsapp href="#" aria-label="Chat with VAGAS on WhatsApp">' +
        icon("whatsapp") + '<span class="wa-float__label">Chat with us</span></a>');
  document.body.appendChild(floating);
})();
