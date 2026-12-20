# Journal des versions

Toutes les modifications notables apportées à ce projet sont documentées dans ce fichier.

Le format s'appuie sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et ce projet adhère à la gestion sémantique de version ([Semantic Versioning](https://semver.org/lang/fr/)).

## [1.0.0]

### Ajouté

- **Site vitrine monopage M2A Automation** (`React 18`, `TypeScript`, `Vite 5`, `Tailwind CSS`) avec prise en charge de la préférence système `prefers-reduced-motion` (`MotionConfig` et défilement conditionnel) et lien d'évitement accessible vers `#main-content` (`src/App.tsx`, `src/main.tsx`, `src/index.css`).
- **Sections de présentation et navigation** :
  - En-tête fixe avec navigation par ancres et menu mobile accessible avec gestion du focus et fermeture via `Échap` (`src/components/Header.tsx`).
  - Section d'accueil avec terminal interactif animé (`src/components/Hero.tsx`, `src/components/Terminal.tsx`).
  - Bannière défilante des clients partenaires avec image de repli sécurisée (`src/components/ClientsBanner.tsx`, `src/data/clients.ts`, `src/components/SafeImage.tsx`).
  - Blocs « Pourquoi choisir M2A Automation ? » et « Nos Services » (`src/components/Differentiation.tsx`, `src/data/differentiation.ts`, `src/components/Services.tsx`, `src/data/services.ts`).
  - Portfolio filtrable par technologie et modale accessible de détail technique (`src/components/Portfolio.tsx`, `src/components/PortfolioModal.tsx`, `src/data/portfolio.ts`).
  - Pied de page avec navigation, liens sociaux optionnels et bouton de retour en haut (`src/components/Footer.tsx`, `src/components/ScrollToTop.tsx`).
- **Formulaire de contact configurable et validé** (`src/components/Contact.tsx`, `src/config/contact.ts`, `src/services/contactService.ts`, `src/vite-env.d.ts`, `.env.example`) :
  - Validation côté client des champs requis (`nom`, `societe`, `email`, `message`) et retour visuel des états de soumission, succès et erreur.
  - Envoi `POST` JSON vers `VITE_CONTACT_FORM_ENDPOINT` avec erreurs typées (`ENDPOINT_NOT_CONFIGURED`, `HTTP_ERROR`, `NETWORK_ERROR`).
  - Validation des variables `VITE_CONTACT_FORM_ENDPOINT`, `VITE_WHATSAPP_URL`, `VITE_LINKEDIN_URL` et `VITE_FACEBOOK_URL` via `parseSafeHttpUrl` (protocoles `http:`/`https:` uniquement, masquage des liens optionnels absents ou invalides).
- **SEO, ressources statiques et page 404** (`index.html`, `public/`) :
  - Métadonnées SEO, Open Graph et Twitter Card configurées pour `https://m2a-automation.com/`.
  - Fichiers `public/robots.txt`, `public/sitemap.xml`, `public/site.webmanifest`, page dédiée `public/404.html` (`noindex`) et visuels statiques associés (`public/*.png`, `public/images/`).
- **Contrôles qualité, CI et vérification pré-livraison** :
  - Scripts npm `typecheck`, `lint`, `test` (Vitest et Testing Library), `build` et `verify:release`, avec contrainte Node.js 20 (`engines` dans `package.json` et `.nvmrc`).
  - Script `scripts/verify-release.mjs` contrôlant dans `dist/` les fichiers requis, la validité de `site.webmanifest`, la résolution casse-sensible des assets locaux, l'unicité de l'origine HTTPS et l'option `--strict-env`.
  - Pipeline GitHub Actions `.github/workflows/ci.yml` exécutant installation reproductible (`npm ci`), `typecheck`, `lint`, `test`, `build`, `verify:release` et publication de l'artefact `m2a-automation-dist`.
- **Documentation** :
  - Documentation générale, configuration `VITE_*` et checklist de mise en production dans `README.md`.
  - Guide de mise en service, en-têtes HTTP de sécurité, contrat CORS et procédure de retour arrière dans `docs/mise-en-service.md`.

### Modifié

- Passage de la version du projet de `0.0.0` à `1.0.0` dans `package.json` et `package-lock.json`.
