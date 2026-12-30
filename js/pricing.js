/* =====================================================================
   VAGAS — PRICING
   All prices come from js/config.js. This file only formats, adds up
   and displays them. Do not type prices into the HTML pages.

   Every VAGAS rental is per semester. Each fridge size is a package:
   total per semester = rental + service fee.
   ===================================================================== */

window.VAGAS_PRICING = (function () {
  const cfg = window.VAGAS_CONFIG;
  const p = cfg.pricing;

  /* ---------- Calculations ---------- */

  // Round to 2 decimals to avoid floating-point noise
  function round2(n) {
    return Math.round(Number(n) * 100) / 100;
  }

  /** "P450" / "P1,250" / "P12.50" (or "BWP 450" if the symbol is a code) */
  function format(amount) {
    const n = round2(amount);
    const text = n.toLocaleString("en", {
      minimumFractionDigits: n % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
    const sym = p.currencySymbol || p.currencyCode;
    return sym + (sym.length > 1 ? " " : "") + text;
  }

  /** Full package object: wording from config + calculated prices. */
  function getPackage(id) {
    const pk = cfg.packages.find(function (x) { return x.id === id; });
    if (!pk) return null;
    return Object.assign({}, pk, {
      total: round2(pk.rental + pk.serviceFee),
      perLabel: "per " + p.period,
      lineItems: [
        { label: "Rental", amount: pk.rental },
        { label: p.serviceFeeLabel, amount: pk.serviceFee }
      ]
    });
  }

  function allPackages() {
    return cfg.packages.map(function (pk) { return getPackage(pk.id); });
  }

  /** Cheapest rental (headline price), for "from P395" wording. */
  function fromPrice() {
    return Math.min.apply(null, allPackages().map(function (pk) { return pk.rental; }));
  }

  /** One-line description used in WhatsApp messages and summaries. */
  function summaryText(id) {
    const pk = getPackage(id);
    if (!pk) return "";
    const parts = pk.lineItems.map(function (li) {
      return format(li.amount) + " " + li.label.toLowerCase();
    });
    return pk.name + " – " + parts.join(" + ") + " = " + format(pk.total) + " total " + pk.perLabel;
  }

  /** "maintenance, delivery and collection, cleaning and storage" */
  function feeCoversText() {
    const items = (p.serviceFeeCovers || []).map(function (s) { return s.toLowerCase(); });
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
  }

  /* ---------- Rendering ---------- */

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function cardHTML(pk, variant) {
    const featured = !!pk.featured;
    const breakdown =
      '<dl class="price-card__breakdown">' +
      pk.lineItems
        .map(function (li) {
          return "<div><dt>" + esc(li.label) + "</dt><dd>" + format(li.amount) + "</dd></div>";
        })
        .join("") +
      '<div class="is-total"><dt>Total ' + pk.perLabel + "</dt><dd>" + format(pk.total) + "</dd></div></dl>";

    const covers = (p.serviceFeeCovers || []).length
      ? '<div class="price-card__covers"><p class="price-card__covers-title">The ' + format(pk.serviceFee) + " " +
        p.serviceFeeLabel.toLowerCase() + " covers</p><ul>" +
        p.serviceFeeCovers.map(function (t) { return '<li><span data-icon="check"></span>' + esc(t) + "</li>"; }).join("") +
        "</ul></div>"
      : "";

    const photo = pk.image
      ? '<figure class="price-card__photo"><img src="' + esc(pk.image) + '" alt="' + esc(pk.imageAlt || pk.name) +
        '" width="800" height="800" loading="lazy"><figcaption>Example ' + esc(pk.shortName) +
        " bar fridge, shown roughly to scale. Your model may differ.</figcaption></figure>"
      : "";

    const idealFor =
      variant === "full"
        ? '<div class="price-card__fit"><h4>A good fit for</h4><ul class="check-list">' +
          pk.idealFor
            .map(function (t) {
              return '<li><span data-icon="check"></span>' + esc(t) + "</li>";
            })
            .join("") +
          "</ul></div>"
        : "";

    return (
      '<article class="price-card' + (featured ? " price-card--featured" : "") +
      '" data-package-card="' + pk.id + '">' +
      photo +
      '<div class="price-card__head">' +
      (pk.badge ? '<p class="price-card__badge">' + esc(pk.badge) + "</p>" : "") +
      '<h3 class="price-card__name">' + esc(pk.name) + "</h3>" +
      '<p class="price-card__summary">' + esc(pk.summary) + "</p></div>" +
      '<p class="price-card__price"><span class="price-card__amount">' + format(pk.rental) +
      '</span> <span class="price-card__per">' + pk.perLabel + " + " + format(pk.serviceFee) + " " + p.serviceFeeLabel.toLowerCase() + "</span></p>" +
      breakdown +
      covers +
      '<p class="price-card__desc">' + esc(pk.description) + "</p>" +
      idealFor +
      '<a class="btn ' + (featured ? "btn-primary" : "btn-dark") + ' btn-block" href="rent.html?package=' +
      pk.id + '">Rent the ' + esc(pk.shortName) + " fridge</a>" +
      "</article>"
    );
  }

  function renderCards(el) {
    const variant = el.getAttribute("data-variant") || "compact";
    el.innerHTML = allPackages().map(function (pk) { return cardHTML(pk, variant); }).join("");

    // Selecting a card remembers the choice for the rental form
    let saved = null;
    try { saved = sessionStorage.getItem("vagas-package"); } catch (e) { /* storage unavailable */ }

    el.querySelectorAll("[data-package-card]").forEach(function (card) {
      if (card.getAttribute("data-package-card") === saved) select(card);
      card.addEventListener("click", function (ev) {
        if (ev.target.closest("a")) return; // let the button do its job
        select(card);
      });
    });

    function select(card) {
      el.querySelectorAll("[data-package-card]").forEach(function (c) {
        c.classList.toggle("is-selected", c === card);
      });
      try { sessionStorage.setItem("vagas-package", card.getAttribute("data-package-card")); } catch (e) { /* ignore */ }
    }
  }

  /** Side-by-side table of all fridge sizes. */
  function renderCompare(el) {
    const pks = allPackages();
    const base = pks[0];
    const rows = [
      ["Capacity", function (pk) { return pk.litres + " litres"; }],
      ["Rental", function (pk) { return format(pk.rental); }],
      [p.serviceFeeLabel, function (pk) { return format(pk.serviceFee); }],
      ["The service fee covers", function () { var t = feeCoversText(); return t.charAt(0).toUpperCase() + t.slice(1); }],
      ["Total " + base.perLabel, function (pk) { return format(pk.total); }],
      ["Compared with the " + base.shortName, function (pk) {
        if (pk.id === base.id) return "—";
        return format(pk.total - base.total) + " more for " + (pk.litres - base.litres) + " L more space";
      }],
      ["Rental period", function () { return "One " + p.period; }],
      ["Help from VAGAS", function () { return "WhatsApp support"; }]
    ];
    el.innerHTML =
      '<table class="compare-table"><caption class="sr-only">Bar fridge sizes compared</caption>' +
      '<thead><tr><th scope="col"><span class="sr-only">Feature</span></th>' +
      pks.map(function (pk) {
        return '<th scope="col"' + (pk.featured ? ' class="is-featured"' : "") + ">" +
          (pk.image ? '<img class="compare-table__img" src="' + esc(pk.image) + '" alt="" width="800" height="800" loading="lazy">' : "") +
          esc(pk.name) + "</th>";
      }).join("") +
      "</tr></thead><tbody>" +
      rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r[0]) + "</th>" +
          pks.map(function (pk) {
            return "<td" + (pk.featured ? ' class="is-featured"' : "") + ">" + esc(r[1](pk)) + "</td>";
          }).join("") + "</tr>";
      }).join("") +
      "</tbody></table>";
  }

  /**
   * Fills <span data-price="..."> anywhere on the page.
   * Keys: "from", "currency", "currency-name", "fee-label",
   * and per package "<id>-total", "<id>-rental", "<id>-fee", "<id>-litres"
   * e.g. data-price="fridge-90-total".
   */
  function hydrateValues(root) {
    const values = {
      from: format(fromPrice()),
      currency: p.currencyCode,
      "currency-name": p.currencyName,
      "fee-label": p.serviceFeeLabel.toLowerCase(),
      "fee-covers": feeCoversText()
    };
    // Difference between the smallest and largest size, e.g. "P100" and "40 L"
    const pks = allPackages();
    if (pks.length > 1) {
      const small = pks[0], large = pks[pks.length - 1];
      values["size-diff-price"] = format(large.rental - small.rental);
      values["size-diff-litres"] = (large.litres - small.litres) + " L";
    }
    pks.forEach(function (pk) {
      values[pk.id + "-total"] = format(pk.total);
      values[pk.id + "-rental"] = format(pk.rental);
      values[pk.id + "-fee"] = format(pk.serviceFee);
      values[pk.id + "-litres"] = pk.litres + " L";
    });
    (root || document).querySelectorAll("[data-price]").forEach(function (node) {
      const key = node.getAttribute("data-price");
      if (key in values) node.textContent = values[key];
    });
  }

  function hydrate() {
    hydrateValues();
    document.querySelectorAll("[data-pricing-cards]").forEach(renderCards);
    document.querySelectorAll("[data-pricing-compare]").forEach(renderCompare);
  }

  return {
    format: format,
    getPackage: getPackage,
    allPackages: allPackages,
    fromPrice: fromPrice,
    summaryText: summaryText,
    feeCoversText: feeCoversText,
    hydrate: hydrate
  };
})();
