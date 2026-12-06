=== Cartselix Conversion Suite for WooCommerce ===
Contributors: averagehere
Tags: woocommerce, upsell, product bundles, cart drawer, gdpr
Requires at least: 6.0
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.3.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Modular slide cart drawer, volume quantity breaks, product bundles, photo reviews, Schema JSON-LD, and GDPR consent bar for WooCommerce.

== Description ==

**Cartselix Conversion Suite for WooCommerce** provides 40 modular, individually toggleable storefront merchandising, cart discount, product review, and GDPR consent tools inside one self-contained WooCommerce plugin.

Every module can be turned on or off independently from **WooCommerce -> Cartselix Suite** without editing theme templates or writing shortcodes. The storefront stylesheet and script run in plain JavaScript and CSS (under `15 KB` gzipped combined) and connect directly to your published `WC_Product` catalog, approved WooCommerce product reviews, and server-side `woocommerce_cart_calculate_fees` checkout math.

= What Happens on a Fresh Installation =

* **No External Account or API Key Required:** The plugin works immediately after activation on any site running WooCommerce.
* **Sensible Default Configuration:** Out of the box, 12 non-intrusive storefront widgets (Sticky Add to Cart, Promotional Countdown, Managed Low-Stock Meter, Top Announcement Bar, Payment Seals, Multi-Currency Display Switcher, Size Guide Modal, Optional Click-to-Chat, Quick-Scroll Pill, Recently Viewed Strip, Merchandising Badges, and Wishlist Drawer) are enabled, while the remaining 28 modules stay off until you toggle them on.
* **Real Store Data Only:** Catalog search, cross-sell grids, and Frequently Bought Together bundles read your published WooCommerce products (`wc_get_products()`). Order notifications read actual completed or processing store orders (`wc_get_orders()`), managed stock meters read real WooCommerce product inventory (`managing_stock()`), and `AggregateRating` Schema.org JSON-LD is output only when approved product reviews exist.

= Step-by-Step Configuration & Usage Guide =

1. **Open the Settings Screen:**
   After activating WooCommerce and **Cartselix Conversion Suite for WooCommerce**, go to **WooCommerce -> Cartselix Suite** (or click **Settings** directly under the plugin name on the **Plugins** screen).
2. **Publish at Least One WooCommerce Product:**
   If you are testing on a brand-new store, add at least one published product with a regular price under **Products -> Add New** (add 2–3 products if you want to preview Frequently Bought Together bundles and Cross-Sell grids).
3. **Enable or Disable Modules:**
   * Filter the 40 modules using the category tabs (**Conversion & GDPR**, **Bundles & Cart**, **Reviews & Schema**, **Wishlist & SEO**) or the search input.
   * Toggle individual module switches on or off, or use **Enable All 40 Modules** / **Reset to Recommended (12)** at the top of the page.
   * Click **Save All Cartselix Settings** at the bottom bar to apply your selection.
