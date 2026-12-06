// BRvolts — Prancheta Interativa CAD Electrical (Camadas + Crosshair + 60fps Pause)
(function () {
  "use strict";

  const workbench = document.querySelector("[data-cad-workbench]");
  if (!workbench) return;

  const buttons = Array.from(workbench.querySelectorAll(".cad-layer-btn[data-layer]"));
  const groups = Array.from(workbench.querySelectorAll(".cad-circuit-group[data-circuit]"));
  const specEl = workbench.querySelector("[data-cad-spec]");
  const svgEl = workbench.querySelector(".cad-svg");
  const crosshair = document.getElementById("cad-cursor-crosshair");
  const coordXEl = workbench.querySelector("[data-cad-x]");
  const coordYEl = workbench.querySelector("[data-cad-y]");
  const zoneEl = workbench.querySelector("[data-cad-zone]");

  const SPECS = {
    all: "ABNT NBR 5410 + NBR 17019 · Todos os circuitos energizados · Cabo Flexível Cobre 1kV",
    wallbox:
      "C1 WALLBOX EV · Cabo 10mm² Silicone/EPR · Disjuntor 40A Curva C + DR Tipo A/RDC-DD + DPS Classe II",
    lighting:
      "C2 ILUMINAÇÃO LED · Cabo 1,5mm²/2,5mm² · Fitas LED Perfil Alumínio + Automação Cenas",
    outlets:
      "C3 TUG/TUE 220V · Cabo 4,0mm² (Ar-Condicionado / Cozinha) + Cabo 2,5mm² TUGs · Disjuntores Dedicados",
    grounding:
      "MALHA PE / DPS · Condutor Terra 10mm² Verde-Amarelo · Equipotencialização BEP + Terrômetro < 10 Ohms",
  };

  function selectLayer(layer) {
    for (const btn of buttons) {
      btn.setAttribute("aria-pressed", btn.dataset.layer === layer ? "true" : "false");
    }

    for (const group of groups) {
      const circuit = group.dataset.circuit;
      if (layer === "all") {
        group.classList.add("is-energized");
        group.classList.remove("is-dimmed");
      } else if (circuit === layer) {
        group.classList.add("is-energized");
        group.classList.remove("is-dimmed");
      } else {
        group.classList.remove("is-energized");
        group.classList.add("is-dimmed");
      }
    }

    if (specEl) {
      specEl.textContent = SPECS[layer] || SPECS.all;
    }

    if (window.BRvoltsAnalytics?.trackEvent) {
      window.BRvoltsAnalytics.trackEvent("cad_layer_select", { layer });
    }
  }

  for (const btn of buttons) {
    btn.addEventListener("click", () => {
      selectLayer(btn.dataset.layer || "all");
    });
  }

  selectLayer("all");

  // Auto-pause das animações SVG quando fora da tela ou aba oculta
  let inView = false;
  const syncActiveState = () => {
    workbench.dataset.active = inView && !document.hidden ? "true" : "false";
  };

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? false;
        syncActiveState();
      },
      { threshold: 0.05 }
    );
    io.observe(workbench);
  } else {
    inView = true;
    syncActiveState();
  }

  document.addEventListener("visibilitychange", syncActiveState);

  // Crosshair de coordenadas CAD (apenas desktop com ponteiro fino)
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (svgEl && finePointer) {
    svgEl.addEventListener(
      "pointermove",
      (ev) => {
        const rect = svgEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const vbX = Math.round(((ev.clientX - rect.left) / rect.width) * 1000);
        const vbY = Math.round(((ev.clientY - rect.top) / rect.height) * 520);

        if (coordXEl) coordXEl.textContent = String(Math.max(0, Math.min(1000, vbX))).padStart(4, "0");
        if (coordYEl) coordYEl.textContent = String(Math.max(0, Math.min(520, vbY))).padStart(3, "0");

        if (zoneEl) {
          let zone = "PLANTA GERAL";
          if (vbX < 360 && vbY < 320) zone = "GARAGEM EV · WALLBOX";
          else if (vbX >= 360 && vbX < 680 && vbY < 300) zone = "SALA DE ESTAR · LED";
          else if (vbX >= 680) zone = "COZINHA & AR 220V";
          else if (vbY >= 300) zone = "BARRAMENTO & MALHA PE";
          zoneEl.textContent = zone;
        }

        if (crosshair) {
          crosshair.classList.add("is-visible");
          const lines = crosshair.querySelectorAll("line");
          const circle = crosshair.querySelector("circle");
          if (lines.length >= 2) {
            lines[0].setAttribute("x1", String(vbX));
            lines[0].setAttribute("x2", String(vbX));
            lines[0].setAttribute("y1", "0");
            lines[0].setAttribute("y2", "520");

            lines[1].setAttribute("x1", "0");
            lines[1].setAttribute("x2", "1000");
            lines[1].setAttribute("y1", String(vbY));
            lines[1].setAttribute("y2", String(vbY));
          }
          if (circle) {
            circle.setAttribute("cx", String(vbX));
            circle.setAttribute("cy", String(vbY));
          }
        }
      },
      { passive: true }
    );

    svgEl.addEventListener("pointerleave", () => {
      if (crosshair) crosshair.classList.remove("is-visible");
      if (zoneEl) zoneEl.textContent = "MARICÁ · RJ";
    });
  }
})();
