/**
 * calculations.js
 * Core financial engine for the grain export deal calculator.
 * Mirrors the logic of the reference spreadsheet:
 *   - Cost per ton  = Purchase + Broker + Transloading + Surveyor + Fumigation + Insurance
 *                      + Agent commission - VAT + VAT compensation
 *   - Revenue/ton    = FOB price
 *   - Profit/ton     = Revenue/ton - Cost per ton
 *   - Totals         = per-ton figures * volume
 */

const Calculations = (() => {
  /**
   * @typedef {Object} DealInputs
   * @property {number} volume            Обсяг, т
   * @property {number} rateInternal      Внутрішній курс, UAH/USD
   * @property {number} rateInterbank     Міжбанк курс, UAH/USD
   * @property {number} purchasePrice     Ціна закупівлі, UAH/т
   * @property {number} salePriceDomestic Ціна продажу (база для комісії/ПДВ), UAH/т
   * @property {number} fobPriceUAH       Ціна FOB, UAH/т
   * @property {number} agentPct          Комісія посередника, %
   * @property {number} vatPct            ПДВ, %
   * @property {number} vatCompensationPct Компенсація ПДВ (% від суми ПДВ)
   * @property {number} brokerFeeUSD      Брокер, $/т (фіксовано)
   * @property {number} transloadingUSD   Перевалка, $/т
   * @property {number} surveyorUSD       Сюрвеєр, $/т
   * @property {number} fumigationUSD     Фумігація, $/т
   * @property {number} insuranceUSD      Страхування, $/т
   */

  function calcAgent(inputs) {
    return (inputs.salePriceDomestic * inputs.agentPct) / 100;
  }

  function calcVat(inputs) {
    return (inputs.salePriceDomestic * inputs.vatPct) / 100;
  }

  function calcVatCompensation(inputs) {
    const vat = calcVat(inputs);
    return (vat * inputs.vatCompensationPct) / 100;
  }

  /**
   * Broker / transloading / surveyor / fumigation / insurance are entered
   * in USD/т and converted to UAH/т using the internal exchange rate.
   */
  function calcLogisticsCostPerTon(inputs) {
    const rate = Number(inputs.rateInternal || 0);
    const usdToUAH = (usd) => Number(usd || 0) * rate;
    return (
      Number(inputs.purchasePrice || 0) +
      usdToUAH(inputs.brokerFeeUSD) +
      usdToUAH(inputs.transloadingUSD) +
      usdToUAH(inputs.surveyorUSD) +
      usdToUAH(inputs.fumigationUSD) +
      usdToUAH(inputs.insuranceUSD)
    );
  }

  function calcTotalCostPerTon(inputs) {
    const logistics = calcLogisticsCostPerTon(inputs);
    const agent = calcAgent(inputs);
    const vat = calcVat(inputs);
    const vatComp = calcVatCompensation(inputs);
    return logistics + agent - vat + vatComp;
  }

  function calcProfitPerTon(inputs) {
    return Number(inputs.fobPriceUAH || 0) - calcTotalCostPerTon(inputs);
  }

  /**
   * Runs the full deal calculation, returning both UAH and USD breakdowns.
   * @param {DealInputs} inputs
   */
  function run(inputs) {
    const volume = Number(inputs.volume || 0);
    const rate = Number(inputs.rateInternal || 0);

    const logisticsCostPerTon = calcLogisticsCostPerTon(inputs);
    const agentPerTon = calcAgent(inputs);
    const vatPerTon = calcVat(inputs);
    const vatCompPerTon = calcVatCompensation(inputs);
    const totalCostPerTon = calcTotalCostPerTon(inputs);
    const profitPerTon = calcProfitPerTon(inputs);

    const revenueTotal = Number(inputs.fobPriceUAH || 0) * volume;
    const costTotal = totalCostPerTon * volume;
    const profitTotal = profitPerTon * volume;
    const marginPct = revenueTotal ? (profitTotal / revenueTotal) * 100 : 0;
    const roiPct = costTotal ? (profitTotal / costTotal) * 100 : 0;

    const toUSD = (v) => Currency.toUSD(v, rate);
    const usdToUAH = (usd) => Number(usd || 0) * rate;

    return {
      perTon: {
        uah: {
          purchasePrice: Number(inputs.purchasePrice || 0),
          brokerFee: usdToUAH(inputs.brokerFeeUSD),
          transloading: usdToUAH(inputs.transloadingUSD),
          surveyor: usdToUAH(inputs.surveyorUSD),
          fumigation: usdToUAH(inputs.fumigationUSD),
          insurance: usdToUAH(inputs.insuranceUSD),
          logisticsCost: logisticsCostPerTon,
          agent: agentPerTon,
          vat: vatPerTon,
          vatCompensation: vatCompPerTon,
          totalCost: totalCostPerTon,
          fobPrice: Number(inputs.fobPriceUAH || 0),
          profit: profitPerTon,
        },
        usd: {
          purchasePrice: toUSD(inputs.purchasePrice),
          brokerFee: Number(inputs.brokerFeeUSD || 0),
          transloading: Number(inputs.transloadingUSD || 0),
          surveyor: Number(inputs.surveyorUSD || 0),
          fumigation: Number(inputs.fumigationUSD || 0),
          insurance: Number(inputs.insuranceUSD || 0),
          logisticsCost: toUSD(logisticsCostPerTon),
          agent: toUSD(agentPerTon),
          vat: toUSD(vatPerTon),
          vatCompensation: toUSD(vatCompPerTon),
          totalCost: toUSD(totalCostPerTon),
          fobPrice: toUSD(inputs.fobPriceUAH),
          profit: toUSD(profitPerTon),
        },
      },
      totals: {
        volume,
        revenueUAH: revenueTotal,
        revenueUSD: toUSD(revenueTotal),
        costUAH: costTotal,
        costUSD: toUSD(costTotal),
        profitUAH: profitTotal,
        profitUSD: toUSD(profitTotal),
        marginPct,
        roiPct,
      },
      rates: {
        internal: rate,
        interbank: Number(inputs.rateInterbank || 0),
      },
    };
  }

  /**
   * Simple time-value-of-money discount, used for the "cost of calendar
   * time" panel: how much profit is eroded by financing the deal for N days
   * at an annual rate.
   * @param {number} amount
   * @param {number} annualRatePct
   * @param {number} days
   */
  function timeValueCost(amount, annualRatePct, days) {
    if (!amount || !annualRatePct || !days) return 0;
    return (amount * (annualRatePct / 100) * days) / 365;
  }

  return {
    run,
    calcAgent,
    calcVat,
    calcVatCompensation,
    calcLogisticsCostPerTon,
    calcTotalCostPerTon,
    calcProfitPerTon,
    timeValueCost,
  };
})();
