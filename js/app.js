/**
 * app.js
 * Bootstraps the calculator: restores saved state, wires up events,
 * and hooks the header action buttons.
 */

(function initApp() {
  function setDefaultDatesIfEmpty() {
    const today = new Date().toISOString().slice(0, 10);
    ["dealDate", "purchaseDate", "saleDate"].forEach((id) => {
      const node = document.getElementById(id);
      if (node && !node.value) node.value = today;
    });
  }

  function boot() {
    const saved = Storage.load();
    if (saved) {
      UI.writeInputs(saved);
    } else {
      setDefaultDatesIfEmpty();
    }
    // Always ensure dates have a sane default even after restoring partial state.
    setDefaultDatesIfEmpty();

    // Populate the $/т fields (items 3, 5, 6) from their грн/т counterparts.
    UI.initPriceSync();

    let current = UI.renderAll();

    UI.bindEvents(() => {
      current = UI.renderAll();
    });

    UI.bindPriceSync(() => {
      current = UI.renderAll();
    });

    document.getElementById("btnReset").addEventListener("click", () => {
      if (!confirm("Скинути всі введені дані до значень за замовчуванням?")) return;
      Storage.clear();
      window.location.reload();
    });

    document.getElementById("btnExportCsv").addEventListener("click", () => {
      current = UI.renderAll();
      Exporter.exportCSV(current.inputs, current.result);
    });

    document.getElementById("btnExportJson").addEventListener("click", () => {
      current = UI.renderAll();
      Exporter.exportJSON(current.inputs, current.result);
    });

    document.getElementById("btnPrint").addEventListener("click", () => {
      Exporter.printResult();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
