# Portfolio de Cyril De Graeve

Site bilingue sous Next.js 15 (App Router). Les routes `/fr` et `/en` sont
générées à la compilation. Le middleware next-intl choisit la langue sur `/`.

## Développement

Depuis `my-portfolio/`, avec Node.js 22.13+ et pnpm 10.26.1 :

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Pages locales : [FR](http://localhost:3000/fr) et [EN](http://localhost:3000/en).
Les contenus se trouvent dans `messages/fr.json` et `messages/en.json`.
Les captures sont dans `public/projects/`. Les documents de 2024 sont conservés
dans `archive/`, hors des fichiers servis par Next.js.

## Vérifications avant déploiement

Arrêter `pnpm dev` avant la compilation : les deux commandes utilisent `.next/`.
La compilation télécharge les polices Outfit et Paytone One via next/font.

```bash
pnpm lint
pnpm typecheck
pnpm audit
pnpm build
pnpm exec playwright install chromium # une fois par version de Chromium
pnpm test
```

Playwright démarre le dernier build sur le port 3097. Les tests interceptent
les requêtes Formspree sans envoyer de message réel. Les contrôles axe
complètent la vérification manuelle de la navigation et des contrastes.
