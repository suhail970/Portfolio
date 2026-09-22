# Suhail Portfolio

Standalone personal portfolio, version **0.2.0**. Preserves the original liquid portrait hero, interactive 3D model, themes, portfolio sections, and navigation.

## Run locally

Requirements: Node.js **22.13+**, npm, and a WebGL-capable browser for the optional 3D portrait.

```bash
npm ci
npm run dev
```

Open **http://127.0.0.1:3100/**. Development binds to loopback and fails rather than silently switching ports if 3100 is occupied.

Production:

```bash
npm run build
npm run start
```

Production also binds to **127.0.0.1:3100**. Stop development before starting production on the same port. No credentials, environment file, database, or separate API is required. The minimal Cloudflare/Vinext worker entry supports local SSR and the rendered-HTML tests; no hosting account or storage binding is configured.

## Verify

```bash
npm run test:isolation   # standalone manifest, local imports/assets, excluded routes/files
npm run lint
npm run typecheck
npm test                 # production build + isolation and original portfolio SSR tests
npx playwright install chromium
npm run test:e2e          # builds, starts local production server, runs Chromium, stops server
```

Keep port 3100 free for the browser suite. Tests cover HTTP assets, excluded route 404s, desktop/mobile hydration, 3D loading and controls, theme persistence, command navigation, and the mobile menu. Screenshots and failure traces are written to ignored `test-results/`.

## Contents and provenance

Extracted from the local working tree at `D:/Version2/Portfolio(Suhail)_V2` without modifying that source. Only the personal portfolio entry, layout, styles, model component, required public assets, and applicable rendered-HTML assertions were retained. All dependencies are installed into this folder using its own `package-lock.json`; there are no sibling imports, links, copied credentials, or deployment identities.

The existing design is retained. One inherited accessibility timing defect was corrected: opening the command palette now changes visibility immediately while preserving its opacity fade, allowing its existing focus effect to work reliably.

## Existing limitations

- The contact form only shows a local acknowledgement and resets its fields; it does **not** send or store a message. Use the email link to contact Suhail.
- Profile statistics remain the original dated snapshot; external résumé/social links remain external.
- Large Three.js chunks and dependency deprecation warnings may appear during builds/browser checks. The 3D view requires WebGL; normal page content remains available independently.
