# VAULTED Audit-Ready Commerce Redesign

**Date:** 2026-07-17  
**Status:** Approved for implementation  
**Selected visual direction:** Option 3 — Archive House / Institutional Commerce  
**Market:** United States / USD  
**Implementation mode:** Fully operable frontend demo with local persistence

## 1. Objective

Transform the existing VAULTED storefront from a sparse, product-detail-like homepage into a bright, credible independent ecommerce experience for collectible protection and storage supplies.

The implementation must:

- clearly communicate the VAULTED brand and protection-only product boundary;
- support browsing, search, product evaluation, cart management, registration, sign-in, and account demo flows;
- publish the customer-service and policy content expected by a general US ecommerce trust/payment review;
- remain explicit that account, checkout, contact submission, and order behavior are demonstrations until production services are connected;
- preserve all existing uncommitted work and use only the published real catalog.

## 2. Visual Direction

The selected direction translates the order, calm, and authority of an archive or museum collection room into a modern retail site.

### 2.1 Design language

- Warm paper ivory and crisp white form the primary surfaces.
- Quiet sage and clay panels provide section depth without creating a card wall.
- Deep navy is the main text color.
- Archival purple is reserved for primary actions, focus states, icons, and small emphasis.
- Fine rules, measured whitespace, and editorial typography establish hierarchy.
- Shadows are limited to overlays and functional floating surfaces.
- Large pure-black or near-black backgrounds are prohibited.
- Decorative gradients, glass effects, neon effects, and generic dark ecommerce cards are prohibited.

### 2.2 Typography and imagery

- Display headings use the existing editorial serif direction where appropriate.
- Navigation, product information, policies, forms, prices, and specifications use a highly legible sans-serif.
- Product imagery comes only from approved, localized catalog media.
- No real collectible card faces, comics, coins, stamps, random packs, blind boxes, raffles, breaks, or chance products may be shown.
- UI icons must come from an installed icon library; no emoji, CSS drawings, or improvised inline artwork.

### 2.3 Responsive behavior

- Desktop uses a wide editorial grid with a maximum readable content width.
- Tablet reduces columns while retaining information hierarchy.
- Mobile uses a compact utility header, persistent search and cart access, stacked content, and an accessible navigation drawer.
- All layouts must avoid horizontal overflow at 320, 375, 768, 1280, and 1440 CSS pixels.

## 3. Global Storefront Shell

### 3.1 Header

The header becomes a complete two-tier commerce header:

1. A narrow service strip for source-authorized product messaging, market/currency, support, and order tracking.
2. A primary row containing the VAULTED wordmark, prominent search, sign-in/account, and cart count.
3. A category navigation row containing all products, the five allowed categories, the protection guide, and about content.

The mobile header keeps menu, search, account, and cart reachable. Navigation must be keyboard operable, expose visible focus, and restore focus when a drawer closes.

### 3.2 Footer

The footer must be substantial enough to serve shopping, support, account, company, and policy needs. It includes:

- brand summary and protection-only statement;
- Shop links;
- Help links;
- Account links;
- Company/editorial links;
- Policies links;
- privacy choices;
- newsletter signup;
- subdued payment-method presentation without claiming that payment is connected;
- copyright and market/currency display.

No legal entity, address, phone number, award, certification, response time, delivery promise, or return window may be invented.

## 4. Homepage

The homepage is a brand and shopping entry point, not a single-product hero.

### 4.1 Section order

1. Complete commerce header.
2. Editorial brand hero: “The archive starts with protection.”
3. Exactly five category entrances.
4. Curated featured products from the real catalog.
5. Materials, compatibility, and confidence education.
6. Protection-method guide.
7. Shop-by-format navigation.
8. Trust and service information.
9. Newsletter signup.
10. Complete footer.

### 4.2 Hero

The hero combines:

- a brand-level headline and supporting narrative;
- a primary “Shop protection” action;
- a secondary “Explore the guide” action;
- source-authorized, collector-focused, and material-care supporting statements;
- approved catalog product media arranged as a clean protective-supplies composition.

The hero must not imply that VAULTED manufactures products unless the catalog or future approved company configuration establishes that fact.

### 4.3 Category alignment

The five category entries are:

- Card protection
- Graded storage
- Binder systems
- Comic protection
- Coin & stamp storage

Each tile uses the same internal row structure:

1. icon and sequence number;
2. fixed/minimum title region;
3. description region;
4. bottom-aligned action.

This eliminates the current uneven title, description, and arrow alignment while permitting wrapped titles and responsive stacking.

### 4.4 Product and education content

Featured products are selected only from the published catalog and show approved images, title, brand, price, and inventory status. Educational claims remain factual and limited to recorded materials, dimensions, capacity, compatibility, care instructions, and warnings.

## 5. Commerce and Account Flows

### 5.1 Search

The search page queries the real catalog exported from `src/data/catalog.ts`. It supports:

- query-string-driven results;
- accessible search submission;
- result counts;
- relevant product cards;
- empty state with category recovery links;
- clearing the query and returning to all products.

### 5.2 Cart

The cart is a local frontend demonstration with browser persistence. It supports:

