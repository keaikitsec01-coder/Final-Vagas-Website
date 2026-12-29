/* =====================================================================
   VAGAS — WHATSAPP HELPERS
   Builds wa.me links from the single number in config.js.
   Never hard-code the number anywhere else.
   ===================================================================== */

window.VAGAS_WA = (function () {
  const business = window.VAGAS_CONFIG.business;

  const DEFAULT_MESSAGE =
    "Hello VAGAS, I'd like to find out more about renting a fridge.";

  /** Digits-only WhatsApp number from config ("" if not set). */
  function number() {
    return String(business.whatsappNumber || "").replace(/\D/g, "");
  }

  /** True once the owner has added a real number to config.js. */
  function isConfigured() {
    return number().length >= 8;
  }

  /**
   * Returns a wa.me link. With a number it opens a chat with VAGAS;
   * without one, WhatsApp opens with the message ready and asks the
   * user to pick a contact.
   */
  function buildUrl(message) {
    const text = message ? "?text=" + encodeURIComponent(message) : "";
    return "https://wa.me/" + number() + text;
  }

  /**
   * Opens WhatsApp in a new tab. Returns false if the browser blocked
   * the new tab, so callers can show a fallback link.
   */
  function open(message) {
    const win = window.open(buildUrl(message), "_blank");
    if (win) {
      win.opener = null;
      return true;
    }
    return false;
  }

  /**
   * Any <a data-whatsapp> on the page becomes a WhatsApp link.
   * Optional data-whatsapp-message="..." sets the pre-filled text.
   */
  function hydrateLinks(root) {
    (root || document).querySelectorAll("a[data-whatsapp]").forEach(function (a) {
      a.href = buildUrl(a.getAttribute("data-whatsapp-message") || DEFAULT_MESSAGE);
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  if (!isConfigured()) {
    console.warn(
      "[VAGAS] No WhatsApp number set. Add it to business.whatsappNumber in js/config.js."
    );
  }

  return {
    DEFAULT_MESSAGE: DEFAULT_MESSAGE,
    number: number,
    isConfigured: isConfigured,
    buildUrl: buildUrl,
    open: open,
    hydrateLinks: hydrateLinks
  };
})();
