// BRvolts — Calculadora de Economia Real (Tomada vs Wallbox vs Combustão)
(function () {
  "use strict";

  const formEl = document.getElementById("calc-gasolina");
  const bairroEl = document.getElementById("calc-bairro");
  const modeloEl = document.getElementById("calc-modelo");
  const gasValEl = document.getElementById("calc-gas-val");
  const outEnergiaEl = document.getElementById("calc-out-energia");
  const outEconomiaEl = document.getElementById("calc-out-economia");
  const outWaEl = document.getElementById("calc-out-wa");

  if (!formEl || !gasValEl || !outEnergiaEl || !outEconomiaEl) {
    return;
  }

  const formatBRL = (value) =>
    "R$ " + Math.round(value).toLocaleString("pt-BR");

  const defaultBairro = document.body?.dataset?.bairro || "Maricá";
  if (bairroEl) {
    for (const opt of bairroEl.options) {
      if (opt.value.toLowerCase() === defaultBairro.toLowerCase()) {
        bairroEl.value = opt.value;
        break;
      }
    }
  }

  let trackTimer = 0;

  function updateCalculator(fromUser) {
    const raw = Number.parseFloat(formEl.value);
    const gasolina = Number.isFinite(raw)
      ? Math.min(3000, Math.max(200, raw))
      : 800;

    // Relação elétrica média Wallbox residencial Enel Rio (~28% do gasto fóssil)
    const custoEnergia = Math.round(gasolina * 0.28);
    const economiaMes = Math.max(0, gasolina - custoEnergia);
    const economiaAno = economiaMes * 12;

    gasValEl.textContent = formatBRL(gasolina) + "/mês";
    outEnergiaEl.textContent = formatBRL(custoEnergia) + "/mês";
    outEconomiaEl.textContent = formatBRL(economiaAno) + "/ano";

    const pct = ((gasolina - 200) / (3000 - 200)) * 100;
    formEl.style.setProperty("--slider-pct", pct.toFixed(1) + "%");

    const bairro = bairroEl?.value || defaultBairro;
    const modelo = modeloEl?.value || "Veículo Elétrico / Plug-in";

    if (outWaEl) {
      const msg =
        "Olá Wellington (BRvolts)! Fiz a simulação no site: gasto hoje cerca de " +
        formatBRL(gasolina) +
        "/mês com combustível em " +
        bairro +
        " | Veículo/modelo: " +
        modelo +
        ". Quero orçamento técnico para instalação de Wallbox (ABNT NBR 17019).";
      outWaEl.href =
        "https://wa.me/5521976493932?text=" + encodeURIComponent(msg);
    }

    if (fromUser && window.BRvoltsAnalytics?.trackEvent) {
      window.clearTimeout(trackTimer);
      trackTimer = window.setTimeout(() => {
        window.BRvoltsAnalytics.trackEvent("calculator_update", {
          gasolina,
          economiaAno,
          modelo,
          bairro,
        });
      }, 500);
    }
  }

  formEl.addEventListener("input", () => updateCalculator(true));
  if (bairroEl) {
    bairroEl.addEventListener("change", () => updateCalculator(true));
  }
  if (modeloEl) {
    modeloEl.addEventListener("change", () => updateCalculator(true));
  }
  updateCalculator(false);
})();
