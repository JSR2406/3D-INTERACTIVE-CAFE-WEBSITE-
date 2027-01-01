# Brew & Beam · Interactive 3D Café

A static visual café concept with locally rendered 3D objects, day/night atmosphere, sample menu and in-memory demo bag. No real shop locations, inventory, taxes, accounts, orders, payment, customer data, analytics, or AI service are represented. All displayed prices are illustrative. The bag is deliberately lost on reload and is never submitted.

The optional 3D scene is lazy-loaded only after checking WebGL2 support; reduced-motion or manual static mode and rendering errors use the HTML menu and bag. The scene pauses when hidden, limits DPR/shadows and uses local geometric wall art instead of remote pictures and HDR resources. Remote fonts/noise and unused client-side Gemini secret injection are removed. Native modal menu/cart, labeled keyboard controls, closed-popup focus restoration. Cart uses catalog integer cents, max 9 of each item, max 30 total; no checkout or fake confirmation.

## Local development (Node 22.6+; tested on Node 24)
```sh
npm ci
npm test
npm run lint
npm run build
npm run dev
```
Do not configure real secrets; the .env.example has no required keys. No deployment is performed by these tests. Existing hosted prototype is not changed or probed by this draft.

## Verification
Existing locked npm ci succeeded, six offline tests passed (currency/quantity bounds, malformed IDs, mode and probe guards, active-source remote asset/key/fake checkout regression), and TypeScript and Vite production builds passed. Initial JS: 212.90 kB minified; gated optional scene 1,089.26 kB minified, build warning preserved. No real browser/GPU tested here (Chromium executable absent). No provider calls or external ordering.

## Remaining gates
Actual WebGL/GPU context loss, reduced-motion/browser, mobile/keyboard accessibility, visual comparison and low-end device performance remain to verify before public release. The product isn't a production commerce system.
