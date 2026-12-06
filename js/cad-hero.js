// BRvolts — ArtCraft Orbital Hero CAD Canvas (60fps mobile-safe)
(function () {
  "use strict";

  const hero = document.getElementById("hero");
  const canvas = document.getElementById("cad-orbital-canvas");
  if (!hero || !canvas) return;

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const cards = Array.from(hero.querySelectorAll(".cad-orbit-card"));
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const coarsePointerQuery = window.matchMedia("(pointer: coarse)");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let isMobile = false;
  let isVisible = true;
  let rafId = 0;
  let lastFrameTime = 0;
  let angle = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let currentTiltX = 0;
  let currentTiltY = 0;

  let palette = readThemePalette();

  function readThemePalette() {
    const styles = getComputedStyle(document.documentElement);
    const getVar = (name, fallback) => {
      const v = styles.getPropertyValue(name).trim();
      return v || fallback;
    };
    const isLight = document.documentElement.getAttribute("data-theme") === "light";
    return {
      isLight,
      ink: getVar("--ink", isLight ? "#121316" : "#f2f1ee"),
      muted: getVar("--muted", isLight ? "#55575f" : "#9c9ea6"),
      blue: getVar("--brv-blue", "#2d81ff"),
      green: getVar("--brv-green", "#00c86b"),
      gridLine: isLight ? "rgba(18, 19, 22, 0.055)" : "rgba(242, 241, 238, 0.05)",
      ringLine: isLight ? "rgba(18, 19, 22, 0.12)" : "rgba(242, 241, 238, 0.11)",
      ringFaint: isLight ? "rgba(18, 19, 22, 0.06)" : "rgba(242, 241, 238, 0.06)",
    };
  }

  function measure() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(320, Math.round(rect.width));
    height = Math.max(420, Math.round(rect.height));
    isMobile = width <= 960 || coarsePointerQuery.matches;
    dpr = isMobile
      ? Math.min(window.devicePixelRatio || 1, 1.25)
      : Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawCadGrid(step) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = palette.gridLine;
    ctx.beginPath();
    for (let x = 0; x <= width; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
  }

  function drawArcWithGlow(cx, cy, r, start, end, color, lineWidth) {
    if (isMobile) {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth + 5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, end);
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, end);
      ctx.stroke();
      ctx.restore();
      return;
    }

    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, end);
    ctx.stroke();
  }

  function positionOrbitCards(cx, cy, outerR, rot) {
    if (width <= 1023 || cards.length === 0) {
      for (const card of cards) {
        card.style.transform = "";
      }
      return;
    }

    const rx = Math.min(width * 0.42, outerR + 185);
    const ry = Math.min(height * 0.34, outerR + 40);

    for (let i = 0; i < cards.length; i++) {
      const card = cards[i];
      const baseDeg = Number.parseFloat(card.dataset.angle || String(i * 60));
      const rad = (baseDeg * Math.PI) / 180 + Math.sin(rot * 0.65) * 0.075;
      const x = cx + Math.cos(rad) * rx + currentTiltX * (i % 2 === 0 ? 10 : -8);
      const y = cy + Math.sin(rad) * ry + currentTiltY * (i % 2 === 0 ? 8 : -6);
      card.style.transform =
        "translate3d(" +
        Math.round(x) +
        "px, " +
        Math.round(y) +
        "px, 0) translate(-50%, -50%)";
    }
  }

  function renderFrame() {
    ctx.clearRect(0, 0, width, height);

    const gridStep = isMobile ? 56 : 48;
    drawCadGrid(gridStep);

    const cx = width * 0.5 + currentTiltX * 12;
    const cy = height * 0.5 + currentTiltY * 10;
    const minSide = Math.min(width, height);
    const rOuter = Math.round(minSide * (isMobile ? 0.42 : 0.38));
    const rMid = Math.round(rOuter * 0.72);
    const rInner = Math.round(rOuter * 0.44);

    // Axis hairlines
    ctx.strokeStyle = palette.ringFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - rOuter - 40, cy);
    ctx.lineTo(cx + rOuter + 40, cy);
    ctx.moveTo(cx, cy - rOuter - 40);
    ctx.lineTo(cx, cy + rOuter + 40);
    ctx.stroke();

    // 3 Concentric CAD rings
    ctx.strokeStyle = palette.ringLine;
    ctx.lineWidth = 1;
    for (const r of [rOuter, rMid, rInner]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Degree ticks every 15deg on outer ring
    ctx.strokeStyle = palette.ringLine;
    ctx.beginPath();
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const len = deg % 90 === 0 ? 10 : deg % 45 === 0 ? 7 : 4;
      const x1 = cx + Math.cos(rad) * (rOuter - len);
      const y1 = cy + Math.sin(rad) * (rOuter - len);
      const x2 = cx + Math.cos(rad) * (rOuter + len * 0.5);
      const y2 = cy + Math.sin(rad) * (rOuter + len * 0.5);
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }
    ctx.stroke();

    // 4 cardinal CAD labels
    if (!isMobile) {
      ctx.fillStyle = palette.muted;
      ctx.font = '10px "Geist Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const labels = [
        [0, "0° · L1"],
        [90, "90° · 220V"],
        [180, "180° · NBR"],
        [270, "270° · GND"],
      ];
      for (const [deg, text] of labels) {
        const rad = (deg * Math.PI) / 180;
        const lx = cx + Math.cos(rad) * (rOuter + 24);
        const ly = cy + Math.sin(rad) * (rOuter + 24);
        ctx.fillText(text, lx, ly);
      }
    }

    // 3 Rotating luminous circuit arcs
    drawArcWithGlow(cx, cy, rOuter, angle, angle + 1.05, palette.green, 2);
    drawArcWithGlow(cx, cy, rMid, -angle * 1.35 + 1.2, -angle * 1.35 + 2.45, palette.blue, 2);
    drawArcWithGlow(cx, cy, rInner, angle * 0.8 + 2.8, angle * 0.8 + 3.9, palette.ink, 1.5);

    positionOrbitCards(cx, cy, rOuter, angle);
  }

  function tick(now) {
    rafId = 0;
    if (!isVisible || document.hidden || reducedMotionQuery.matches) return;

    const minFrameMs = isMobile ? 33 : 16;
    if (now - lastFrameTime >= minFrameMs) {
      const dt = Math.min(0.05, (now - (lastFrameTime || now)) / 1000);
      lastFrameTime = now;
      angle += dt * (isMobile ? 0.32 : 0.44);
      currentTiltX += (targetTiltX - currentTiltX) * 0.08;
      currentTiltY += (targetTiltY - currentTiltY) * 0.08;
      renderFrame();
    }
    rafId = window.requestAnimationFrame(tick);
  }

  function startLoop() {
    if (reducedMotionQuery.matches) {
      renderFrame();
      return;
    }
    if (!rafId && isVisible && !document.hidden) {
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  function stopLoop() {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  if (!coarsePointerQuery.matches) {
    hero.addEventListener(
      "pointermove",
      (ev) => {
        const rect = hero.getBoundingClientRect();
        targetTiltX = ((ev.clientX - rect.left) / rect.width - 0.5) * 2;
        targetTiltY = ((ev.clientY - rect.top) / rect.height - 0.5) * 2;
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", () => {
      targetTiltX = 0;
      targetTiltY = 0;
    });
  }

  const themeObserver = new MutationObserver(() => {
    palette = readThemePalette();
    if (reducedMotionQuery.matches || !isVisible) {
      renderFrame();
    }
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.02 }
    );
    io.observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  let resizeTimer = 0;
  window.addEventListener(
    "resize",
    () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        measure();
        renderFrame();
      }, 120);
    },
    { passive: true }
  );

  measure();
  renderFrame();
  startLoop();
})();
