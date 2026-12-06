/* ==========================================================================
   BRvolts — Analytics & Conversões Google Ads / GA4 (AW-956392539)
   ========================================================================== */
(function () {
  "use strict";

  var ADS_ID = "AW-956392539";
  var CONVERSION_SEND_TO = "AW-956392539/lsGZCIG99cMcENvIhcgD";

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag("js", new Date());
  gtag("config", ADS_ID);

  if (location.protocol === "http:" || location.protocol === "https:") {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ADS_ID;
    document.head.appendChild(s);
  }

  function trackEvent(eventName, params) {
    var payload = Object.assign(
      {
        bairro_pagina: document.body ? document.body.dataset.bairro || "Maricá" : "Maricá",
        page_path: location.pathname
      },
      params || {}
    );
    window.dataLayer.push(Object.assign({ event: eventName }, payload));
    try { gtag("event", eventName, payload); } catch (_) {}
  }

  function trackConversion(channel) {
    trackEvent("brvolts_conversion", { channel: channel });
    try { gtag("event", "conversion", { send_to: CONVERSION_SEND_TO }); } catch (_) {}
  }

  window.BRvoltsAnalytics = { trackEvent: trackEvent, trackConversion: trackConversion };

  document.addEventListener("click", function (ev) {
    var link = ev.target.closest("a");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var source = link.dataset.track || "link_geral";

    if (href.indexOf("wa.me/5521976493932") !== -1) {
      if (link.dataset.skipConv === "true") {
        trackEvent("brvolts_whatsapp_fallback_click", { cta_origem: source });
        return;
      }
      trackEvent("brvolts_whatsapp_click", { cta_origem: source });
      trackConversion("whatsapp");
    } else if (href.indexOf("tel:+5521976493932") !== -1) {
      trackEvent("brvolts_phone_click", { cta_origem: source });
      trackConversion("telefone");
    } else if (
      href.indexOf("eletricista-") !== -1 ||
      href.indexOf("instalacao-wallbox") !== -1 ||
      href.indexOf("laudo-tecnico-wallbox") !== -1
    ) {
      trackEvent("brvolts_internal_nav_click", { cta_origem: source, destino: href });
    }
  });
})();
