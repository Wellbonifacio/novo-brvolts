// BRvolts — Theme Toggle (Sol/Lua), Régua Elétrica (1V..380V) & Reveals GPU
(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "brvolts-theme";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopRailQuery = window.matchMedia("(min-width: 1024px)");

  // 1. Dark / Light Theme Toggle (Ícone Sol/Lua + @property smooth transition)
  const themeButtons = Array.from(document.querySelectorAll("[data-theme-toggle]"));

  function applyTheme(theme) {
    const resolved = theme === "light" ? "light" : "dark";
    if (resolved === "light") {
      root.setAttribute("data-theme", "light");
    } else {
      root.removeAttribute("data-theme");
    }
    try {
      window.localStorage.setItem(THEME_KEY, resolved);
    } catch (_) {
      // ignore storage failure
    }
    for (const btn of themeButtons) {
      const isLight = resolved === "light";
      btn.setAttribute("aria-pressed", isLight ? "true" : "false");
      btn.setAttribute(
        "aria-label",
        isLight ? "Ativar modo escuro" : "Ativar modo claro"
      );
    }
  }

  let initialTheme = "dark";
  try {
    const saved = window.localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") {
      initialTheme = saved;
    }
  } catch (_) {
    initialTheme = "dark";
  }
  applyTheme(initialTheme);

  for (const btn of themeButtons) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      if (window.BRvoltsAnalytics?.trackEvent) {
        window.BRvoltsAnalytics.trackEvent("theme_toggle", { theme: next });
      }
    });
  }

  // 2. Régua Lateral de Tensão Elétrica (1V a 380V Trifásico) — Cache ResizeObserver
  const rulerEl = document.querySelector("[data-artcraft-ruler]");
  const ticksEl = document.querySelector("[data-ruler-ticks]");
  const cursorEl = document.querySelector("[data-ruler-cursor]");
  const readoutEl = document.querySelector("[data-ruler-readout]");

  if (ticksEl && ticksEl.childElementCount === 0) {
    const frag = document.createDocumentFragment();
    const majorLabels = {
      0: "1V",
      6: "127V",
      11: "220V",
      19: "380V",
    };
    for (let i = 0; i < 20; i++) {
      const row = document.createElement("div");
      const isMajor = Object.prototype.hasOwnProperty.call(majorLabels, i);
      row.className = "artcraft-ruler__row" + (isMajor ? " artcraft-ruler__row--major" : "");
      if (isMajor) {
        const num = document.createElement("span");
        num.className = "artcraft-ruler__num";
        num.textContent = majorLabels[i];
        row.appendChild(num);
      }
      const tick = document.createElement("span");
      tick.className = "artcraft-ruler__tick";
      row.appendChild(tick);
      frag.appendChild(row);
    }
    ticksEl.appendChild(frag);
  }

  let cachedMaxScroll = 1;
  let cachedTrackHeight = 60;
  let lastDocHeight = 0;
  let scrollRaf = 0;
  let refreshTimer = 0;

  function measureRuler() {
    if (!desktopRailQuery.matches || !rulerEl) return;
    const docHeight = document.documentElement.scrollHeight;
    cachedMaxScroll = Math.max(1, docHeight - window.innerHeight);
    cachedTrackHeight = Math.max(60, rulerEl.clientHeight - 60);
    if (Math.abs(docHeight - lastDocHeight) > 20) {
      lastDocHeight = docHeight;
      if (window.ScrollTrigger) {
        window.clearTimeout(refreshTimer);
        refreshTimer = window.setTimeout(() => {
          try { window.ScrollTrigger.refresh(); } catch (_) {}
        }, 150);
      }
    }
  }

  function updateVoltageRuler() {
    scrollRaf = 0;
    if (!desktopRailQuery.matches || !rulerEl) return;
    const y = window.scrollY;
    if (y > cachedMaxScroll) {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    }
    const ratio = Math.min(1, Math.max(0, y / cachedMaxScroll));

    if (cursorEl) {
      cursorEl.style.setProperty("--cursor-y", Math.round(ratio * cachedTrackHeight) + "px");
    }
    if (readoutEl) {
      const volts = Math.round(1 + ratio * 379);
      readoutEl.textContent = volts + "V";
    }
  }

  function scheduleRulerUpdate() {
    if (!desktopRailQuery.matches || !rulerEl) return;
    if (!scrollRaf) {
      scrollRaf = window.requestAnimationFrame(updateVoltageRuler);
    }
  }

  measureRuler();
  updateVoltageRuler();

  window.addEventListener("scroll", scheduleRulerUpdate, { passive: true });
  window.addEventListener("resize", () => {
    measureRuler();
    scheduleRulerUpdate();
  }, { passive: true });
  window.addEventListener("load", () => {
    measureRuler();
    updateVoltageRuler();
    if (window.ScrollTrigger) {
      try { window.ScrollTrigger.refresh(); } catch (_) {}
    }
  });

  if (typeof desktopRailQuery.addEventListener === "function") {
    desktopRailQuery.addEventListener("change", () => {
      measureRuler();
      updateVoltageRuler();
    });
  }

  if ("ResizeObserver" in window && document.body) {
    const ro = new ResizeObserver(() => {
      measureRuler();
      scheduleRulerUpdate();
    });
    ro.observe(document.body);
    if (rulerEl) ro.observe(rulerEl);
  }

  // 3. GPU Scroll Reveals (GSAP ScrollTrigger if loaded + IO + 800ms failsafe)
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if (revealEls.length === 0) return;

  if (reducedMotionQuery.matches) {
    for (const el of revealEls) el.classList.add("is-revealed");
    return;
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
    window.ScrollTrigger.batch("[data-reveal]", {
      start: "top 92%",
      once: true,
      onEnter: (batch) => {
        for (let i = 0; i < batch.length; i++) {
          const el = batch[i];
          const delay = Math.min(i * 45, 180);
          el.style.transitionDelay = delay + "ms";
          el.classList.add("is-revealed");
          window.setTimeout(() => {
            el.style.transitionDelay = "";
          }, delay + 620);
        }
      },
    });
  } else if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, observer) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.05, rootMargin: "0px 0px -30px 0px" }
    );
    for (const el of revealEls) io.observe(el);
  } else {
    for (const el of revealEls) el.classList.add("is-revealed");
  }

  window.setTimeout(() => {
    const thresholdY = window.innerHeight + 120;
    for (const el of revealEls) {
      if (el.getBoundingClientRect().top <= thresholdY) {
        el.style.transitionDelay = "";
        el.classList.add("is-revealed");
      }
    }
  }, 800);
})();
