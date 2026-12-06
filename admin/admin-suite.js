/* Cartselix 40-in-1 Admin Suite Interactive Filtering & CSV Importer */
(function (W, D) {
  "use strict";

  function initAdmin() {
    var tabs = D.querySelectorAll("[data-vba-cat]");
    var search = D.getElementById("vba-module-search");
    var cards = D.querySelectorAll("[data-vba-card]");
    var activeCat = "all";

    function applyFilter() {
      var q = search ? String(search.value || "").trim().toLowerCase() : "";
      var shown = 0;
      for (var i = 0; i < cards.length; i++) {
        var el = cards[i];
        var cat = el.getAttribute("data-vba-cat-item") || "";
        var tier = el.getAttribute("data-vba-tier") || "";
        var hay = (el.getAttribute("data-vba-search") || "").toLowerCase();
        var catOk = activeCat === "all" || activeCat === cat || activeCat === tier;
        var qOk = !q || hay.indexOf(q) >= 0;
        if (catOk && qOk) {
          el.style.display = "";
          shown++;
        } else {
          el.style.display = "none";
        }
      }
      var emptyMsg = D.getElementById("vba-empty-filter");
      if (emptyMsg) {
        emptyMsg.style.display = shown === 0 ? "block" : "none";
      }
    }

    for (var t = 0; t < tabs.length; t++) {
      tabs[t].addEventListener("click", function () {
        for (var j = 0; j < tabs.length; j++) tabs[j].classList.remove("active");
        this.classList.add("active");
        activeCat = this.getAttribute("data-vba-cat") || "all";
        applyFilter();
      });
    }

    if (search) {
      search.addEventListener("input", applyFilter);
    }

    var enableAllBtn = D.getElementById("vba-check-visible-btn");
    if (enableAllBtn) {
      enableAllBtn.addEventListener("click", function () {
        for (var i = 0; i < cards.length; i++) {
          if (cards[i].style.display !== "none") {
            var cb = cards[i].querySelector("input[type='checkbox']");
            if (cb && !cb.disabled) cb.checked = true;
          }
        }
      });
    }

    var importBtn = D.getElementById("vba-csv-import-btn");
    if (importBtn && W.CARTSELIX_ADMIN) {
      importBtn.addEventListener("click", function () {
        var prodSel = D.getElementById("vba-csv-product");
        var csvBox = D.getElementById("vba-csv-textarea");
        var statusEl = D.getElementById("vba-csv-status");
        var pid = prodSel ? prodSel.value : "";
        var csv = csvBox ? csvBox.value : "";
        if (!pid || !csv.trim()) {
          if (statusEl) statusEl.textContent = "Select a WooCommerce product and paste CSV rows first.";
          return;
        }
        importBtn.disabled = true;
        if (statusEl) statusEl.textContent = "Importing CSV reviews...";
        var body = new URLSearchParams();
        body.append("action", "cartselix_import_reviews_csv");
        body.append("nonce", W.CARTSELIX_ADMIN.nonce);
        body.append("product_id", pid);
        body.append("csv_data", csv);

        fetch(W.CARTSELIX_ADMIN.ajaxUrl, {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8" },
          body: body.toString()
        })
          .then(function (r) { return r.json(); })
          .then(function (res) {
            importBtn.disabled = false;
            if (res && res.success && res.data) {
              if (statusEl) statusEl.textContent = "Imported " + res.data.imported + " unverified product reviews into WooCommerce.";
            } else {
              var msg = (res && res.data && res.data.message) ? res.data.message : "Import failed.";
              if (statusEl) statusEl.textContent = msg;
            }
          })
          .catch(function () {
            importBtn.disabled = false;
            if (statusEl) statusEl.textContent = "Network error while importing CSV.";
          });
      });
    }
  }

  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", initAdmin);
  else initAdmin();
})(window, document);
