# Brew & Bean · Interactive 3D Café

An interactive 3D menu and cart demonstration featuring a café scene, camera transitions, pastry and espresso views, and in-browser ordering interactions.

`TypeScript` · `React` · `Three.js` · `React Three Fiber` · `Vite` · `GSAP`

## Engineering map

| Path | Responsibility |
| --- | --- |
| [`src/App.tsx`](src/App.tsx) | Scene, menu, cart and app state |
| [`src/components`](src/components) | 3D scene objects and camera controller |
| [`src/index.css`](src/index.css) | Styling and layout |

## Local development

Install Node.js and npm, then from the repository root:

```bash
npm ci
npm run dev
```

Open the local address printed by the development server. Verify the production bundle with `npm run build`.

[Hosted prototype](https://brew-and-bean-cafe.vercel.app). The cart is a demonstration, not a verified checkout or payment integration. Use `npm run lint` for the configured TypeScript check.

## Contributing

Review the implementation before proposing changes. Keep changes scoped to the UI, state management, or build configuration, include a reproducible example or validation step, and submit a pull request against the default branch. Never commit credentials or real user data.
