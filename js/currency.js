/**
 * currency.js
 * Handles UAH <-> USD conversion using the "internal" (внутрішній)
 * and "interbank" (міжбанк) exchange rates entered by the user.
 */

const Currency = (() => {
  /**
   * @param {number} uah
   * @param {number} rate  UAH per 1 USD
   * @returns {number} USD
   */
  function toUSD(uah, rate) {
    if (!rate) return 0;
    return uah / rate;
  }

  /**
   * @param {number} usd
   * @param {number} rate UAH per 1 USD
   * @returns {number} UAH
   */
  function toUAH(usd, rate) {
    return usd * rate;
  }

  function fmt(value, opts = {}) {
    const { decimals = 2, grouping = true } = opts;
    if (value === null || value === undefined || Number.isNaN(value)) return "—";
    return new Intl.NumberFormat("uk-UA", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouping,
    }).format(value);
  }

  function fmtUAH(value, decimals = 2) {
    return `${fmt(value, { decimals })} грн`;
  }

  function fmtUSD(value, decimals = 2) {
    return `$${fmt(value, { decimals })}`;
  }

  function fmtPct(value, decimals = 2) {
    if (value === null || value === undefined || Number.isNaN(value)) return "—";
    return `${fmt(value, { decimals })}%`;
  }

  return { toUSD, toUAH, fmt, fmtUAH, fmtUSD, fmtPct };
})();