- adding a published product from the product detail page;
- quantity changes within available inventory;
- removing an item;
- clearing the cart;
- subtotal calculation in USD;
- empty state and continue-shopping actions;
- an explicit notice that shipping, tax, payment, and real order creation are not active.

No fabricated shipping, tax, fee, discount, or payment result may be shown.

### 5.3 Registration, sign-in, and account

The local demo supports:

- registration form validation;
- sign-in form validation;
- a local session;
- account overview and empty order state;
- sign-out and local-session clearing.

Passwords are validated in the form but never persisted. The interface explicitly states that it is a frontend demo, sends no email, creates no real customer account, and stores no production credentials.

### 5.4 Product detail

Every published product page continues to show:

- approved product image;
- title, brand, price, and inventory;
- description;
- materials;
- dimensions;
- capacity;
- compatibility;
- warnings and care/use notes;
- add-to-cart;
- return-to-catalog and related-product routes.

Related products must remain within the allowed protection/storage categories.

## 6. Trust, Help, and Policy Information

### 6.1 Required routes

The implementation includes:

- Policy center
- Privacy Policy
- Your Privacy Choices
- Cookie Preferences
- Terms of Use
- Shipping & Delivery
- Returns & Refunds
- Accessibility Statement
- Warranty & Product Care
- Intellectual Property / Takedown Contact
- Contact
- FAQ
- Protection guide
- Order tracking demo state

### 6.2 Truthful launch-state handling

A centralized site configuration owns all business and policy facts. Missing production facts remain nullable and are treated as launch blockers.

Until the user supplies approved production information:

- no address, phone number, legal entity, support email, return address, carrier, processing time, delivery estimate, return window, refund timing, tax policy, or warranty scope is invented;
- policy pages explain which production details remain to be supplied;
- contact and tracking interfaces do not imply transmission to a real service;
- demo builds block search-engine indexing;
- production validation must fail closed when required business facts remain absent or contain demo/example values.

Policy content is operational product copy, not a claim of legal review.

### 6.3 Privacy choices

Optional analytics and marketing preferences default off. Necessary local storage supports requested cart, demo-session, and privacy-choice behavior. Global Privacy Control, when present, overrides conflicting sale or targeted-advertising preferences.

## 7. Catalog and Media Boundaries

The storefront must import products only through `src/data/catalog.ts`.

Release invariants:

- 117 published products;
- 5 allowed categories;
- every runtime product has `rightsStatus: "licensed-import"`;
- every displayed media file is localized and available under the approved public media path;
- no broken image fallback that silently hides publishing errors;
- no fictitious product, collectible, random pack, blind box, raffle, break, or chance product.

The existing source-level media authorization, approved media-rights records, localized WebP files, and verified hashes remain the compliance basis. No SHA-256 value may be fabricated and no robots, login, captcha, watermark, or access restriction may be bypassed.

## 8. Accessibility and Interaction

The engineering target is WCAG 2.2 AA.

Required behavior includes:

- semantic landmarks and heading order;
- labeled inputs and clear validation messages;
- visible keyboard focus;
- keyboard-operable menus, dialogs, cart controls, and forms;
- Escape-to-close and focus restoration for overlays;
- live-region confirmation for cart and privacy actions;
- color contrast that does not depend on purple alone;
- meaningful alternative text from catalog media;
- reflow at 200% zoom and 320 CSS pixels;
- reduced-motion handling;
- no auto-playing or continuously moving content.

## 9. Data and Architecture

Existing domain boundaries remain authoritative:

- `CatalogRepository` for categories, products, search, and recommendations;
- `CartGateway` for local cart operations;
- `AuthGateway` for local demo account/session behavior;
- `CheckoutGateway` only for clearly labeled non-transactional demonstrations;
- `ConsentGateway` for cookie/privacy preferences and GPC behavior.

Browser persistence uses the existing storage abstraction with its memory fallback. Components do not import the generated JSON directly and do not couple UI behavior to a future Shopify or backend implementation.

## 10. Verification and Acceptance

Implementation is complete only when:

- the selected Option 3 reference and a 1440px implementation capture have been compared;
- `design-qa.md` exists and reports `final result: passed`;
- category cards are visibly aligned;
- header, mobile navigation, footer, search, cart, registration, sign-in, account, help, and policy routes work;
- all product surfaces remain within the 117-product / 5-category boundary;
- no broken images appear;
- representative keyboard, mobile, empty, error, and demo states pass;
- the complete project QA exits successfully:
  - `npm run lint`
  - `npm run typecheck`
  - `npm test`
  - `npm run build`
  - `npm run test:e2e`
  - `npm audit --offline --audit-level=high`

The configured Playwright server remains on port 3100. Port 3000 must not be used or terminated.

## 11. Deferred Production Inputs

The following remain explicitly deferred until supplied and approved by the user:

- legal entity and trade name;
- business and return addresses;
- support and privacy contact details;
- fulfillment locations and carriers;
- processing and delivery estimates;
- return eligibility window and exclusions;
- refund method and timing;
- tax and government-fee handling;
- warranty scope;
- real identity, email, payment, order, and tracking services.

These omissions do not block a truthful local demo, but they block production launch readiness.
