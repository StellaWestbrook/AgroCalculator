/**
 * ui.js
 * Reads the input form, feeds it to Calculations.run(), and paints
 * every result panel in the right-hand column.
 */

const UI = (() => {
  const ids = [
    "cropType", "volume",
    "dealDate", "rateInternal", "rateInterbank",
    "purchasePrice", "purchaseDate",
    "brokerFeeUSD", "transloadingUSD", "surveyorUSD", "fumigationUSD", "insuranceUSD",
    "salePriceDomestic", "agentPct", "vatPct", "vatCompensationPct",
    "fobPriceUAH", "saleDate",
    "financeRatePct", "financeDays",
  ];

  function els() {
    const map = {};
    ids.forEach((id) => (map[id] = document.getElementById(id)));
    return map;
  }

  function readInputs() {
    const e = els();
    return {
      cropType: e.cropType.value,
      volume: parseFloat(e.volume.value) || 0,
      dealDate: e.dealDate.value,
      rateInternal: parseFloat(e.rateInternal.value) || 0,
      rateInterbank: parseFloat(e.rateInterbank.value) || 0,
      purchasePrice: parseFloat(e.purchasePrice.value) || 0,
      purchaseDate: e.purchaseDate.value,
      brokerFeeUSD: parseFloat(e.brokerFeeUSD.value) || 0,
      transloadingUSD: parseFloat(e.transloadingUSD.value) || 0,
      surveyorUSD: parseFloat(e.surveyorUSD.value) || 0,
      fumigationUSD: parseFloat(e.fumigationUSD.value) || 0,
      insuranceUSD: parseFloat(e.insuranceUSD.value) || 0,
      salePriceDomestic: parseFloat(e.salePriceDomestic.value) || 0,
      agentPct: parseFloat(e.agentPct.value) || 0,
      vatPct: parseFloat(e.vatPct.value) || 0,
      vatCompensationPct: parseFloat(e.vatCompensationPct.value) || 0,
      fobPriceUAH: parseFloat(e.fobPriceUAH.value) || 0,
      saleDate: e.saleDate.value,
      financeRatePct: parseFloat(e.financeRatePct.value) || 0,
      financeDays: parseFloat(e.financeDays.value) || 0,
    };
  }

  function writeInputs(data) {
    if (!data) return;
    const e = els();
    ids.forEach((id) => {
      if (data[id] !== undefined && e[id]) e[id].value = data[id];
    });
  }

  function setText(id, text) {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  }

  function signClass(v) {
    return v >= 0 ? "positive" : "negative";
  }

  function renderIndicatorTable(inputs, result) {
    const rows = [
      ["Ціна продажу (база)", inputs.salePriceDomestic, Currency.toUSD(inputs.salePriceDomestic, inputs.rateInternal)],
      [`Комісія посередника (${inputs.agentPct}%)`, result.perTon.uah.agent, result.perTon.usd.agent],
      [`ПДВ (${inputs.vatPct}%)`, result.perTon.uah.vat, result.perTon.usd.vat],
      [`Компенсація ПДВ (${inputs.vatCompensationPct}%)`, result.perTon.uah.vatCompensation, result.perTon.usd.vatCompensation],
    ];
    const body = rows
      .map(
        ([label, uah, usd]) => `
        <tr>
          <td>${label}</td>
          <td class="num">${Currency.fmt(uah)}</td>
          <td class="num">${Currency.fmt(usd)}</td>
        </tr>`
      )
      .join("");
    document.getElementById("tblIndicator").innerHTML = body;
  }

  function renderCostsTable(inputs, result) {
    const rows = [
      ["Ціна закупівлі", result.perTon.uah.purchasePrice, result.perTon.usd.purchasePrice],
      ["Брокер", result.perTon.uah.brokerFee, result.perTon.usd.brokerFee],
      ["Перевалка", result.perTon.uah.transloading, result.perTon.usd.transloading],
      ["Сюрвеєр", result.perTon.uah.surveyor, result.perTon.usd.surveyor],
      ["Фумігація", result.perTon.uah.fumigation, result.perTon.usd.fumigation],
      ["Страхування", result.perTon.uah.insurance, result.perTon.usd.insurance],
    ];
    const body = rows
      .map(
        ([label, uah, usd]) => `
        <tr>
          <td>${label}</td>
          <td class="num">${Currency.fmt(uah)}</td>
          <td class="num">${Currency.fmt(usd)}</td>
        </tr>`
      )
      .join("");
    const totalRow = `
      <tr class="total">
        <td>Разом (логістика)</td>
        <td class="num">${Currency.fmt(result.perTon.uah.logisticsCost)}</td>
        <td class="num">${Currency.fmt(result.perTon.usd.logisticsCost)}</td>
      </tr>
      <tr class="total">
        <td>Собівартість / т (з комісією, ПДВ)</td>
        <td class="num">${Currency.fmt(result.perTon.uah.totalCost)}</td>
        <td class="num">${Currency.fmt(result.perTon.usd.totalCost)}</td>
      </tr>`;
    document.getElementById("tblCosts").innerHTML = body + totalRow;
  }

  function renderVolumeTable(inputs, result) {
    const row = `
      <tr>
        <td>${Currency.fmt(result.totals.volume, { decimals: 0 })}</td>
        <td class="num">${Currency.fmt(result.perTon.uah.fobPrice)}</td>
        <td class="num">${Currency.fmt(result.totals.revenueUAH, { decimals: 0 })}</td>
        <td class="num">${Currency.fmt(result.totals.costUAH, { decimals: 0 })}</td>
        <td class="num"><span class="${signClass(result.totals.profitUAH)}">${Currency.fmt(result.totals.profitUAH, { decimals: 0 })}</span></td>
      </tr>`;
    document.getElementById("tblVolume").innerHTML = row;
  }

  function renderHero(result) {
    const heroVal = document.getElementById("resProfitUAH");
    heroVal.textContent = `${Currency.fmt(result.totals.profitUAH, { decimals: 0 })} грн`;
    heroVal.className = `result-hero__value ${signClass(result.totals.profitUAH)}`;

    const usdEl = document.getElementById("resProfitUSD");
    usdEl.textContent = Currency.fmtUSD(result.totals.profitUSD, 0);
    usdEl.className = signClass(result.totals.profitUSD);

    const marginEl = document.getElementById("resMarginPct");
    marginEl.textContent = `Маржа ${Currency.fmtPct(result.totals.marginPct)}`;
    marginEl.className = signClass(result.totals.marginPct);

    const roiEl = document.getElementById("resRoiPct");
    roiEl.textContent = `ROI ${Currency.fmtPct(result.totals.roiPct)}`;
    roiEl.className = signClass(result.totals.roiPct);

    setText("resRevenueUAH", Currency.fmtUAH(result.totals.revenueUAH, 0));
    setText("resCostUAH", Currency.fmtUAH(result.totals.costUAH, 0));
    setText("resProfitPerTonUAH", Currency.fmtUAH(result.perTon.uah.profit));
    setText("resProfitPerTonUSD", Currency.fmtUSD(result.perTon.usd.profit));
  }

  function renderFinance(inputs, result) {
    const financeCost = Calculations.timeValueCost(
      result.totals.profitUAH > 0 ? result.totals.costUAH : result.totals.revenueUAH,
      inputs.financeRatePct,
      inputs.financeDays
    );
    setText("resFinanceCostUAH", Currency.fmtUAH(financeCost, 0));
    const netProfit = result.totals.profitUAH - financeCost;
    const el = document.getElementById("resProfitAfterFinance");
    el.textContent = Currency.fmtUAH(netProfit, 0);
    el.className = `stat-box__value ${signClass(netProfit)}`;
  }

  function renderArbitrage(inputs, result) {
    const spread = inputs.rateInterbank - inputs.rateInternal;
    setText("resRateSpread", `${Currency.fmt(spread, { decimals: 4 })} грн`);
    const effect = spread * result.totals.volume * (inputs.fobPriceUAH / (inputs.rateInternal || 1)) / (inputs.rateInternal || 1);
    // Simplified: revenue in USD valued at interbank vs internal rate
    const revenueAtInternal = result.totals.revenueUSD;
    const revenueAtInterbank = Currency.toUSD(result.totals.revenueUAH, inputs.rateInterbank || inputs.rateInternal);
    const diff = revenueAtInternal - revenueAtInterbank;
    setText("resArbitrageEffect", Currency.fmtUSD(diff, 0));
  }

  // Bidirectional UAH <-> USD pairs (items 3, 5, 6). Whichever side the
  // person typed into last is treated as the "source"; the other side is
  // recalculated from it. When the exchange rate changes, each pair is
  // recalculated from whichever side is its current source — same rule as
  // the onEdit() Apps Script this mirrors.
  const PRICE_PAIRS = [
    { uah: "purchasePrice", usd: "purchasePriceUSD" },
    { uah: "salePriceDomestic", usd: "salePriceDomesticUSD" },
    { uah: "fobPriceUAH", usd: "fobPriceUSD" },
  ];

  const priceSource = {};
  PRICE_PAIRS.forEach((pair) => (priceSource[pair.uah] = "uah"));

  function getRate() {
    const node = document.getElementById("rateInternal");
    return parseFloat(node.value) || 0;
  }

  function syncUsdFromUah(pair, rate) {
    const uahNode = document.getElementById(pair.uah);
    const usdNode = document.getElementById(pair.usd);
    if (!uahNode || !usdNode) return;
    const uah = parseFloat(uahNode.value) || 0;
    if (rate > 0) usdNode.value = Math.round(uah / rate);
  }

  function syncUahFromUsd(pair, rate) {
    const uahNode = document.getElementById(pair.uah);
    const usdNode = document.getElementById(pair.usd);
    if (!uahNode || !usdNode) return;
    const usd = parseFloat(usdNode.value) || 0;
    uahNode.value = (usd * rate).toFixed(2);
  }

  /** Populate every USD field from its UAH counterpart. Call once on boot. */
  function initPriceSync() {
    const rate = getRate();
    PRICE_PAIRS.forEach((pair) => syncUsdFromUah(pair, rate));
  }

  /** Wires the live UAH<->USD sync + rate-change recalculation. */
  function bindPriceSync(onChange) {
    const rateNode = document.getElementById("rateInternal");

    PRICE_PAIRS.forEach((pair) => {
      const uahNode = document.getElementById(pair.uah);
      const usdNode = document.getElementById(pair.usd);
      if (!uahNode || !usdNode) return;

      uahNode.addEventListener("input", () => {
        priceSource[pair.uah] = "uah";
        syncUsdFromUah(pair, getRate());
        onChange();
      });

      usdNode.addEventListener("input", () => {
        priceSource[pair.uah] = "usd";
        syncUahFromUsd(pair, getRate());
        onChange();
      });
    });

    if (rateNode) {
      rateNode.addEventListener("input", () => {
        const rate = getRate();
        if (rate <= 0) return;
        PRICE_PAIRS.forEach((pair) => {
          if (priceSource[pair.uah] === "usd") {
            syncUahFromUsd(pair, rate);
          } else {
            syncUsdFromUah(pair, rate);
          }
        });
        onChange();
      });
    }
  }

  function renderAll() {
    const inputs = readInputs();
    const result = Calculations.run(inputs);

    renderHero(result);
    renderIndicatorTable(inputs, result);
    renderCostsTable(inputs, result);
    renderVolumeTable(inputs, result);
    renderFinance(inputs, result);
    renderArbitrage(inputs, result);

    Storage.save(inputs);
    return { inputs, result };
  }

  function bindEvents(onChange) {
    ids.forEach((id) => {
      const node = document.getElementById(id);
      if (!node) return;
      node.addEventListener("input", onChange);
      node.addEventListener("change", onChange);
    });
  }

  return { readInputs, writeInputs, renderAll, bindEvents, initPriceSync, bindPriceSync };
})();
