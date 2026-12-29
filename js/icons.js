/* =====================================================================
   VAGAS — ICON SET
   Simple 24×24 line icons drawn for VAGAS. Any element with
   data-icon="name" gets the matching SVG inserted by main.js.
   ===================================================================== */

window.VAGAS_ICONS = (function () {
  const paths = {
    snow: '<path d="M12 2.5v19M3.8 7.25l16.4 9.5M20.2 7.25 3.8 16.75"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2"/>',
    wallet: '<path d="M4 7.5V7a2 2 0 0 1 2-2h11v2.5"/><rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M15.5 13.5h2"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    chat: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.5z"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.3 2.3 4.2-4.3"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    pin: '<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
    phone: '<path d="M6 3.5h3l1.8 4.6-2.2 1.4a10.5 10.5 0 0 0 5.9 5.9l1.4-2.2 4.6 1.8v3a2.5 2.5 0 0 1-2.5 2.5A15 15 0 0 1 3.5 6 2.5 2.5 0 0 1 6 3.5z"/>',
    mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4 7.5 8 5.5 8-5.5"/>',
    "arrow-up": '<path d="M12 19V5.5M5.5 12 12 5.5 18.5 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    fridge: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M6 9.5h12M9 5.2v2M9 12v4.5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    select: '<path d="M10 6.5h10M10 12h10M10 17.5h10"/><path d="m3.5 6.5 1.5 1.5 2.5-2.5M3.5 12l1.5 1.5L7.5 11"/><circle cx="5" cy="17.5" r="1.4"/>',
    clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V3h6v1.5M9 10h6M9 13.5h6M9 17h3.5"/>',
    badge: '<path d="M12 3.2l2.3 1.7 2.9-.1.9 2.7 2.3 1.8-.9 2.7.9 2.7-2.3 1.8-.9 2.7-2.9-.1L12 20.8l-2.3-1.7-2.9.1-.9-2.7L3.6 14.7l.9-2.7-.9-2.7 2.3-1.8.9-2.7 2.9.1z"/><path d="m8.8 12 2.2 2.2 4.2-4.4"/>',
    smile: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.3a4.6 4.6 0 0 0 7 0M9.2 9.6h.01M14.8 9.6h.01"/>',
    tag: '<path d="M20.3 13.3 13.3 20.3a1.9 1.9 0 0 1-2.7 0L3.5 13.2V3.5h9.7l7.1 7.1a1.9 1.9 0 0 1 0 2.7z"/><circle cx="8" cy="8" r="1.5"/>',
    headset: '<path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13.5" width="4" height="6" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6" rx="1.5"/><path d="M18.5 19.5a3 3 0 0 1-3 2H13"/>',
    cap: '<path d="m2.5 9 9.5-4.5L21.5 9 12 13.5z"/><path d="M6.5 11v4.6c0 1.6 2.5 2.9 5.5 2.9s5.5-1.3 5.5-2.9V11M21.5 9v5.5"/>',
    bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12z"/>',
    moon: '<path d="M19.5 14.5A7.8 7.8 0 1 1 9.5 4.5a6.2 6.2 0 0 0 10 10z"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8h.01"/>',
    alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5.5M12 16.3h.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M15.5 4.8a3.5 3.5 0 0 1 0 6.4M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17.2 6.8h.01"/>',
    facebook: '<path d="M14.5 8.5h2.5V4.5h-2.5a4 4 0 0 0-4 4v2.5H8v4h2.5v6.5h4V15h2.5l.8-4h-3.3V9a.5.5 0 0 1 .5-.5z"/>',
    tiktok: '<path d="M14 3.5v11a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3.5c.5 2.7 2.2 4.4 5 4.8"/>',
    x: '<path d="M4 4l16 16M20 4 4 20"/>',
    whatsapp: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.5z"/><path d="M9 8.3c-.3 2.9 3.4 6.6 6.4 6.4l.9-1.4-2-1.1-.9.8a5 5 0 0 1-2.6-2.6l.8-.9-1.1-2z" fill="currentColor" stroke-width="1"/>'
  };

  /** Returns an inline SVG string for the named icon. */
  function svg(name, extraClass) {
    const p = paths[name];
    if (!p) return "";
    return (
      '<svg class="icon-svg' + (extraClass ? " " + extraClass : "") +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
      p + "</svg>"
    );
  }

  return { svg: svg, names: Object.keys(paths) };
})();
