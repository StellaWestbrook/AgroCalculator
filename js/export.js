/**
 * export.js
 * Lets the user export the current calculation as CSV or JSON,
 * or trigger a print-friendly view.
 */

const Exporter = (() => {
  function downloadBlob(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function toCSV(inputs, result) {
    const rows = [
      ["Параметр", "UAH", "USD"],
      ["Обсяг, т", result.totals.volume, ""],
      ["Ціна закупівлі/т", result.perTon.uah.purchasePrice, result.perTon.usd.purchasePrice],
      ["Брокер/т", result.perTon.uah.brokerFee, result.perTon.usd.brokerFee],
      ["Перевалка/т", result.perTon.uah.transloading, result.perTon.usd.transloading],
      ["Сюрвеєр/т", result.perTon.uah.surveyor, result.perTon.usd.surveyor],
      ["Фумігація/т", result.perTon.uah.fumigation, result.perTon.usd.fumigation],
      ["Страхування/т", result.perTon.uah.insurance, result.perTon.usd.insurance],
      ["Комісія посередника/т", result.perTon.uah.agent, result.perTon.usd.agent],
      ["ПДВ/т", result.perTon.uah.vat, result.perTon.usd.vat],
      ["Компенсація ПДВ/т", result.perTon.uah.vatCompensation, result.perTon.usd.vatCompensation],
      ["Собівартість/т", result.perTon.uah.totalCost, result.perTon.usd.totalCost],
      ["Ціна FOB/т", result.perTon.uah.fobPrice, result.perTon.usd.fobPrice],
      ["Прибуток/т", result.perTon.uah.profit, result.perTon.usd.profit],
      ["", "", ""],
      ["Виручка, разом", result.totals.revenueUAH, result.totals.revenueUSD],
      ["Витрати, разом", result.totals.costUAH, result.totals.costUSD],
      ["Прибуток, разом", result.totals.profitUAH, result.totals.profitUSD],
      ["Маржа, %", result.totals.marginPct, ""],
      ["ROI, %", result.totals.roiPct, ""],
    ];
    return rows
      .map((r) => r.map((c) => (typeof c === "number" ? c.toFixed(2) : `"${c}"`)).join(";"))
      .join("\n");
  }

  function exportCSV(inputs, result) {
    const csv = "\uFEFF" + toCSV(inputs, result);
    downloadBlob(csv, `agro-deal-${Date.now()}.csv`, "text/csv;charset=utf-8");
  }

  function exportJSON(inputs, result) {
    const payload = { inputs, result, exportedAt: new Date().toISOString() };
    downloadBlob(JSON.stringify(payload, null, 2), `agro-deal-${Date.now()}.json`, "application/json");
  }

  function printResult() {
    window.print();
  }

  return { exportCSV, exportJSON, printResult };
})();
