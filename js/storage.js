/**
 * storage.js
 * Persists deal inputs to localStorage so the user's numbers survive
 * a page reload. Falls back gracefully if localStorage is unavailable.
 */

const Storage = (() => {
  const KEY = "agrocalculator.deal.v1";
  const HISTORY_KEY = "agrocalculator.history.v1";

  function isAvailable() {
    try {
      const t = "__test__";
      localStorage.setItem(t, t);
      localStorage.removeItem(t);
      return true;
    } catch (e) {
      return false;
    }
  }

  const available = isAvailable();

  function save(data) {
    if (!available) return false;
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      console.warn("AgroCalculator: unable to save state", e);
      return false;
    }
  }

  function load() {
    if (!available) return null;
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.warn("AgroCalculator: unable to load state", e);
      return null;
    }
  }

  function clear() {
    if (!available) return;
    localStorage.removeItem(KEY);
  }

  function saveToHistory(entry) {
    if (!available) return;
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const list = raw ? JSON.parse(raw) : [];
      list.unshift({ ...entry, savedAt: new Date().toISOString() });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 25)));
    } catch (e) {
      console.warn("AgroCalculator: unable to save history", e);
    }
  }

  function loadHistory() {
    if (!available) return [];
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  return { available, save, load, clear, saveToHistory, loadHistory };
})();