4. **Configure Volume Discounts, BOGO & Cart Reward Goals:**
   Scroll to **Pricing Rules & Cart Reward Thresholds** to customize:
   * **Buy 2 Volume Discount (%)** and **Buy 3+ Pack Discount (%)** — Controls both the product-page tiered quantity selector (Module #21) and the matching negative fee applied at WooCommerce checkout.
   * **BOGO 2nd Item Off (%)** — Sets the discount percentage applied to every second unit of the same item when Module #23 is enabled.
   * **FBT Bundle Savings (%)** — Sets the combo discount applied when a customer adds a Frequently Bought Together bundle (Module #22).
   * **Free Shipping Goal**, **10% Cart Milestone Goal**, and **Free Gift Unlock Goal** — Configures the progress thresholds inside the Slide-Out Smart Cart Drawer (Modules #02, #24, and #26).
5. **Customize Storefront Copy, Coupons, Timers & Brand Color:**
   In **Storefront Copy, Timers & Brand Styling**, configure:
   * **Top Announcement Bar Message** and **Featured Coupon Code** — Shown in the top bar, prize wheel, and exit modal. If you want WooCommerce to apply a native coupon code at checkout, create a matching coupon under **Marketing -> Coupons**.
   * **Primary Brand Accent Hex** — Updates the storefront widget button and highlight color variable (`--vb-p`).
   * **Offer Countdown (Minutes)** and **Low-Stock Threshold (Managed Stock)** — Sets countdown duration (Module #03) and the stock threshold below which managed-inventory products show remaining units (Module #04).
   * **Click-to-Chat Phone Number** — Optional digits-only international number (for example `15551234567`) for Module #12. Leave empty to keep the chat button hidden.
   * **GDPR Consent Banner Text** — Customizes the message shown in Module #19 (`EU GDPR & Consent Mode v2 Banner`).
6. **Manage Reviews, Customer Q&A, Waitlists & CSV Imports:**
   * **Customer Reviews (Module #31):** Reviews submitted through the storefront form are saved as pending WooCommerce product reviews (`comment_approved = 0`) for moderator approval under **Comments**. Verified-owner status is assigned only when WooCommerce confirms a purchase via `wc_customer_bought_product()`.
   * **Bulk CSV Review Importer (Module #32):** Select a published product in the importer panel, paste up to 200 CSV rows formatted as `author,rating,title,body`, and click **Import CSV Reviews to Product**. Imported rows are always stored as unverified reviews (`verified = 0`).
   * **Customer Q&A (Module #35) & Back-in-Stock Waitlists (Module #38):** Submitted customer questions are saved in `_cartselix_pending_qa` product post meta, and restock alert emails on out-of-stock products are saved in `_cartselix_restock_waitlist` product post meta.

= Complete List of 40 Toggleable Modules =

**1. Storefront Conversion & Consent Widgets (20 Modules):**
1. **Sticky Add-to-Cart Bar** — Pinned bottom purchase bar on single product pages with live price and add action.
2. **Slide-Out Smart Cart Drawer** — Side cart drawer with quantity steppers, coupon sync, shipping estimator, and reward progress bar.
3. **Promotional Offer Countdown** — Tabular countdown timer rendered inside single product summaries.
4. **Managed Low-Stock Meter** — Displays remaining stock count when WooCommerce inventory management is enabled on the product and stock is at or below your configured threshold.
5. **Free Shipping & Promo Top Bar** — Top announcement banner displaying your custom message and featured coupon code.
6. **Interactive Coupon Prize Wheel** — Optional email opt-in wheel that applies your featured promo discount.
7. **Exit-Intent Coupon Modal** — Detects desktop cursor exit trajectories and offers your featured coupon code.
8. **Checkout Security & Payment Seals** — Inline SSL, guarantee, and payment method badges below the product summary.
9. **Recent Order Notification Toast** — Corner notification populated strictly from real processing or completed WooCommerce orders.
10. **Multi-Currency Price Switcher** — Client-side `USD ($)`, `EUR (€)`, `GBP (£)`, and `INR (₹)` display converter for storefront price elements.
11. **CM / Inch Size Guide Modal** — Metric and imperial sizing table modal on product pages.
12. **Direct Click-to-Chat Concierge** — Optional floating `wa.me` inquiry link pre-filled with the active product title when a phone number is configured.
13. **Quick-Scroll Navigation Pill** — Smooth one-click scroll-to-top button on long catalog and product pages.
14. **Out-of-Stock Pre-Order Mode** — Allows WooCommerce backorders on out-of-stock products and updates purchase buttons to Pre-Order labels.
15. **Recently Viewed History Strip** — Displays a strip of products the visitor viewed during their browsing session.
16. **Complementary Cross-Sell Grid** — Displays additional published catalog items with 1-click Quick Add buttons.
17. **Cart Terms & Policy Gate** — Adds a required Terms & Policy confirmation checkbox inside the slide-out cart drawer prior to checkout.
18. **Instant Catalog Autocomplete** — Client-side search input filtering localized published products with instant cart add.
19. **EU GDPR & Consent Mode v2 Banner** — Cookie consent bar dispatching `gtag('consent', 'update', ...)` signals (`ad_storage`, `analytics_storage`, `ad_user_data`, `ad_personalization`).
20. **Inactive Tab Cart Reminder** — Updates the browser tab title when a shopper switches tabs while items are in the cart.

**2. Bundles, Cart Goals & Checkout Fee Rules (10 Modules):**
21. **Tiered Volume Quantity Breaks** — Interactive 1x / 2x / 3x quantity selector synchronized with `woocommerce_cart_calculate_fees`.
22. **Frequently Bought Together Bundle** — Multi-item bundle checklist below product summaries with configurable combo discount fee.
23. **BOGO Buy-X-Get-Y Engine** — Applies your configured percentage discount to every second unit of a qualifying cart item at checkout.
24. **Free Gift Unlock Progress Bar** — Shows remaining cart amount needed to reach your bonus gift threshold.
25. **1-Click Checkout Order Bump** — Optional pre-checkout add-on modal synchronized with WooCommerce cart fees.
26. **3-Tier Cart Milestone Tracker** — Tracks Free Shipping, 10% Cart Milestone Discount, and Top Gift goals inside the cart drawer.
27. **Cart Reservation Countdown** — Displays a 10-minute countdown timer inside the slide-out cart drawer.
28. **Express Direct Checkout Button** — Adds an Express Checkout button on the sticky bar that syncs items and redirects to WooCommerce checkout.
29. **In-Drawer Shipping Estimator** — Estimates shipping eligibility inside the cart drawer based on your Free Shipping Goal.
30. **Product Merchandising Badges** — Displays Bestseller, Flash Offer, and Featured pills above product summaries.

**3. Product Reviews, Q&A & Schema.org JSON-LD (6 Modules):**
31. **Customer Star Reviews Grid** — Displays approved WooCommerce product reviews and submits new visitor reviews to WordPress moderation.
32. **Bulk CSV Review Importer** — Admin importer for standard `author,rating,title,body` CSV rows, stored strictly as unverified reviews (`verified = 0`).
33. **Post-Order Review Request Email** — Schedules a single `wp_mail()` review invitation 3 days after an order reaches Completed status.
34. **Customer Testimonial Carousel** — Previous/next highlight slider displaying approved product reviews.
35. **Interactive Customer Q&A Tab** — Collapsible Q&A accordion with customer question submission stored in product post meta.
36. **Product Schema.org JSON-LD** — Outputs `Product`, `Brand`, `Offer`, and conditional `AggregateRating` structured data in `wp_head` when approved reviews exist.

**4. Wishlist, Waitlists & Storefront Utilities (4 Modules):**
37. **Save-for-Later Wishlist Drawer** — Save button and slide-out wishlist drawer with 1-click Move to Cart.
38. **Back-in-Stock Waitlist Capture** — Email capture box on out-of-stock products saved to `_cartselix_restock_waitlist` post meta.
39. **Missing Alt-Text & Meta Fallback** — Fills empty `alt` attributes on product page images using the product title and adds a meta description fallback if none is present.
40. **Local Conversion Counter** — Cookie-free local browser counter for Views, Add-to-Cart, Bundles, Upsells, and Checkouts.

= Third-Party & External Services Disclosure =

* **Click-to-Chat Link (`https://wa.me/`):** Optional and inactive until the store administrator enters a phone number and keeps Module #12 (*Direct Click-to-Chat Concierge*) enabled. When clicked by a shopper, it opens a standard user-initiated `https://wa.me/` URL in a new browser tab. No background network requests or visitor data are sent automatically by the plugin. Service terms and privacy details: [WhatsApp Terms of Service](https://www.whatsapp.com/legal/terms-of-service) and [WhatsApp Privacy Policy](https://www.whatsapp.com/legal/privacy-policy).
* **Zero Background Telemetry:** All assets run locally from your WordPress installation with zero external tracking SDKs or CDN calls.

== Installation ==

1. Ensure **WooCommerce** is installed and activated on your WordPress site.
2. Upload the `cartselix-conversion-suite-for-woocommerce` folder to `/wp-content/plugins/`, or upload the plugin ZIP via **Plugins -> Add New -> Upload Plugin** in WordPress Admin.
3. Activate **Cartselix Conversion Suite for WooCommerce** through the **Plugins** menu.
4. Click **Settings** under the plugin name (or navigate to **WooCommerce -> Cartselix Suite**).
5. Toggle the modules you wish to use, adjust your discount percentages, cart goals, coupon code, and brand accent color, and click **Save All Cartselix Settings**.

== Frequently Asked Questions ==

= Where do I configure modules and discount percentages after activating the plugin? =
Go to **WooCommerce -> Cartselix Suite** in your WordPress Admin sidebar, or click the **Settings** link directly beneath the plugin on the **Plugins** screen.

= Are all 40 modules unlocked in this WordPress.org version? =
Yes. Every module in the WordPress.org directory edition is unlocked and ready to toggle on or off with no license key, trial wall, or external account required.

= Does the CSV Review Importer mark imported reviews as verified purchases? =
No. Imported CSV reviews do not confirm a transaction on your store, so the importer explicitly saves them with `verified = 0` and `_cartselix_imported_review = 1`. Verified-owner status is assigned only when WooCommerce confirms an actual customer order via `wc_customer_bought_product()`.

= How do I format CSV rows for the Bulk CSV Review Importer? =
Select a published WooCommerce product in the importer panel and paste one review per line using four comma-separated columns: `author,rating,title,body` (up to 200 rows per batch). An optional header row starting with `author` is automatically skipped.

= Does Cartselix pull my real WooCommerce products and reviews automatically? =
Yes. `Cartselix_Woo_Bridge` loads published `WC_Product` items for search, cross-sell, and Frequently Bought Together widgets, and loads approved WooCommerce product reviews on single product pages.

= How do Tiered Quantity Breaks, BOGO, and FBT bundles calculate discounts at checkout? =
`Cartselix_Discounts` hooks into `woocommerce_cart_calculate_fees` and applies negative cart fees matching your configured Buy 2 (`%`), Buy 3+ (`%`), BOGO (`%`), FBT (`%`), and Cart Milestone settings so checkout totals match storefront selections.

= Does the Slide-Out Smart Cart Drawer sync items into the native WooCommerce cart? =
Yes. Proceeding to checkout from the Smart Cart Drawer sends a nonce-verified AJAX request (`cartselix_sync_cart`) that populates `WC()->cart`, applies any valid WooCommerce coupon, and redirects to `wc_get_checkout_url()`.

= When does the Managed Low-Stock Meter appear on product pages? =
On live WooCommerce stores, Module #04 displays only when stock management (`Manage stock?`) is enabled on the WooCommerce product and the remaining stock quantity is greater than zero and at or below your configured Low-Stock Threshold.

= Is the EU GDPR Cookie Consent banner compatible with Consent Mode v2? =
Yes. Clicking Accept All or Essential dispatches `gtag('consent', 'update', ...)` signals for `ad_storage`, `analytics_storage`, `ad_user_data`, and `ad_personalization` when `gtag` is present on the page.

= Does Cartselix work with standard classic and block WooCommerce themes? =
Yes. The plugin outputs standard WooCommerce product summary hooks (`woocommerce_single_product_summary` and `woocommerce_after_single_product_summary`) and includes a DOM fallback adapter for custom single-product layouts.

= Is Cartselix compatible with WooCommerce HPOS (High-Performance Order Storage)? =
Yes. Compatibility with `custom_order_tables` is declared on `before_woocommerce_init`.

= When is Schema.org AggregateRating JSON-LD output? =
`Cartselix_Reviews_Schema` outputs `Product`, `Brand`, `SKU`, and `Offer` JSON-LD on single product pages when Module #36 is active, and includes `AggregateRating` strictly when the product has one or more approved WooCommerce reviews (`review_count > 0`).

= Where are customer-submitted reviews and product Q&A questions stored? =
Submitted reviews are inserted as standard pending WordPress `review` comments (`comment_approved = 0`) under **Comments**. Customer questions submitted through Module #35 are stored in the `_cartselix_pending_qa` post meta key on that product.

= Where are Spin-Wheel email opt-ins and Back-in-Stock waitlist emails saved? =
Spin-Wheel email opt-ins are stored in the `cartselix_captured_leads` WordPress option (with total count shown in the dashboard header), and Back-in-Stock waitlist emails are saved in `_cartselix_restock_waitlist` on the corresponding WooCommerce product.

= Does Multi-Currency Price Switching change the checkout billing currency? =
Module #10 converts displayed storefront price amounts (`USD`, `EUR`, `GBP`, `INR`) for shopper reference; final WooCommerce checkout is processed in your store's configured base WooCommerce currency.

= How does Out-of-Stock Pre-Order Mode work? =
When Module #14 is enabled, `woocommerce_product_backorders_allowed` permits backorder checkout on out-of-stock products and updates storefront purchase buttons to Pre-Order labels.

= How does the Post-Order Review Request Email work? =
When Module #33 is enabled and an order transitions to Completed, WordPress Cron schedules a single `wp_mail()` message 3 days later inviting the customer to review their purchased item. Deactivating or uninstalling the plugin clears scheduled hooks.

= Does the plugin load scripts on WooCommerce Checkout or My Account pages? =
No. Storefront scripts and styles are skipped on `/checkout/`, `/my-account/`, and non-storefront admin screens so native payment gateway forms run undisturbed.

= Does Cartselix clean up its data when uninstalled? =
Yes. Deleting the plugin from WordPress executes `uninstall.php`, which removes `cartselix_suite_settings`, `cartselix_captured_leads`, cached order transients, and scheduled WP-Cron hooks.

= Where can I find live interactive demos, theme setup assistance, or multi-store support? =
Interactive storefront and admin demos, setup documentation, and optional multi-store HPOS setup assistance are available at `https://cartselix.pages.dev/`, and community support is available in the WordPress.org support forum.

== Screenshots ==

1. WordPress Admin Suite (`WooCommerce -> Cartselix Suite`) showing configuration overview, 40 module toggles, category filters, and pricing/threshold settings.
2. Single product and Slide-Out Smart Cart Drawer view showing Tiered Volume Quantity Breaks, Frequently Bought Together bundle, Sticky Add-to-Cart bar, and milestone progress bar.
3. Bulk CSV Review Importer (unverified review import) and Schema.org Product JSON-LD configuration panel.

== Changelog ==

= 1.3.1 =
* Added direct Documentation, Support Forum, and Multi-Store HPOS Concierge links on the Plugins screen and Cartselix Suite header.
* Verified full WordPress 7.1 and WooCommerce HPOS release metadata.

= 1.3.0 =
* Renamed plugin to Cartselix Conversion Suite for WooCommerce (`cartselix-conversion-suite-for-woocommerce`) with matching Cartselix symbols, hooks, and documentation URL.


= 1.2.2 =
* Updated plugin display name to `Cartselix Conversion Suite for WooCommerce` and text domain / slug to `cartselix-conversion-suite-for-woocommerce` (under 50 characters).
* Updated plugin authorship metadata (`Utkarsh Yadav`, `@averagehere`), added direct **Settings** link on the WordPress Plugins page, and added nonce verification to admin save notices.
* Rewrote `readme.txt` short description and documentation with step-by-step installation, module configuration, checkout fee synchronization, and review/Q&A management instructions.
* Scoped Low-Stock Meter on live stores to products with WooCommerce stock management enabled, and stripped standalone demo/licensing helpers from the WordPress.org storefront JS bundle.

= 1.2.1 =
* Stored CSV-imported reviews strictly with `verified = 0` and `_cartselix_imported_review = 1` so imported reviews never imply a verified store order.
* Assigned verified-owner status on submitted reviews strictly when confirmed via `wc_customer_bought_product()`.

= 1.2.0 =
* Packaged standalone zero-SDK WordPress.org edition with native WooCommerce handlers for moderated reviews, product Q&A, email opt-ins, backorder pre-orders, WP-Cron review emails, and cart fee synchronization.

= 1.1.0 =
* Added `Cartselix_Woo_Bridge` for live `WC_Product` catalog loading, `WC()->cart` AJAX synchronization, and `uninstall.php` cleanup.

= 1.0.0 =
* Initial release for WooCommerce.
