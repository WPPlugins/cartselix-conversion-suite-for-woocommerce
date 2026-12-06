/*! Cartselix Conversion Suite Core v1.3.1 | GPLv2+ */
(function (W, D) {
  "use strict";
  var IDS = "sticky_atc,slide_cart_drawer,countdown_timer,stock_scarcity,announcement_bar,spin_wheel,exit_intent,trust_badges,sales_popups,currency_switcher,size_chart,whatsapp_chat,back_to_top,preorder_mode,recently_viewed,related_slider,terms_checkbox,instant_search,gdpr_cookie_banner,tab_title_blinker,quantity_breaks,fbt_bundles,bogo_deals,free_gift_bar,post_purchase_upsell,tiered_cart_rewards,cart_reserved_timer,skip_to_checkout,shipping_calculator,custom_badges,photo_reviews,csv_review_importer,auto_review_request,review_carousel,product_qa,jsonld_rich_snippets,wishlist_drawer,back_in_stock_alert,ai_seo_meta,click_analytics".split(",");
  var CURR = { USD: { s: "$", r: 1 }, EUR: { s: "€", r: 0.92 }, GBP: { s: "£", r: 0.79 }, INR: { s: "₹", r: 84.5 } };
  var FREE_DEFAULTS = {};
  [0, 2, 3, 4, 7, 9, 10, 11, 12, 14, 29, 36].forEach(function (i) { FREE_DEFAULTS[IDS[i]] = 1; });

  function mkImg(t, bg) {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='68' height='68'%3E%3Crect width='68' height='68' rx='10' fill='%23" + bg + "'/%3E%3Ctext x='34' y='42' font-family='sans-serif' font-weight='700' font-size='22' fill='%230e0f0c' text-anchor='middle'%3E" + t + "%3C/text%3E%3C/svg%3E";
  }
  var DEMO_PRODS = [], DEMO_REVS = [], DEMO_QA = [];
  var st = {
    cfg: {}, features: {}, currency: "USD", cart: [], wish: [], recent: [],
    reviews: [], qa: [], coupon: null, fbtActive: false,
    outOfStock: false, qtyTier: 1, cdSec: 8099, cartSec: 599, shipEst: "Enter ZIP for rate",
    telemetry: { views: 1, atc: 0, bundles: 0, checkouts: 0, upsells: 0 }, revSlideIdx: 0, timers: []
  };

  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function onClick(s, fn, r) { var e = $(s, r); if (e) e.onclick = fn; }
  function setTxt(s, v) { var e = $(s); if (e) e.textContent = v; }
  function rm(s) { var e = $(s); if (e) e.remove(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function safeImg(u) { u = String(u || ""); return /^(https?:\/\/|data:image\/|\/)/.test(u) ? esc(u) : mkImg("V", "eef1ec"); }
  function on(k) { return !!st.features[k]; }
  function pad2(n) { return String(n).padStart(2, "0"); }
  function fmt(usd) { var c = CURR[st.currency] || CURR.USD, v = (Number(usd) || 0) * c.r; return c.s + (st.currency === "INR" ? Math.round(v).toLocaleString() : v.toFixed(2)); }
  function saveLS(k, v) { try { W.localStorage.setItem("vb_" + k, JSON.stringify(v)); } catch (e) {} }
  function loadLS(k, d) { try { var v = W.localStorage.getItem("vb_" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function btn(lbl, kind, id, attr) { return '<button type="button" class="vb-btn vb-btn-' + kind + '"' + (id ? ' id="' + id + '"' : "") + (attr ? " " + attr : "") + ">" + lbl + "</button>"; }
  function mkEl(tag, id, cls, html) { var e = D.createElement(tag); if (id) e.id = id; if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function findProd(id) { return st.cfg.catalog.find(function (x) { return x.id === id; }); }

  function postAjax(action, extra, done) {
    if (!st.cfg.ajaxUrl) return;
    var p = new URLSearchParams({ action: action, nonce: st.cfg.cartNonce || "" });
    Object.keys(extra).forEach(function (k) { p.append(k, extra[k]); });
    fetch(st.cfg.ajaxUrl, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: p.toString() })
      .then(function (r) { return r.json(); }).then(done || function () {}).catch(done || function () {});
  }

  function adaptRawTheme() {
    if ((W.CARTSELIX_CONFIG || {}).isProductPage === false) return;
    if (!$("#vb-product-meta")) {
      var host = $(".summary.entry-summary,.product__info-wrapper,main") || D.body;
      var form = $('form.cart,form[action*="/cart/add"]'), meta = mkEl("div", "vb-product-meta");
      if (form && form.parentNode) form.parentNode.insertBefore(meta, form); else host.appendChild(meta);
    }
    if (!$("#vb-actions-slot")) {
      var m = $("#vb-product-meta"), act = mkEl("div", "vb-actions-slot", "vb-badge-row");
      if (m && m.parentNode) m.parentNode.insertBefore(act, m.nextSibling);
    }
    if (!$("#vb-catalog-anchor")) ($(".product,main") || D.body).appendChild(mkEl("div", "vb-catalog-anchor"));
    if (!$("#vb-reviews-anchor")) ($("#reviews,.woocommerce-tabs,main") || D.body).appendChild(mkEl("div", "vb-reviews-anchor"));
    $$(".woocommerce-Price-amount bdi,.price ins .amount,.product__price,.money:not(.vb-money)").forEach(function (el) {
      if (el.classList.contains("vb-money") || el.closest("#vb-cart-drawer,#vb-wish-drawer")) return;
      var num = parseFloat(String(el.textContent || "").replace(/[^0-9.]/g, ""));
      if (num > 0) { el.classList.add("vb-money"); if (!el.getAttribute("data-usd")) el.setAttribute("data-usd", num.toFixed(2)); }
    });
  }

  function track(ev) { if (on("click_analytics")) { st.telemetry[ev] = (st.telemetry[ev] || 0) + 1; saveLS("telemetry", st.telemetry); renderTelemetry(); } }
  function fireConfetti() {
    if (!on("tab_title_blinker")) return;
    var cols = ["#0e0f0c", "#9fe870", "#15803d", "#64748b"];
    for (var i = 0; i < 12; i++) {
      var p = mkEl("div", "", "vb-confetti"); p.style.left = Math.random() * 100 + "vw"; p.style.background = cols[i % 4];
      D.body.appendChild(p); setTimeout(function (el) { el.remove(); }, 1700, p);
    }
  }
  function toast(msg) {
    rm("#vb-toast-live");
    var t = mkEl("div", "vb-toast-live", "vb-toast", "<span>✓</span><div>" + msg + "</div>");
    D.body.appendChild(t); setTimeout(function () { t.remove(); }, 3200);
  }
  function refreshMoney() { $$(".vb-money").forEach(function (el) { var b = el.getAttribute("data-usd"); if (b !== null) el.textContent = fmt(b); }); }

  function loadConfig() {
    var base = W.CARTSELIX_CONFIG || {}, isDemo = base.isDemo !== false;
    var ls = base.syncLocalStorage !== false ? loadLS("config", null) : null;
    var h1 = $("h1.product_title,.product__title h1,h1"), fm = $(".vb-money[data-usd]"), ap = fm ? parseFloat(fm.getAttribute("data-usd")) : (isDemo ? 48 : 0);
    st.cfg = Object.assign({
      isDemo: isDemo, isProductPage: true,
      productId: isDemo ? "serum-pro" : "", productTitle: (h1 && h1.textContent.trim()) || "",
      productPrice: ap > 0 ? ap : (isDemo ? 48 : 0), whatsapp: isDemo ? "15550199234" : "",
      promoText: "Free Shipping over $75 · Save 20% Today", couponCode: "CART20",
      qty2Pct: 10, qty3Pct: 20, bogoPct: 50, fbtPct: 15, lowStockLeft: 4, countdownSec: 8099,
      gdprText: "Cookies & GDPR Consent Mode v2",
      freeGiftThreshold: 100, freeShipThreshold: 75, tierOffThreshold: 120, goalGiftThreshold: 150,
      catalog: isDemo ? DEMO_PRODS : [], recentOrders: [], checkoutUrl: "", ajaxUrl: "", cartNonce: ""
    }, base, ls || {});
    st.cfg.whatsapp = String(st.cfg.whatsapp || "").replace(/\D/g, "").slice(0, 15);
    if (isDemo && (!base.catalog || !base.catalog.length)) {
      st.cfg.catalog = [Object.assign({}, DEMO_PRODS[0], { id: st.cfg.productId, title: st.cfg.productTitle, price: st.cfg.productPrice })].concat(DEMO_PRODS.slice(1));
    } else if (!isDemo && st.cfg.productId && !findProd(st.cfg.productId) && st.cfg.productPrice > 0) {
      st.cfg.catalog = [{ id: st.cfg.productId, title: st.cfg.productTitle, price: st.cfg.productPrice, img: "" }].concat(st.cfg.catalog || []);
    }
    if (typeof base.outOfStock === "boolean" && !st.outOfStock) st.outOfStock = base.outOfStock;
    st.cdSec = Number(st.cfg.countdownSec) || 8099;
    var rawFeat = (ls && ls.features) || base.features || {}, fMap = {};
    IDS.forEach(function (id) { fMap[id] = id in rawFeat ? !!rawFeat[id] : !!FREE_DEFAULTS[id]; });
    st.features = fMap;
    st.cart = loadLS("cart", []); st.wish = loadLS("wish", []); st.recent = loadLS("recent", st.cfg.catalog.slice(0, 3));
    st.reviews = isDemo ? loadLS("reviews", (base.liveReviews && base.liveReviews.length ? base.liveReviews : DEMO_REVS).slice()) : (base.liveReviews || []).slice();
    st.qa = isDemo ? loadLS("qa", DEMO_QA.slice()) : (base.liveQa || []).slice();
    st.currency = loadLS("currency", base.storeCurrency && CURR[base.storeCurrency] ? base.storeCurrency : "USD");
    st.coupon = loadLS("coupon", null); st.telemetry = loadLS("telemetry", st.telemetry);
  }

  function tierRate(q) { return q === 2 ? (Number(st.cfg.qty2Pct) || 10) / 100 : (q >= 3 ? (Number(st.cfg.qty3Pct) || 20) / 100 : 0); }

  function getCartTotals() {
    var raw = 0, qty = 0, bogo = 0, qb = 0, bp = (Number(st.cfg.bogoPct) || 50) / 100;
    st.cart.forEach(function (it) {
      raw += it.price * it.qty; qty += it.qty;
      if (on("bogo_deals") && it.qty >= 2) bogo += Math.floor(it.qty / 2) * it.price * bp;
      if (on("quantity_breaks") && it.tierDisc) qb += it.price * it.qty * it.tierDisc;
    });
    var tier = on("tiered_cart_rewards") && raw >= st.cfg.tierOffThreshold ? raw * 0.1 : 0;
    var disc = bogo + qb + tier + (st.coupon ? raw * (st.coupon.pct / 100) : 0);
    var hasGift = (on("free_gift_bar") && raw >= st.cfg.freeGiftThreshold) || (on("tiered_cart_rewards") && raw >= st.cfg.goalGiftThreshold);
    return { raw: raw, qty: qty, disc: disc, net: Math.max(0, raw - disc), hasGift: hasGift };
  }

  function addToCart(prod, count, tierDisc, opts) {
    if (!prod) return;
    count = count || 1; opts = opts || {};
    var idx = st.cart.findIndex(function (x) { return x.id === prod.id && !!x.vip === !!opts.vip; });
    if (idx >= 0) { st.cart[idx].qty += count; if (tierDisc) st.cart[idx].tierDisc = Math.max(st.cart[idx].tierDisc || 0, tierDisc); }
    else st.cart.push({ id: prod.id, title: prod.title, price: prod.price, img: prod.img, qty: count, tierDisc: tierDisc || 0, vip: opts.vip ? 1 : 0 });
    if (on("recently_viewed")) { st.recent = [prod].concat(st.recent.filter(function (x) { return x.id !== prod.id; })).slice(0, 4); saveLS("recent", st.recent); }
    saveLS("cart", st.cart); track("atc"); renderCart();
    if (!opts.silent) { if (on("slide_cart_drawer")) openDrawer("cart"); else toast("Added <b>" + esc(prod.title) + "</b>"); }
  }

  function syncWooCheckout() {
    if (!st.cfg.ajaxUrl || !st.cfg.checkoutUrl) return;
    postAjax("cartselix_sync_cart", {
      items: JSON.stringify(st.cart.map(function (i) { return { id: i.id, qty: i.qty, vip: i.vip ? 1 : 0 }; })),
      fbt_active: st.fbtActive ? "1" : "", coupon: (st.coupon && st.coupon.code) || "", promo_pct: st.coupon ? String(st.coupon.pct || 0) : "0"
    }, function (d) { W.location.href = (d && d.data && d.data.checkoutUrl) || st.cfg.checkoutUrl; });
  }

  function clearInjected() {
    "#vb-announcement,#vb-sticky-atc,#vb-cart-drawer-wrap,#vb-wish-drawer-wrap,#vb-float-controls,#vb-gdpr-banner,#vb-spin-modal,#vb-exit-modal,#vb-size-modal,#vb-post-modal,#vb-sales-live".split(",").forEach(rm);
    st.timers.forEach(clearInterval); st.timers = [];
  }

  function mkDrawer(k, lbl, foot) {
    D.body.appendChild(mkEl("div", "vb-" + k + "-drawer-wrap", "", '<div class="vb-drawer-bg" id="vb-' + k + '-bg"></div><aside class="vb-drawer" id="vb-' + k + '-drawer"><div class="vb-drawer-hd"><span>' + lbl + ' (<span id="vb-' + k + '-cnt">0</span>)</span>' + btn("×", "out vb-btn-sm", "vb-" + k + "-x") + '</div><div class="vb-drawer-bd" id="vb-' + k + '-body"></div>' + (foot ? '<div class="vb-drawer-ft" id="vb-cart-foot"></div>' : "") + "</aside>"));
  }

  function ensureShell() {
    if (on("announcement_bar")) D.body.insertBefore(mkEl("div", "vb-announcement", "", esc(st.cfg.promoText) + " <b id='vb-ann-code'>" + esc(st.cfg.couponCode) + "</b>"), D.body.firstChild);
    mkDrawer("cart", "Cart", true); mkDrawer("wish", "Saved", false);
    "#vb-cart-bg,#vb-cart-x,#vb-wish-bg,#vb-wish-x".split(",").forEach(function (s) { onClick(s, closeDrawers); });

    var pill = function (id, lbl, cls) { return '<button type="button" class="vb-pill' + (cls ? " " + cls : "") + '" id="' + id + '">' + lbl + "</button>"; }, h = "";
    if (on("currency_switcher")) h += '<select id="vb-currency-select" class="vb-pill">' + ["USD ($)", "EUR (€)", "GBP (£)", "INR (₹)"].map(function (t) { return '<option value="' + t.slice(0, 3) + '">' + t + "</option>"; }).join("") + "</select>";
    if (on("spin_wheel")) h += pill("vb-spin-trigger", "Reward Wheel");
    if (on("wishlist_drawer")) h += pill("vb-wish-open", 'Saved (<span id="vb-wish-pill">0</span>)');
    if (on("slide_cart_drawer")) h += pill("vb-cart-open", 'Cart (<span id="vb-cart-pill">0</span>)', "vb-wa");
    if (on("whatsapp_chat") && st.cfg.whatsapp.length >= 6) h += '<a class="vb-pill vb-wa" id="vb-whatsapp" href="https://wa.me/' + esc(st.cfg.whatsapp) + "?text=" + encodeURIComponent(st.cfg.productTitle || D.title) + '" target="_blank" rel="noopener">Chat</a>';
    if (on("back_to_top")) h += pill("vb-top-btn", "↑ Top");
    D.body.appendChild(mkEl("div", "vb-float-controls", "vb-float-tr", h));

    var cs = $("#vb-currency-select");
    if (cs) { cs.value = st.currency; cs.onchange = function () { st.currency = cs.value; saveLS("currency", st.currency); refreshMoney(); renderCart(); renderSticky(); }; }
    onClick("#vb-cart-open", function () { openDrawer("cart"); });
    onClick("#vb-wish-open", function () { openDrawer("wish"); });
    onClick("#vb-top-btn", function () { W.scrollTo({ top: 0, behavior: "smooth" }); });
    onClick("#vb-spin-trigger", function () { openModal("spin"); });
  }

  function renderSticky() {
    rm("#vb-sticky-atc");
    if (!on("sticky_atc") || st.cfg.isProductPage === false || !st.cfg.catalog.length) return;
    var disc = tierRate(st.qtyTier), pre = st.outOfStock && on("preorder_mode");
    D.body.appendChild(mkEl("div", "vb-sticky-atc", "vb-sticky vb-bar", '<div><b>' + esc(st.cfg.productTitle) + '</b> <b class="vb-money" data-usd="' + (st.cfg.productPrice * st.qtyTier * (1 - disc)).toFixed(2) + '"></b>' + (pre ? ' <span class="vb-sticker vb-st-pre">PRE-ORDER</span>' : "") + '</div><div class="vb-flex">' + (on("skip_to_checkout") ? btn("Express Checkout →", "acc vb-btn-sm", "vb-express-checkout") : "") + btn(pre ? "Pre-Order Now" : "Add to Cart", "p vb-btn-sm", "vb-sticky-buy") + "</div>"));
    onClick("#vb-sticky-buy", function () { addToCart(st.cfg.catalog[0], st.qtyTier, disc); });
    onClick("#vb-express-checkout", function () { if (!st.cart.length) addToCart(st.cfg.catalog[0], st.qtyTier, disc, { silent: true }); triggerCheckout(); });
    refreshMoney();
  }

  function mountSearchSlot() {
    var sSlot = $("#vb-search-slot"); if (!sSlot) return;
    sSlot.innerHTML = on("instant_search") && st.cfg.catalog.length ? '<div class="vb-search-wrap"><input id="vb-instant-search" class="vb-inp vb-w100" type="search" placeholder="Search catalog..."><div class="vb-search-res" id="vb-search-res"></div></div>' : "";
    var inp = $("#vb-instant-search"), res = $("#vb-search-res");
    if (inp) inp.oninput = function () {
      var q = inp.value.trim().toLowerCase(); if (!q) { res.classList.remove("open"); return; }
      var hits = st.cfg.catalog.filter(function (p) { return p.title.toLowerCase().indexOf(q) >= 0; });
      res.innerHTML = hits.length ? hits.map(function (h) { return '<div class="vb-cart-row" style="padding:8px 10px"><span>' + esc(h.title) + ' — <b class="vb-money" data-usd="' + h.price + '"></b></span>' + btn("Add", "p vb-btn-sm", "", 'data-s-add="' + esc(h.id) + '"') + "</div>"; }).join("") : '<div style="padding:10px">No matches</div>';
      res.classList.add("open"); refreshMoney();
      $$("[data-s-add]", res).forEach(function (b) { b.onclick = function () { addToCart(findProd(b.getAttribute("data-s-add")), 1, 0); res.classList.remove("open"); }; });
    };
  }

  function mountProductWidgets() {
    mountSearchSlot();
    if (st.cfg.isProductPage === false || !st.cfg.catalog.length) return;
    var meta = $("#vb-product-meta"); if (!meta) return;
    var stBox = $("#vb-stickers") || mkEl("div", "vb-stickers", "vb-badge-row");
    stBox.innerHTML = (on("custom_badges") ? '<span class="vb-sticker vb-st-best">Bestseller</span><span class="vb-sticker vb-st-sale">Flash Offer</span><span class="vb-sticker vb-st-new">Featured</span>' : "") + (on("bogo_deals") ? '<span id="vb-bogo-badge" class="vb-sticker vb-st-sale">BOGO ' + (Number(st.cfg.bogoPct) || 50) + "% OFF</span>" : "") + (st.outOfStock && on("preorder_mode") ? '<span id="vb-preorder-banner" class="vb-sticker vb-st-pre">PRE-ORDER OPEN</span>' : "");
    if (!stBox.parentNode) meta.insertBefore(stBox, meta.firstChild);

    "#vb-countdown,#vb-scarcity,#vb-qty-breaks,#vb-bis-box,#vb-trust-badges,#vb-fbt".split(",").forEach(rm);
    if (on("countdown_timer") || on("cart_reserved_timer")) {
      if (on("countdown_timer")) meta.appendChild(mkEl("div", "vb-countdown", "vb-countdown", '<span>Offer Ends In</span><span class="vb-cd-digits" id="vb-cd-val">02:14:59</span>'));
      st.timers.push(setInterval(function () {
        if (st.cdSec > 0) st.cdSec--; if (st.cartSec > 0) st.cartSec--;
        setTxt("#vb-cd-val", pad2(Math.floor(st.cdSec / 3600)) + ":" + pad2(Math.floor((st.cdSec % 3600) / 60)) + ":" + pad2(st.cdSec % 60));
        setTxt("#vb-ct-digits", pad2(Math.floor(st.cartSec / 60)) + ":" + pad2(st.cartSec % 60));
      }, 1000));
    }
    var sq = typeof st.cfg.stockQty === "number" ? st.cfg.stockQty : (st.cfg.isDemo ? (Number(st.cfg.lowStockLeft) || 4) : -1);
    if (on("stock_scarcity") && sq > 0 && sq <= (Number(st.cfg.lowStockLeft) || 4)) meta.appendChild(mkEl("div", "vb-scarcity", "vb-scarcity", "Low stock: <b>" + sq + ' left</b><div class="vb-prog"><i style="width:78%"></i></div>'));
    if (on("quantity_breaks") && st.cfg.productPrice > 0) {
      var q2 = Number(st.cfg.qty2Pct) || 10, q3 = Number(st.cfg.qty3Pct) || 20;
      var qb = mkEl("div", "vb-qty-breaks", "vb-qbreaks", [[1, 0, "1x Single", ""], [2, q2 / 100, "2x Duo", "-" + q2 + "%"], [3, q3 / 100, "3x Pack", "SAVE " + q3 + "%"]].map(function (t) {
        return '<button type="button" class="vb-qb ' + (st.qtyTier === t[0] ? "active" : "") + '" data-qb-qty="' + t[0] + '" data-qb-disc="' + t[1] + '">' + (t[3] ? '<span class="vb-qb-tag">' + t[3] + "</span>" : "") + "<b>" + t[2] + '</b><div class="vb-money" data-usd="' + (st.cfg.productPrice * t[0] * (1 - t[1])).toFixed(2) + '"></div></button>';
      }).join(""));
      meta.appendChild(qb);
      $$("[data-qb-qty]", qb).forEach(function (b) {
        b.onclick = function () {
          st.qtyTier = +b.getAttribute("data-qb-qty"); var d = parseFloat(b.getAttribute("data-qb-disc"));
          $$(".vb-qb", qb).forEach(function (x) { x.classList.remove("active"); }); b.classList.add("active");
          var mp = $("#vb-main-price") || $(".woocommerce-Price-amount bdi");
          if (mp) mp.setAttribute("data-usd", (st.cfg.productPrice * st.qtyTier * (1 - d)).toFixed(2));
          renderSticky(); refreshMoney();
        };
      });
    }
    var act = $("#vb-actions-slot"), p0 = findProd(st.cfg.productId) || st.cfg.catalog[0];
    if (act && p0) {
      act.innerHTML = btn(st.outOfStock && on("preorder_mode") ? "Pre-Order Now" : "Add to Cart", "p", "vb-main-atc") + (on("size_chart") ? btn("Size Guide", "out", "vb-size-btn") : "") + (on("wishlist_drawer") ? btn("♡ Save", "out", "", 'data-vb-wish="' + esc(p0.id) + '"') : "");
      onClick("#vb-main-atc", function () { addToCart(p0, st.qtyTier, tierRate(st.qtyTier)); });
      onClick("#vb-size-btn", function () { openModal("size"); });
      $$("[data-vb-wish]").forEach(function (w) {
        w.onclick = function () {
          var item = findProd(w.getAttribute("data-vb-wish")) || p0, ex = st.wish.some(function (x) { return x.id === item.id; });
          st.wish = ex ? st.wish.filter(function (x) { return x.id !== item.id; }) : st.wish.concat([item]);
          saveLS("wish", st.wish); w.textContent = ex ? "♡ Save" : "♥ Saved"; renderWishlist();
        };
      });
    }
    if (on("back_in_stock_alert") && (st.outOfStock || st.cfg.isDemo)) {
      meta.appendChild(mkEl("div", "vb-bis-box", "vb-box", '<b>Restock Alert</b><div class="vb-flex"><input id="vb-bis-email" class="vb-inp vb-f1" type="email" placeholder="Email">' + btn("Notify", "p vb-btn-sm", "vb-bis-submit") + '</div><div id="vb-bis-msg" class="vb-ok-msg"></div>'));
      onClick("#vb-bis-submit", function () {
        var em = ($("#vb-bis-email").value || "").trim();
        if (em.indexOf("@") < 1) { setTxt("#vb-bis-msg", "Valid email required"); return; }
        setTxt("#vb-bis-msg", "Restock alert active for " + em);
        postAjax("cartselix_restock_subscribe", { product_id: st.cfg.productId, email: em });
      });
    }
    if (on("trust_badges")) meta.appendChild(mkEl("div", "vb-trust-badges", "vb-trust", "<span>256-Bit SSL</span><span>30-Day Guarantee</span><span>Visa · Mastercard · Apple Pay</span>"));
    if (on("fbt_bundles") && st.cfg.catalog.length >= 2) {
      var items = st.cfg.catalog.slice(0, 3), fp = Number(st.cfg.fbtPct) || 15, fmMul = 1 - fp / 100;
      var fbt = mkEl("div", "vb-fbt", "vb-box", "<b>Frequently Bought Together (-" + fp + '%)</b><div class="vb-fbt-list">' + items.map(function (it, idx) {
        return '<label class="vb-fbt-item"><span><input type="checkbox" class="vb-fbt-chk" data-idx="' + idx + '" checked> ' + esc(it.title) + '</span><span class="vb-money" data-usd="' + it.price + '"></span></label>';
      }).join("") + '</div><div class="vb-flex"><span>Bundle: <b id="vb-fbt-total" class="vb-money" data-usd="0"></b></span>' + btn("+ Add Bundle", "acc vb-btn-sm", "vb-fbt-add") + "</div>");
      meta.appendChild(fbt);
      var recalc = function () { var s = 0; $$(".vb-fbt-chk", fbt).forEach(function (c) { if (c.checked) s += items[+c.getAttribute("data-idx")].price; }); $("#vb-fbt-total", fbt).setAttribute("data-usd", (s * fmMul).toFixed(2)); refreshMoney(); };
      $$(".vb-fbt-chk", fbt).forEach(function (c) { c.onchange = recalc; }); recalc();
      onClick("#vb-fbt-add", function () { st.fbtActive = true; track("bundles"); $$(".vb-fbt-chk", fbt).forEach(function (c) { if (c.checked) addToCart(items[+c.getAttribute("data-idx")], 1, fp / 100, { silent: true }); }); openDrawer("cart"); fireConfetti(); }, fbt);
    }
    var catA = $("#vb-catalog-anchor");
    if (catA) {
      catA.innerHTML = "";
      if (on("related_slider") && st.cfg.catalog.length > 1) {
        var rSec = mkEl("section", "vb-related-slider", "vb-box", '<b>Complementary Picks</b><div class="vb-grid">' + st.cfg.catalog.slice(1, 5).map(function (p) {
          return '<div class="vb-card"><img class="vb-guard-img" src="' + safeImg(p.img) + '" alt="' + esc(p.title) + '" width="52" height="52"><b>' + esc(p.title) + '</b><b class="vb-money" data-usd="' + p.price + '"></b>' + btn("+ Quick Add", "p vb-btn-sm", "", 'data-rel-add="' + esc(p.id) + '"') + "</div>";
        }).join("") + "</div>");
        catA.appendChild(rSec);
        $$("[data-rel-add]", rSec).forEach(function (b) { b.onclick = function () { addToCart(findProd(b.getAttribute("data-rel-add")), 1, 0); }; });
      }
      if (on("recently_viewed") && st.recent.length) catA.appendChild(mkEl("section", "vb-recently-viewed", "vb-box", '<b>Recently Viewed</b><div class="vb-badge-row">' + st.recent.map(function (p) { return '<span class="vb-pill">' + esc(p.title) + ' (<b class="vb-money" data-usd="' + p.price + '"></b>)</span>'; }).join("") + "</div>"));
    }
    mountReviewsAndSEO();
  }

  function mountReviewsAndSEO() {
    var anc = $("#vb-reviews-anchor");
    if (anc) {
      anc.innerHTML = "";
      if (on("review_carousel") && st.reviews.length) {
        var r = st.reviews[st.revSlideIdx % st.reviews.length];
        anc.appendChild(mkEl("div", "vb-review-carousel", "vb-box", '<div class="vb-flex"><b>Customer Highlights</b><div>' + btn("‹", "out vb-btn-sm", "vb-rc-prev") + " " + btn("›", "out vb-btn-sm", "vb-rc-next") + '</div></div><p id="vb-rc-text">“' + esc(r.body) + "” — <b>" + esc(r.author) + "</b> (" + r.rating + "★)</p>"));
        onClick("#vb-rc-prev", function () { st.revSlideIdx = (st.revSlideIdx + st.reviews.length - 1) % st.reviews.length; mountReviewsAndSEO(); });
        onClick("#vb-rc-next", function () { st.revSlideIdx = (st.revSlideIdx + 1) % st.reviews.length; mountReviewsAndSEO(); });
      }
      if (on("photo_reviews") || on("csv_review_importer")) {
        anc.appendChild(mkEl("div", "vb-photo-reviews", "vb-box", '<div class="vb-flex"><b>Customer Reviews (' + st.reviews.length + ")</b>" + (on("csv_review_importer") && st.cfg.isDemo ? btn("Import CSV", "out vb-btn-sm", "vb-demo-csv-btn") : "") + "</div>" + (st.reviews.length ? '<div class="vb-grid">' + st.reviews.map(function (rv) {
          return '<div class="vb-card"><div class="vb-rev-stars">' + "★".repeat(rv.rating) + "</div><b>" + esc(rv.title) + "</b><p>" + esc(rv.body) + "</p><small>" + esc(rv.author) + (rv.verified ? " · Verified Owner" : "") + "</small></div>";
        }).join("") + "</div>" : "<p>No customer reviews yet.</p>") + '<div class="vb-badge-row"><input id="vb-rev-name" class="vb-inp" placeholder="Name"><input id="vb-rev-body" class="vb-inp vb-f1" placeholder="Review...">' + btn("Submit", "p vb-btn-sm", "vb-rev-add") + "</div>" + (on("auto_review_request") ? '<div id="vb-auto-review-status" class="vb-ok-msg">✓ Post-Order Review Request Active</div>' : "")));
        onClick("#vb-rev-add", function () {
          var au = ($("#vb-rev-name").value || "Customer").trim(), bd = ($("#vb-rev-body").value || "").trim();
          if (!bd) return;
          if (st.cfg.ajaxUrl) { postAjax("cartselix_submit_review", { product_id: st.cfg.productId, author: au, body: bd, rating: "5" }); $("#vb-rev-body").value = ""; toast("Submitted for moderation."); }
          else { st.reviews.unshift({ author: au, rating: 5, title: "Customer Review", body: bd, verified: false }); saveLS("reviews", st.reviews); mountReviewsAndSEO(); }
        });
        onClick("#vb-demo-csv-btn", function () { importReviewsCSV("h\nNora H.,5,Great,CSV review!\nLiam P.,5,Fast,Bundle!"); });
      }
      if (on("product_qa")) {
        var qa = mkEl("div", "vb-product-qa", "vb-box", "<b>Questions &amp; Answers</b>" + st.qa.map(function (item, i) {
          return '<div class="vb-qa-item ' + (i === 0 ? "open" : "") + '"><div class="vb-qa-q">' + esc(item.q) + '<span>+</span></div><div class="vb-qa-a">' + esc(item.a) + "</div></div>";
        }).join("") + '<div class="vb-flex"><input id="vb-qa-inp" class="vb-inp vb-f1" placeholder="Question...">' + btn("Ask", "out vb-btn-sm", "vb-qa-ask") + "</div>");
        anc.appendChild(qa);
        $$(".vb-qa-q", qa).forEach(function (q) { q.onclick = function () { q.parentNode.classList.toggle("open"); }; });
        onClick("#vb-qa-ask", function () {
          var qv = ($("#vb-qa-inp").value || "").trim();
          if (!qv) return;
          if (st.cfg.ajaxUrl) { postAjax("cartselix_ask_question", { product_id: st.cfg.productId, question: qv }); $("#vb-qa-inp").value = ""; toast("Question sent."); }
          else { st.qa.push({ q: qv, a: "Logged." }); saveLS("qa", st.qa); mountReviewsAndSEO(); }
        });
      }
    }
    rm("#vb-jsonld-schema");
    if (on("jsonld_rich_snippets") && !$("#cartselix-wp-jsonld") && st.reviews.length && st.cfg.productTitle) {
      var avg = (st.reviews.reduce(function (a, b) { return a + b.rating; }, 0) / st.reviews.length).toFixed(2);
      var sc = mkEl("script", "vb-jsonld-schema"); sc.type = "application/ld+json";
      sc.textContent = JSON.stringify({ "@context": "https://schema.org/", "@type": "Product", name: st.cfg.productTitle, offers: { "@type": "Offer", priceCurrency: "USD", price: String(st.cfg.productPrice) }, aggregateRating: { "@type": "AggregateRating", ratingValue: avg, reviewCount: String(st.reviews.length) } });
      D.head.appendChild(sc);
    }
    if (on("ai_seo_meta") && st.cfg.productTitle) {
      $$("img").forEach(function (img) { if (!img.getAttribute("alt")) img.setAttribute("alt", st.cfg.productTitle); });
      if (!$('meta[name="description"]')) { var m = D.createElement("meta"); m.name = "description"; m.content = st.cfg.productTitle + " — Official Details & Reviews."; D.head.appendChild(m); }
    }
    refreshMoney();
  }

  function renderCart() {
    var tot = getCartTotals();
    setTxt("#vb-cart-cnt", tot.qty); setTxt("#vb-cart-pill", tot.qty);
    var body = $("#vb-cart-body"), foot = $("#vb-cart-foot"); if (!body || !foot) return;
    var b = "";
    if (on("cart_reserved_timer")) b += '<div id="vb-cart-timer" class="vb-box">Reserved: <b id="vb-ct-digits">' + pad2(Math.floor(st.cartSec / 60)) + ":" + pad2(st.cartSec % 60) + "</b></div>";
    if (on("tiered_cart_rewards") || on("free_gift_bar")) {
      var goal = on("tiered_cart_rewards") ? st.cfg.goalGiftThreshold : st.cfg.freeGiftThreshold;
      var rem = Math.max(0, goal - tot.raw), pct = Math.min(100, Math.round((tot.raw / goal) * 100));
      b += '<div id="vb-reward-bar" class="vb-box">' + (rem > 0 ? 'Add <b class="vb-money" data-usd="' + rem.toFixed(2) + '"></b> for <b>Free Gift</b>' : "✓ <b>All Rewards Unlocked</b>") + '<div class="vb-prog vb-acc"><i style="width:' + pct + '%"></i></div></div>';
    }
    b += st.cart.length ? st.cart.map(function (it, i) { return '<div class="vb-cart-row"><div><b>' + esc(it.title) + '</b><br><span class="vb-money" data-usd="' + it.price + '"></span></div><div class="vb-qty-ctl"><button data-cdec="' + i + '">-</button><span> ' + it.qty + ' </span><button data-cinc="' + i + '">+</button></div></div>'; }).join("") : "<p>Cart is empty.</p>";
    if (st.cart.length && tot.hasGift) b += '<div class="vb-cart-row" id="vb-free-gift-row"><b>Bonus Gift</b><b>FREE</b></div>';
    if (on("shipping_calculator")) b += '<div id="vb-ship-calc" class="vb-flex"><input id="vb-zip" class="vb-inp vb-f1" placeholder="ZIP">' + btn("Estimate", "out vb-btn-sm", "vb-zip-btn") + '</div><small id="vb-ship-res">' + esc(st.shipEst) + "</small>";
    body.innerHTML = b;
    $$("[data-cdec]", body).forEach(function (x) { x.onclick = function () { var i = +x.getAttribute("data-cdec"); if (--st.cart[i].qty <= 0) st.cart.splice(i, 1); saveLS("cart", st.cart); renderCart(); }; });
    $$("[data-cinc]", body).forEach(function (x) { x.onclick = function () { st.cart[+x.getAttribute("data-cinc")].qty++; saveLS("cart", st.cart); renderCart(); }; });
    onClick("#vb-zip-btn", function () { var z = ($("#vb-zip").value || "10001").trim(); st.shipEst = (tot.raw >= st.cfg.freeShipThreshold ? "Free to " : "$6.95 to ") + z; renderCart(); });
    foot.innerHTML = '<div class="vb-flex"><span>Savings</span><b class="vb-ok-msg">-<span class="vb-money" data-usd="' + tot.disc.toFixed(2) + '"></span></b></div><div class="vb-flex" style="margin:6px 0"><b>Subtotal</b><b id="vb-cart-subtotal" class="vb-money" data-usd="' + tot.net.toFixed(2) + '"></b></div>' + (on("terms_checkbox") ? '<label class="vb-badge-row"><input type="checkbox" id="vb-terms-check"> Agree to Terms &amp; Policy</label>' : "") + btn("Checkout →", "p vb-w100", "vb-checkout-btn");
    onClick("#vb-checkout-btn", triggerCheckout); refreshMoney();
  }

  function triggerCheckout() {
    if (on("terms_checkbox")) { var c = $("#vb-terms-check"); if (c && !c.checked) { c.parentNode.classList.add("vb-shake"); toast("Confirm Terms &amp; Policy."); return; } }
    track("checkouts"); closeDrawers();
    if (on("post_purchase_upsell") && st.cfg.catalog.length) openModal("post");
    else if (st.cfg.ajaxUrl && st.cfg.checkoutUrl) syncWooCheckout();
    else toast("Order ready.");
  }

  function renderWishlist() {
    setTxt("#vb-wish-cnt", st.wish.length); setTxt("#vb-wish-pill", st.wish.length);
    var b = $("#vb-wish-body"); if (!b) return;
    b.innerHTML = st.wish.length ? st.wish.map(function (it) { return '<div class="vb-cart-row"><span>' + esc(it.title) + ' (<b class="vb-money" data-usd="' + it.price + '"></b>)</span>' + btn("Move to Cart", "p vb-btn-sm", "", 'data-wmove="' + esc(it.id) + '"') + "</div>"; }).join("") : "<p>No saved items.</p>";
    $$("[data-wmove]", b).forEach(function (x) { x.onclick = function () { addToCart(findProd(x.getAttribute("data-wmove")), 1, 0); }; });
    refreshMoney();
  }

  function openDrawer(w) { closeDrawers(); var p = w === "cart" ? "#vb-cart" : "#vb-wish"; if ($(p + "-bg")) { $(p + "-bg").classList.add("open"); $(p + "-drawer").classList.add("open"); } }
  function closeDrawers() { $$(".vb-drawer-bg,.vb-drawer").forEach(function (e) { e.classList.remove("open"); }); }

  function sizeTbl(inch) {
    var rows = inch ? [["S", "36 in", "26 in"], ["M", "39 in", "27 in"], ["L", "42.5 in", "28.5 in"]] : [["S", "92 cm", "66 cm"], ["M", "100 cm", "69 cm"], ["L", "108 cm", "72 cm"]];
    return "<tr><th>Size</th><th>Chest</th><th>Length</th></tr>" + rows.map(function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1] + "</td><td>" + r[2] + "</td></tr>"; }).join("");
  }

  function openModal(type) {
    var id = "vb-" + type + "-modal"; rm("#" + id);
    var cpn = esc(st.cfg.couponCode || "CART20"), up = st.cfg.catalog[2] || st.cfg.catalog[0] || DEMO_PRODS[0], upP = (up.price * 0.5).toFixed(2), body = "";
    if (type === "spin") body = '<h3>Reward Wheel</h3><div class="vb-wheel" id="vb-wheel-disc"></div><input id="vb-spin-email" class="vb-inp vb-w100" type="email" placeholder="Email">' + btn("Spin", "p vb-w100", "vb-spin-go") + '<div id="vb-spin-res" class="vb-ok-msg"></div>';
    if (type === "exit") body = "<h3>Save 15%</h3><p>Code <b>" + cpn + "</b></p>" + btn("Apply 15% Off", "acc vb-w100", "vb-apply-exit");
    if (type === "size") body = "<h3>Size Guide</h3><p>" + btn("CM", "out vb-btn-sm", "vb-u-cm") + " " + btn("Inches", "out vb-btn-sm", "vb-u-in") + '</p><table class="vb-w100" id="vb-size-tbl">' + sizeTbl(0) + "</table>";
    if (type === "post") body = "<h3>VIP Add-On (50% Off)</h3><p><b>" + esc(up.title) + "</b> — <b>$" + upP + "</b></p>" + btn("+ Add ($" + upP + ")", "acc vb-w100", "vb-pp-accept");
    var bg = mkEl("div", id, "vb-modal-bg open", '<div class="vb-modal"><button class="vb-close">×</button>' + body + "</div>");
    D.body.appendChild(bg);
    onClick(".vb-close", function () { bg.remove(); if (type === "post" && st.cfg.ajaxUrl && st.cfg.checkoutUrl) syncWooCheckout(); }, bg);
    onClick("#vb-spin-go", function () {
      var em = ($("#vb-spin-email").value || "").trim();
      if (em.indexOf("@") > 0) postAjax("cartselix_capture_lead", { email: em });
      $("#vb-wheel-disc").style.transform = "rotate(1110deg)"; st.coupon = { code: cpn, pct: 20 }; saveLS("coupon", st.coupon);
      setTimeout(function () { setTxt("#vb-spin-res", cpn + " applied!"); renderCart(); fireConfetti(); }, 350);
    });
    onClick("#vb-apply-exit", function () { st.coupon = { code: cpn, pct: 15 }; saveLS("coupon", st.coupon); renderCart(); bg.remove(); toast(cpn + " applied."); });
    onClick("#vb-u-in", function () { $("#vb-size-tbl").innerHTML = sizeTbl(1); });
    onClick("#vb-u-cm", function () { $("#vb-size-tbl").innerHTML = sizeTbl(0); });
    onClick("#vb-pp-accept", function () { track("upsells"); addToCart({ id: up.id, title: up.title + " (VIP)", price: +upP, img: up.img }, 1, 0, { silent: true, vip: 1 }); bg.remove(); if (st.cfg.ajaxUrl && st.cfg.checkoutUrl) syncWooCheckout(); else { toast("VIP added."); fireConfetti(); } });
  }

  function mountBehaviors() {
    if (on("gdpr_cookie_banner") && !loadLS("gdpr_ack", false)) {
      D.body.appendChild(mkEl("div", "vb-gdpr-banner", "vb-gdpr", "<span>" + esc(st.cfg.gdprText) + '</span><div class="vb-flex">' + btn("Essential", "out vb-btn-sm", "vb-gdpr-min") + btn("Accept All", "acc vb-btn-sm", "vb-gdpr-acc") + "</div>"));
      var setC = function (g) {
        var v = g ? "granted" : "denied", p = { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v };
        if (typeof W.gtag === "function") W.gtag("consent", "update", p);
        W.__vbConsentState = p; saveLS("gdpr_ack", true); rm("#vb-gdpr-banner");
      };
      onClick("#vb-gdpr-acc", function () { setC(true); }); onClick("#vb-gdpr-min", function () { setC(false); });
    }
    var ord = st.cfg.recentOrders && st.cfg.recentOrders[0];
    if (on("sales_popups") && (ord || st.cfg.isDemo)) {
      var lbl = ord ? ord.title + (ord.city ? " (" + ord.city + ")" : "") : (st.cfg.catalog[0] || DEMO_PRODS[0]).title;
      D.body.appendChild(mkEl("div", "vb-sales-live", "vb-toast", "<span>✓</span><div><b>Recent Order</b> · " + esc(lbl) + "</div>"));
    }
    if (on("exit_intent")) D.addEventListener("mouseleave", function (e) { if (e.clientY <= 0 && !W.__vbExitShown) { W.__vbExitShown = true; openModal("exit"); } });
    if (on("tab_title_blinker")) {
      var orig = D.title;
      D.addEventListener("visibilitychange", function () { D.title = D.hidden && st.cart.length ? "Items in cart — Save 15%" : orig; });
      $$(".vb-guard-img").forEach(function (i) { i.oncontextmenu = function (e) { e.preventDefault(); return false; }; });
    }
    renderTelemetry();
  }

  function renderTelemetry() { setTxt("#vb-telemetry-pill", on("click_analytics") ? st.telemetry.views + " views · " + st.telemetry.atc + " ATC · " + st.telemetry.bundles + " bundles · " + st.telemetry.checkouts + " checkouts" : ""); }
  function importReviewsCSV(txt) {
    var n = 0;
    String(txt || "").trim().split(/\r?\n/).slice(1).forEach(function (ln) {
      var c = ln.split(",");
      if (c.length >= 4) { st.reviews.unshift({ author: c[0].trim(), rating: Math.min(5, Math.max(1, parseInt(c[1], 10) || 5)), title: c[2].trim(), body: c.slice(3).join(",").trim(), verified: false }); n++; }
    });
    saveLS("reviews", st.reviews); mountReviewsAndSEO(); return n;
  }
  function init() { adaptRawTheme(); loadConfig(); clearInjected(); ensureShell(); mountProductWidgets(); renderSticky(); renderCart(); renderWishlist(); mountBehaviors(); }

  W.Cartselix = {
    ALL_FEATURE_IDS: IDS, init: init,
    getActiveFeatureCount: function () { return IDS.filter(on).length; },
    getConfig: function () { return { cfg: st.cfg, features: st.features, telemetry: st.telemetry, reviews: st.reviews, cart: st.cart }; },
    setOutOfStock: function (f) { st.outOfStock = !!f; init(); },
    addToCart: addToCart, openDrawer: openDrawer, openModal: openModal,
    triggerExitIntent: function () { openModal("exit"); }, importReviewsCSV: importReviewsCSV,
    getTelemetry: function () { return Object.assign({}, st.telemetry); }, fireConfetti: fireConfetti
  };
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", init); else init();
})(window, document);
