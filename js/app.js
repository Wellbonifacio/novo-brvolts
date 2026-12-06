// BRvolts — Navegação Mobile, Carrosséis Horizontais, Prefill & Formulário Seguro (Zero XSS)
(function () {
  "use strict";

  // 0. Compatibilidade file:// — evita abertura de listagem de pastas ao clicar em href="./"
  if (window.location.protocol === "file:") {
    for (const anchor of document.querySelectorAll('a[href="./"], a[href^="./#"]')) {
      const rawHref = anchor.getAttribute("href") || "";
      anchor.setAttribute(
        "href",
        rawHref === "./" ? "index.html" : rawHref.replace("./#", "index.html#")
      );
    }
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // 1. Mobile Navigation Drawer (iOS scroll lock + focus trap & restore)
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  if (navToggle && mobileDrawer) {
    let savedScrollY = 0;

    const getFocusable = () =>
      Array.from(
        mobileDrawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );

    const closeDrawer = (restoreFocus, preserveScrollPos) => {
      if (!mobileDrawer.classList.contains("is-open")) return;
      navToggle.setAttribute("aria-expanded", "false");
      mobileDrawer.classList.remove("is-open");
      document.body.classList.remove("is-drawer-open");
      document.body.style.top = "";
      if (!preserveScrollPos) {
        window.scrollTo(0, savedScrollY);
      }
      if (restoreFocus) {
        navToggle.focus();
      }
    };

    const openDrawer = () => {
      savedScrollY = window.scrollY;
      navToggle.setAttribute("aria-expanded", "true");
      mobileDrawer.classList.add("is-open");
      document.body.style.top = "-" + savedScrollY + "px";
      document.body.classList.add("is-drawer-open");
      const firstItem = getFocusable()[0];
      if (firstItem) {
        window.requestAnimationFrame(() => firstItem.focus());
      }
    };

    navToggle.addEventListener("click", () => {
      if (navToggle.getAttribute("aria-expanded") === "true") {
        closeDrawer(false, false);
      } else {
        openDrawer();
      }
    });

    for (const link of mobileDrawer.querySelectorAll("a")) {
      link.addEventListener("click", () => {
        const href = link.getAttribute("href") || "";
        const isHashLink = href.indexOf("#") !== -1;
        closeDrawer(false, isHashLink);
      });
    }

    document.addEventListener("keydown", (ev) => {
      if (!mobileDrawer.classList.contains("is-open")) return;
      if (ev.key === "Escape") {
        ev.preventDefault();
        closeDrawer(true, false);
        return;
      }
      if (ev.key === "Tab") {
        const focusables = [navToggle].concat(getFocusable());
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (ev.shiftKey && document.activeElement === first) {
          ev.preventDefault();
          last.focus();
        } else if (!ev.shiftKey && document.activeElement === last) {
          ev.preventDefault();
          first.focus();
        }
      }
    });

    document.addEventListener("click", (ev) => {
      if (
        mobileDrawer.classList.contains("is-open") &&
        !mobileDrawer.contains(ev.target) &&
        !navToggle.contains(ev.target)
      ) {
        closeDrawer(false, false);
      }
    });
  }

  // 2. FAQ Accordion (acessível)
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  for (const item of faqItems) {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) continue;
    trigger.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");
      for (const other of faqItems) {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".faq-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      }
      if (!isOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  }

  // 3. Carrosséis Horizontais de Serviços, Obras Reais & Avaliações
  const carousels = Array.from(
    document.querySelectorAll("[data-lineup-carousel], [data-works-carousel], [data-reviews-carousel]")
  );
  for (const carousel of carousels) {
    const scope = carousel.parentElement || carousel;
    const track = carousel.querySelector("[data-lineup-track]");
    const prevBtn = carousel.querySelector("[data-carousel-prev]") || scope.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]") || scope.querySelector("[data-carousel-next]");
    const counterEl = carousel.querySelector("[data-carousel-counter]") || scope.querySelector("[data-carousel-counter]");
    const cards = track ? Array.from(track.querySelectorAll(".lineup-card, .obra-card, .review-card")) : [];

    if (track && cards.length > 0) {
      let targetIdx = null;
      let targetLeft = null;
      let scrollTimer = 0;

      const getStep = () => {
        const cardWidth = cards[0].getBoundingClientRect().width || 315;
        const cs = window.getComputedStyle(track);
        const gap = parseFloat(cs.columnGap || cs.gap) || 14;
        return cardWidth + gap;
      };

      const getCurrentIndex = () => {
        const step = getStep();
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        if (maxScroll > 0 && track.scrollLeft >= maxScroll - 8) {
          return cards.length;
        }
        return Math.min(cards.length, Math.max(1, Math.round(track.scrollLeft / step) + 1));
      };

      const renderState = (forcedIdx, forcedLeft) => {
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const currentLeft = forcedLeft != null ? forcedLeft : track.scrollLeft;
        const idx = forcedIdx != null ? forcedIdx : getCurrentIndex();

        carousel.classList.toggle("is-no-overflow", maxScroll <= 4);
        track.classList.toggle("is-at-end", maxScroll <= 4 || currentLeft >= maxScroll - 8);

        if (counterEl) {
          counterEl.textContent =
            String(idx).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
        }
        if (prevBtn) prevBtn.disabled = currentLeft <= 6;
        if (nextBtn) nextBtn.disabled = maxScroll <= 6 || currentLeft >= maxScroll - 6;
      };

      const scrollByCard = (dir) => {
        const step = getStep();
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const baseIdx = targetIdx != null ? targetIdx : getCurrentIndex();
        const nextIdx = Math.min(cards.length, Math.max(1, baseIdx + dir));
        const nextLeft = nextIdx === cards.length ? maxScroll : Math.min(maxScroll, (nextIdx - 1) * step);
        targetIdx = nextIdx;
        targetLeft = nextLeft;

        track.scrollTo({
          left: nextLeft,
          behavior: reducedMotionQuery.matches ? "auto" : "smooth",
        });
        renderState(nextIdx, nextLeft);
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          targetIdx = null;
          targetLeft = null;
          renderState(null, null);
        }, 480);
      };

      if (prevBtn) prevBtn.addEventListener("click", () => scrollByCard(-1));
      if (nextBtn) nextBtn.addEventListener("click", () => scrollByCard(1));

      track.addEventListener("keydown", (ev) => {
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          scrollByCard(1);
        } else if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          scrollByCard(-1);
        }
      });

      track.addEventListener("scroll", () => {
        if (targetIdx == null) {
          renderState(null, null);
        }
      }, { passive: true });

      if ("onscrollend" in window) {
        track.addEventListener("scrollend", () => {
          targetIdx = null;
          targetLeft = null;
          renderState(null, null);
        });
      }

      window.addEventListener("resize", () => {
        targetIdx = null;
        targetLeft = null;
        renderState(null, null);
      }, { passive: true });

      renderState(null, null);
    }
  }

  // 4. Footer Year
  const yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 5. Smart Form Prefill + Formulário Técnico Anti-XSS (sem innerHTML)
  const quoteForm = document.getElementById("brvolts-quote-form");
  const statusBox = document.getElementById("form-status-box");
  const nomeInput = document.getElementById("form-nome");
  const telInput = document.getElementById("form-telefone");
  const bairroInput = document.getElementById("form-bairro");
  const servicoInput = document.getElementById("form-servico");
  const detalhesInput = document.getElementById("form-detalhes");

  for (const trigger of document.querySelectorAll("a[data-prefill-servico]")) {
    trigger.addEventListener("click", (ev) => {
      const targetServ = trigger.dataset.prefillServico;
      const targetDet = trigger.dataset.prefillDetalhes;
      if (servicoInput && targetServ) {
        for (const opt of servicoInput.options) {
          if (opt.value === targetServ) {
            servicoInput.value = opt.value;
            break;
          }
        }
      }
      if (detalhesInput && targetDet && !detalhesInput.value.trim()) {
        detalhesInput.value = targetDet;
      }
      const formTarget = document.getElementById("orcamento-formal");
      if (formTarget && (trigger.getAttribute("href") || "").startsWith("#")) {
        ev.preventDefault();
        formTarget.scrollIntoView({ behavior: reducedMotionQuery.matches ? "auto" : "smooth", block: "start" });
        window.setTimeout(() => {
          if (nomeInput) nomeInput.focus();
        }, reducedMotionQuery.matches ? 0 : 420);
      }
    });
  }

  if (quoteForm && statusBox) {
    const defaultBairro = document.body?.dataset?.bairro;
    if (bairroInput && defaultBairro) {
      for (const opt of bairroInput.options) {
        if (opt.value.toLowerCase() === defaultBairro.toLowerCase()) {
          bairroInput.value = opt.value;
          break;
        }
      }
    }

    const renderStatus = (isError, headingText, detailText, waHref) => {
      statusBox.textContent = "";
      statusBox.className =
        "form-status is-visible " + (isError ? "form-status--err" : "form-status--ok");

      const strongEl = document.createElement("strong");
      strongEl.textContent = headingText;
      statusBox.appendChild(strongEl);

      const descEl = document.createElement("p");
      descEl.textContent = detailText;
      statusBox.appendChild(descEl);

      if (waHref) {
        const waBtn = document.createElement("a");
        waBtn.className = "btn-artcraft btn-artcraft--primary";
        waBtn.href = waHref;
        waBtn.target = "_blank";
        waBtn.rel = "noopener noreferrer";
        waBtn.dataset.skipConv = "true";
        waBtn.dataset.track = "form_wa_fallback";
        waBtn.textContent = "Abrir WhatsApp agora (se não abriu) →";
        statusBox.appendChild(waBtn);
      }
    };

    quoteForm.addEventListener("submit", (ev) => {
      ev.preventDefault();

      const nome = (nomeInput?.value || "").trim();
      const tel = (telInput?.value || "").trim();
      const telDigits = tel.replace(/\D/g, "");
      const bairro = (bairroInput?.value || "Maricá").trim();
      const servico = (servicoInput?.value || "Instalação de Wallbox (NBR 17019)").trim();
      const detalhes = (detalhesInput?.value || "").trim();

      if (nome.length < 2) {
        renderStatus(true, "Informe seu nome", "Digite seu nome para gerarmos o protocolo técnico.", null);
        nomeInput?.focus();
        return;
      }

      if (telDigits.length < 10) {
        renderStatus(
          true,
          "Telefone inválido",
          "Informe um WhatsApp ou celular com DDD (ex.: (21) 99999-9999).",
          null
        );
        telInput?.focus();
        return;
      }

      const now = new Date();
      const ymd =
        String(now.getFullYear()) +
        String(now.getMonth() + 1).padStart(2, "0") +
        String(now.getDate()).padStart(2, "0");
      const rand = String(Math.floor(1000 + Math.random() * 9000));
      const protocol = "BRV-" + ymd + "-" + rand;

      const waMsg =
        "Olá Wellington (BRvolts)! Protocolo " +
        protocol +
        "\nNome: " +
        nome +
        "\nTelefone: " +
        tel +
        "\nRegião/Bairro: " +
        bairro +
        "\nServiço: " +
        servico +
        (detalhes ? "\nDetalhes técnicos: " + detalhes : "");

      const waHref =
        "https://wa.me/5521976493932?text=" + encodeURIComponent(waMsg);

      renderStatus(
        false,
        "Protocolo Técnico Gerado: " + protocol,
        "Abrindo seu atendimento com Wellington (CFT-RJ) em " +
          bairro +
          " pelo WhatsApp 24h.",
        waHref
      );

      if (window.BRvoltsAnalytics?.trackEvent) {
        window.BRvoltsAnalytics.trackEvent("form_submit_protocol", {
          protocol,
          bairro,
          servico,
        });
      }
      if (window.BRvoltsAnalytics?.trackConversion) {
        window.BRvoltsAnalytics.trackConversion("formulario");
      }

      try {
        window.open(waHref, "_blank", "noopener,noreferrer");
      } catch (_) {
        // Fallback button already rendered inside statusBox
      }
    });
  }
})();
