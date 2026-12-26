// BRvolts Soluções Elétricas — Assinatura Oficial Motion 60fps (Hero do Site, sem áudio)
// Reutiliza os Path2D vetoriais exatos de assets/brand/logo-brvolts-dark.svg
// Adapta-se automaticamente ao Modo Escuro e Modo Claro (data-theme="light")
(function () {
  "use strict";

  const DURATION = 2.1; // segundos

  const MONO_PATHS = {
    p1: new Path2D("M17 6H45L19 35H29.5L17 58L3 32Z"),
    p2: new Path2D("M3 32L19 35H29.5L17 58Z"),
    p3: new Path2D("M47 6L61 32L47 58H19L45 29H34.5Z"),
    p4: new Path2D("M47 6L61 32L45 29H34.5Z"),
  };

  const WORDMARK_BR = [
    new Path2D("M 76 10 H 93.2 C 98.4 10 101.4 12.7 101.4 16.4 C 101.4 19.3 99.6 21.3 96.8 22.1 C 100.4 22.9 102.6 25.4 102.6 29.1 C 102.6 33.4 99.2 36 93.6 36 H 76 Z M 81.4 14.6 V 20.4 H 92.4 C 94.8 20.4 96.2 19.3 96.2 17.5 C 96.2 15.7 94.8 14.6 92.4 14.6 Z M 81.4 24.8 V 31.4 H 92.8 C 95.6 31.4 97.2 30.1 97.2 28.1 C 97.2 26.1 95.6 24.8 92.8 24.8 Z"),
    new Path2D("M 107 10 H 124.2 C 130.1 10 133.4 13.0 133.4 17.7 C 133.4 21.3 131.3 23.7 127.6 24.5 L 134.2 36 H 127.9 L 121.6 25.1 H 112.4 V 36 H 107 Z M 112.4 14.6 V 20.6 H 123.6 C 126.4 20.6 128 19.4 128 17.6 C 128 15.8 126.4 14.6 123.6 14.6 Z"),
  ];

  const WORDMARK_VOLTS = [
    new Path2D("M 134.6 10 H 140.1 L 148.6 30.1 L 157.1 10 H 162.6 L 151.6 36 H 145.6 Z"),
    new Path2D("M 176.8 9.6 C 185.4 9.6 191.2 15.0 191.2 23 C 191.2 31.0 185.4 36.4 176.8 36.4 C 168.2 36.4 162.4 31.0 162.4 23 C 162.4 15.0 168.2 9.6 176.8 9.6 Z M 176.8 14.2 C 171.2 14.2 167.5 17.8 167.5 23 C 167.5 28.2 171.2 31.8 176.8 31.8 C 182.4 31.8 186.1 28.2 186.1 23 C 186.1 17.8 182.4 14.2 176.8 14.2 Z"),
    new Path2D("M 195.6 10 H 200.6 V 31.4 H 216.6 V 36 H 195.6 Z"),
    new Path2D("M 215 10 H 240.4 V 14.6 H 230.2 V 36 H 225.2 V 14.6 H 215 Z"),
    new Path2D("M 268.8 16.6 C 268.4 12.1 264.0 9.6 256.8 9.6 C 249.2 9.6 244.4 12.6 244.4 17.0 C 244.4 21.8 248.4 23.6 255.4 24.7 C 262.0 25.8 264.6 26.7 264.6 28.8 C 264.6 30.8 262.2 31.8 257.2 31.8 C 252.2 31.8 249.6 30.6 249.0 28.4 H 243.6 C 244.0 33.4 248.8 36.4 257.2 36.4 C 265.2 36.4 270.0 33.4 270.0 28.6 C 270.0 23.8 266.0 21.9 258.6 20.8 C 252.2 19.7 249.8 18.8 249.8 16.9 C 249.8 15.1 252.2 14.2 256.8 14.2 C 261.2 14.2 263.0 15.1 263.4 16.6 Z"),
  ];

  const WORDMARK_SUB = new Path2D([
    "M 82.1 48.6 C 82.0 47.2 80.9 46.4 79.2 46.4 C 77.4 46.4 76.3 47.3 76.3 48.7 C 76.3 50.0 77.2 50.6 79.0 51.0 C 80.6 51.3 81.1 51.6 81.1 52.3 C 81.1 53.0 80.4 53.4 79.3 53.4 C 78.1 53.4 77.5 53.0 77.4 52.2 H 76.0 C 76.1 53.7 77.3 54.6 79.3 54.6 C 81.2 54.6 82.4 53.7 82.4 52.2 C 82.4 50.9 81.5 50.2 79.7 49.9 C 78.1 49.6 77.6 49.3 77.6 48.6 C 77.6 48.0 78.2 47.6 79.2 47.6 C 80.2 47.6 80.7 47.9 80.8 48.6 Z",
    "M 91.1 46.4 C 93.2 46.4 94.6 48.1 94.6 50.5 C 94.6 52.9 93.2 54.6 91.1 54.6 C 89.0 54.6 87.6 52.9 87.6 50.5 C 87.6 48.1 89.0 46.4 91.1 46.4 Z M 91.1 47.7 C 89.8 47.7 89.0 48.9 89.0 50.5 C 89.0 52.1 89.8 53.3 91.1 53.3 C 92.4 53.3 93.2 52.1 93.2 50.5 C 93.2 48.9 92.4 47.7 91.1 47.7 Z",
    "M 99.8 46.5 H 101.2 V 53.2 H 105.2 V 54.5 H 99.8 Z",
    "M 110.4 46.5 H 111.8 V 51.3 C 111.8 52.6 112.5 53.3 113.7 53.3 C 114.9 53.3 115.6 52.6 115.6 51.3 V 46.5 H 117.0 V 51.4 C 117.0 53.5 115.7 54.6 113.7 54.6 C 111.7 54.6 110.4 53.5 110.4 51.4 Z",
    "M 128.8 49.0 C 128.5 47.3 127.3 46.4 125.7 46.4 C 123.6 46.4 122.2 48.1 122.2 50.5 C 122.2 52.9 123.6 54.6 125.7 54.6 C 127.3 54.6 128.5 53.7 128.8 52.0 H 127.4 C 127.1 52.9 126.5 53.3 125.7 53.3 C 124.4 53.3 123.6 52.1 123.6 50.5 C 123.6 48.9 124.4 47.7 125.7 47.7 C 126.5 47.7 127.1 48.1 127.4 49.0 Z",
    "M 125.2 54.4 H 126.2 L 125.9 55.2 C 126.8 55.3 127.3 55.8 127.3 56.4 C 127.3 57.1 126.6 57.5 125.6 57.5 C 125.0 57.5 124.6 57.3 124.3 57.1 L 124.7 56.3 C 124.9 56.5 125.2 56.6 125.6 56.6 C 126.0 56.6 126.3 56.5 126.3 56.2 C 126.3 56.0 126.0 55.8 125.5 55.8 H 124.9 Z",
    "M 137.5 46.4 C 139.6 46.4 141.0 48.1 141.0 50.5 C 141.0 52.9 139.6 54.6 137.5 54.6 C 135.4 54.6 134.0 52.9 134.0 50.5 C 134.0 48.1 135.4 46.4 137.5 46.4 Z M 137.5 47.7 C 136.2 47.7 135.4 48.9 135.4 50.5 C 135.4 52.1 136.2 53.3 137.5 53.3 C 138.8 53.3 139.6 52.1 139.6 50.5 C 139.6 48.9 138.8 47.7 137.5 47.7 Z",
    "M 135.1 45.0 C 135.3 43.9 135.9 43.4 136.7 43.4 C 137.3 43.4 137.8 44.0 138.3 44.0 C 138.7 44.0 139.0 43.8 139.1 43.4 H 140.0 C 139.8 44.5 139.2 45.0 138.4 45.0 C 137.8 45.0 137.3 44.4 136.8 44.4 C 136.4 44.4 136.1 44.6 136.0 45.0 Z",
    "M 146.2 46.5 H 152.0 V 47.8 H 147.6 V 49.8 H 151.4 V 51.1 H 147.6 V 53.2 H 152.0 V 54.5 H 146.2 Z",
    "M 163.3 48.6 C 163.2 47.2 162.1 46.4 160.4 46.4 C 158.6 46.4 157.5 47.3 157.5 48.7 C 157.5 50.0 158.4 50.6 160.2 51.0 C 161.8 51.3 162.3 51.6 162.3 52.3 C 162.3 53.0 161.6 53.4 160.5 53.4 C 159.3 53.4 158.7 53.0 158.6 52.2 H 157.2 C 157.3 53.7 158.5 54.6 160.5 54.6 C 162.4 54.6 163.6 53.7 163.6 52.2 C 163.6 50.9 162.7 50.2 160.9 49.9 C 159.3 49.6 158.8 49.3 158.8 48.6 C 158.8 48.0 159.4 47.6 160.4 47.6 C 161.4 47.6 161.9 47.9 162.0 48.6 Z",
    "M 177.2 46.5 H 183.0 V 47.8 H 178.6 V 49.8 H 182.4 V 51.1 H 178.6 V 53.2 H 183.0 V 54.5 H 177.2 Z",
    "M 188.2 46.5 H 189.6 V 53.2 H 193.6 V 54.5 H 188.2 Z",
    "M 198.8 46.5 H 204.6 V 47.8 H 200.2 V 49.8 H 204.0 V 51.1 H 200.2 V 53.2 H 204.6 V 54.5 H 198.8 Z",
    "M 200.8 45.2 L 202.2 43.2 H 203.5 L 201.8 45.2 Z",
    "M 209.8 46.5 H 216.2 V 47.8 H 213.7 V 54.5 H 212.3 V 47.8 H 209.8 Z",
    "M 221.4 46.5 H 225.2 C 226.7 46.5 227.6 47.3 227.6 48.7 C 227.6 49.8 227.0 50.6 226.0 50.9 L 227.8 54.5 H 226.2 L 224.6 51.1 H 222.8 V 54.5 H 221.4 Z M 222.8 47.8 V 49.8 H 225.0 C 225.8 49.8 226.2 49.4 226.2 48.8 C 226.2 48.2 225.8 47.8 225.0 47.8 Z",
    "M 233.0 46.5 H 234.6 V 54.5 H 233.0 Z",
    "M 246.4 49.0 C 246.1 47.3 244.9 46.4 243.3 46.4 C 241.2 46.4 239.8 48.1 239.8 50.5 C 239.8 52.9 241.2 54.6 243.3 54.6 C 244.9 54.6 246.1 53.7 246.4 52.0 H 245.0 C 244.7 52.9 244.1 53.3 243.3 53.3 C 242.0 53.3 241.2 52.1 241.2 50.5 C 241.2 48.9 242.0 47.7 243.3 47.7 C 244.1 47.7 244.7 48.1 245.0 49.0 Z",
    "M 254.3 46.5 H 255.7 L 258.4 54.5 H 256.9 L 256.3 52.7 H 253.7 L 253.1 54.5 H 251.6 Z M 255.0 48.3 L 254.1 51.5 H 255.9 Z",
    "M 269.7 48.6 C 269.6 47.2 268.5 46.4 266.8 46.4 C 265.0 46.4 263.9 47.3 263.9 48.7 C 263.9 50.0 264.8 50.6 266.6 51.0 C 268.2 51.3 268.7 51.6 268.7 52.3 C 268.7 53.0 268.0 53.4 266.9 53.4 C 265.7 53.4 265.1 53.0 265.0 52.2 H 263.6 C 263.7 53.7 264.9 54.6 266.9 54.6 C 268.8 54.6 270.0 53.7 270.0 52.2 C 270.0 50.9 269.1 50.2 267.3 49.9 C 265.7 49.6 265.2 49.3 265.2 48.6 C 265.2 48.0 265.8 47.6 266.8 47.6 C 267.8 47.6 268.3 47.9 268.4 48.6 Z",
  ].join(" "));

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const invLerp = (a, b, v) => clamp((v - a) / (b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const springOut = (t) => {
    const x = clamp(t);
    return 1 - Math.exp(-7.2 * x) * Math.cos(10.5 * x);
  };

  function init() {
    const canvas = document.getElementById("brv-hero-signature-canvas");
    const wrap = document.getElementById("brv-hero-signature-wrap");
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let startWallMs = 0;
    let lastT = reduced ? DURATION : 0;
    let cssW = 560;
    let cssH = 148;

    function isLightTheme() {
      return document.documentElement.getAttribute("data-theme") === "light";
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      cssW = Math.max(240, Math.round(rect.width || 560));
      cssH = Math.max(70, Math.round(cssW * (76 / 286)));
      canvas.style.height = cssH + "px";
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawFrame(lastT);
    }

    function drawFrame(rawT) {
      const t = clamp(rawT, 0, DURATION);
      lastT = t;
      const light = isLightTheme();

      ctx.clearRect(0, 0, cssW, cssH);

      const f1 = springOut(invLerp(0.05, 0.46, t));
      const f2 = springOut(invLerp(0.18, 0.58, t));
      const f3 = springOut(invLerp(0.30, 0.70, t));
      const f4 = springOut(invLerp(0.42, 0.78, t));

      const slideP = easeInOutCubic(invLerp(0.68, 1.25, t));
      const wordP = easeOutCubic(invLerp(0.86, 1.42, t));
      const subP = easeOutCubic(invLerp(1.12, 1.60, t));
      const divP = easeOutCubic(invLerp(1.26, 1.78, t));
      const monoShift = lerp(106, 0, slideP);

      const s = Math.min((cssW * 0.96) / 280, (cssH * 0.90) / 64);
      const offsetX = cssW / 2 - 140 * s;
      const offsetY = cssH / 2 - 34 * s;

      ctx.save();
      ctx.translate(offsetX, offsetY);
      ctx.scale(s, s);

      const drawFacet = (path, color, prog, dx, dy) => {
        if (prog <= 0.001) return;
        ctx.save();
        ctx.translate(2 + monoShift + (1 - prog) * dx, (1 - prog) * dy);
        ctx.globalAlpha = clamp(prog * 1.5);
        ctx.fillStyle = color;
        ctx.fill(path);
        ctx.restore();
      };
      drawFacet(MONO_PATHS.p1, "#00A859", f1, -24, -12);
      drawFacet(MONO_PATHS.p2, "#008646", f2, -16, 22);
      drawFacet(MONO_PATHS.p3, "#0057D9", f3, 24, 10);
      drawFacet(MONO_PATHS.p4, "#003B99", f4, 18, -20);

      // Reveal estritamente à direita da borda do monograma (zero colisão)
      if (wordP > 0.01) {
        ctx.save();
        const clipLeft = Math.max(72, 65 + monoShift);
        const clipRight = 72 + 212 * clamp(wordP);
        if (clipRight > clipLeft) {
          ctx.beginPath();
          ctx.rect(clipLeft, 0, clipRight - clipLeft, 42);
          ctx.clip();
          ctx.translate((1 - wordP) * -14, 0);
          ctx.fillStyle = light ? "#008646" : "#00C86B";
          WORDMARK_BR.forEach((p) => ctx.fill(p, "evenodd"));
          ctx.fillStyle = light ? "#0F172A" : "#FFFFFF";
          WORDMARK_VOLTS.forEach((p) => ctx.fill(p, "evenodd"));
        }
        ctx.restore();
      }

      if (subP > 0.01) {
        ctx.save();
        ctx.globalAlpha = clamp(subP);
        ctx.fillStyle = light ? "#475569" : "#94A3B8";
        ctx.fill(WORDMARK_SUB, "evenodd");
        ctx.restore();
      }
      ctx.restore();

      // Linha divisória gradiente sutil abaixo da assinatura
      if (divP > 0.01) {
        const lineY = cssH - 4;
        const halfW = cssW * 0.34 * divP;
        const lg = ctx.createLinearGradient(cssW / 2 - halfW, lineY, cssW / 2 + halfW, lineY);
        lg.addColorStop(0, "rgba(0, 200, 107, 0)");
        lg.addColorStop(0.32, light ? "#00A859" : "#00C86B");
        lg.addColorStop(0.68, light ? "#0057D9" : "#2D81FF");
        lg.addColorStop(1, "rgba(45, 129, 255, 0)");
        ctx.strokeStyle = lg;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cssW / 2 - halfW, lineY);
        ctx.lineTo(cssW / 2 + halfW, lineY);
        ctx.stroke();
      }
    }

    function tick() {
      const t = (performance.now() - startWallMs) / 1000;
      drawFrame(t);
      if (t >= DURATION) {
        rafId = 0;
        drawFrame(DURATION);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    // Atualiza cores instantaneamente quando o usuário alterna Sol/Lua
    if ("MutationObserver" in window) {
      const mo = new MutationObserver(() => drawFrame(lastT));
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    }

    window.addEventListener("resize", resize, { passive: true });
    if (wrap) wrap.classList.add("is-motion-ready");
    resize();

    if (reduced) {
      drawFrame(DURATION);
    } else {
      startWallMs = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
