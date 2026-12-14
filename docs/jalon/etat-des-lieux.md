# État des lieux

Audit initial (Phase 0) du dépôt **M2A** (`C:\AI_WORKSPACE\m2a-automation`, branche `main`), réalisé **strictement en lecture seule** par inspection statique des fichiers de configuration, du code source et des ressources publiques (aucune commande de build, de lint ou de test n'a été exécutée).

---

## Résumé

Le projet `m2a-automation` est un **site vitrine monopage (SPA)** en français destiné à **M2A Automation**, cabinet d'ingénierie en automatisme industriel, supervision (SCADA/IHM) et réseaux industriels basé en Tunisie.

L'application repose sur un socle **Vite + React 18 + TypeScript + Tailwind CSS**, issu du modèle `vite-react-typescript-starter` (`package.json`). Sur le plan fonctionnel, le site présente déjà la charte visuelle (thème sombre noir/jaune doré, typographies `Orbitron` et `Inter`), l'ensemble des sections marketing (accueil animé, bandeau clients, différenciation, services, réalisations, contact, pied de page) et les logos associés dans `public/`.

En revanche, l'application se trouve encore à un stade de **prototype vitrine non finalisé pour la production** :
- **2 liens de navigation principaux sur 4 ne fonctionnent pas** (« Accueil » et « Réalisations ») en raison d'ancres DOM manquantes ou incompatibles ;
- plusieurs contrôles interactifs sont **factices ou inertes** (formulaire de contact limité à un `alert()`, bouton WhatsApp sans action, boutons « Voir les détails » du portfolio sans comportement, numéro de téléphone factice `+216 XX XXX XXX`, liens réseaux sociaux en `#`) ;
- **aucun test automatisé** ni workflow d'intégration continue n'est configuré dans le dépôt.

---

## Architecture observée

### Stack technique et outillage
- **Cœur applicatif** : React `^18.3.1`, React DOM `^18.3.1`, TypeScript `^5.5.3` (`tsconfig.app.json` avec `strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`).
- **Build & Dev** : Vite `^5.4.2` (`@vitejs/plugin-react`), configuration minimale dans `vite.config.ts`.
- **Styles & UI** : Tailwind CSS `^3.4.1`, PostCSS `^8.4.35`, Autoprefixer `^10.4.18`, `lucide-react` `^0.344.0`, `framer-motion` `^12.23.9`, `animate.css` `^4.1.1`.
- **Qualité statique** : ESLint `^9.9.1` (`eslint.config.js` flat config avec `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`).
- **Scripts `package.json`** : `dev`, `build`, `lint`, `preview`. Aucun script `test` ni `typecheck`.

### Organisation du code et des modules
L'application ne comporte ni routeur, ni couche API, ni store global, ni dossiers dédiés aux données (`src/data`) ou aux utilitaires (`src/utils`). Tous les contenus éditoriaux sont définis en dur à l'intérieur des composants React :

- `index.html` : document racine (`lang="fr"`), chargement Google Fonts (`Orbitron`, `Inter`), titre et balise `<meta name="description">`.
- `src/main.tsx` : point d'entrée montant `<App />` dans `<StrictMode>`.
- `src/App.tsx` : composition linéaire des 8 sections de la page :
  1. `src/components/Header.tsx` : barre de navigation fixe (`Accueil`, `Services`, `Réalisations`, `Contact`) et tiroir mobile avec gestion du défilement (`window.scrollY > 50`).
  2. `src/components/Hero.tsx` : section d'accueil plein écran avec motif SVG animé, logo, titre, boutons d'action (`#realisations`, `#contact`) et composant `Terminal`.
  3. `src/components/Terminal.tsx` : encart animé via `framer-motion` affichant 5 lignes d'expertise séquentiellement puis se masquant automatiquement après ~9 secondes.
  4. `src/components/ClientsBanner.tsx` : carrousel défilant infini (CSS `animate-scroll`) dupliquant une liste de 7 logos clients (McPhy Energy, Airbus, Vinci, Actemium, Storengy, Beumer Group, Michelin).
  5. `src/components/Differentiation.tsx` : grille de 4 cartes d'arguments clés (expérience, multi-constructeurs, supervision/motion control, formation/support).
  6. `src/components/Services.tsx` (`id="services"`) : grille de 4 cartes détaillant l'offre technique (Études & Programmation, Supervision & Vision, Mise en service & Dépannage, Réseaux & Communication).
  7. `src/components/Portfolio.tsx` (`id="realisations"`) : grille de 3 cartes de réalisations illustrées via des images externes (`images.pexels.com`) avec badges technologiques et bouton « Voir les détails ».
  8. `src/components/Contact.tsx` (`id="contact"`) : bloc de coordonnées, encart WhatsApp et formulaire contrôlé (`nom`, `societe`, `email`, `message`).
  9. `src/components/Footer.tsx` : identité visuelle, rappel des services, coordonnées et liens sociaux.
- `src/index.css` : styles globaux (313 lignes), directives Tailwind et animations CSS personnalisées.
- `public/` : 8 images PNG (logo M2A Automation et 7 logos clients).

---

## Couverture de tests

- **Couverture actuelle : 0 % (aucun test existant).**
- Aucun fichier de test (`*.test.*`, `*.spec.*`) ni répertoire de test n'est présent dans le dépôt.
- Aucune dépendance de test n'est installée (`vitest`, `jest`, `@testing-library/react`, `playwright`, `cypress`, `jsdom` sont absents de `package.json`).
- Aucun pipeline CI/CD (`.github/workflows`) n'est en place pour vérifier automatiquement le lint, le typage TypeScript, les tests ou le build.
- **Note méthodologique** : conformément au périmètre lecture seule de l'audit, les commandes `npm run lint` et `npm run build` n'ont pas été lancées.

---

## Risques et dettes techniques

### 1. Bugs fonctionnels bloquants pour l'utilisateur
- **Navigation cassée dans `src/components/Header.tsx`** :
  - `scrollToSection(section.toLowerCase())` cible `'accueil'` et `'réalisations'`.
  - `src/components/Hero.tsx` ne possède **pas d'attribut `id="accueil"`** : le clic sur « Accueil » reste sans effet.
  - `src/components/Portfolio.tsx` utilise **`id="realisations"` (sans accent)** alors que le header cherche `'réalisations'` (avec accent `é`) : le clic sur « Réalisations » depuis le menu desktop ou mobile reste sans effet.
- **Formulaire de devis factice (`src/components/Contact.tsx`)** : `handleSubmit` exécute uniquement `console.log(...)` et `alert(...)` ; aucun envoi réel (API, service email, webhook) n'est implémenté et les champs ne sont pas réinitialisés après soumission.
- **Boutons et liens morts** :
  - Bouton **« Ouvrir WhatsApp »** dans `Contact.tsx` sans `onClick` ni lien `<a>`.
  - Boutons **« Voir les détails »** sur les 3 cartes de `Portfolio.tsx` sans gestionnaire de clic, modale ni page associée.
  - Coordonnées et liens factices dans `Contact.tsx` et `Footer.tsx` : téléphone `+216 XX XXX XXX` (`tel:+216XXXXXXX`), lien localisation en `href="#"`, liens Facebook et LinkedIn en `href="#"`, éléments de liste du footer avec `cursor-pointer` mais sans navigation.
  - Copyright figé à `© 2024` dans `Footer.tsx`.

### 2. Qualité du code, TypeScript et gestion du cycle de vie
- **Import inutilisé bloquant potentiellement le lint/typecheck** : dans `src/components/Services.tsx` (ligne 2), `Cpu` est importé depuis `lucide-react` sans être utilisé ; compte tenu de `noUnusedLocals: true` (`tsconfig.app.json`) et de `typescript-eslint`, `tsc` et `npm run lint` risquent d'échouer tant que cet import persiste.
- **Fuites de minuteurs et décalage de mise en page dans `src/components/Terminal.tsx`** : deux `setTimeout` (3000 ms et 5000 ms) sont créés dans `useEffect` sans être stockés ni annulés dans la fonction de nettoyage ; de plus, la disparition complète du bloc (`showTerminal = false`) après ~9 secondes provoque un saut brutal du contenu dans la section Hero. Le fichier contient également `"use client";`, directive spécifique à Next.js superflue sous Vite.
- **Code et dépendances inutilisés** :
  - `react-scroll` et `@types/react-scroll` sont déclarés dans `dependencies` de `package.json` mais ne sont importés nulle part (`scrollIntoView` natif est utilisé).
  - Dans `ClientsBanner.tsx`, la propriété `isSpecial: true` sur Airbus est inutilisée (remplacée par `client.name === 'Airbus'`).
  - Dans `Header.tsx`, la classe dynamique `'animate__delay-' + (index + 1) + '00ms'` ne correspond à aucune classe standard d'`animate.css` (`1s`..`5s`).
  - L'alias `@/*` déclaré dans `tsconfig.app.json` n'est pas configuré dans `vite.config.ts` (`resolve.alias`).
  - Le nom du package reste générique (`"vite-react-typescript-starter"`).

### 3. CSS, ressources statiques et dépendances externes
- **Ordre CSS invalide et reliquats dans `src/index.css`** :
  - `@import url(...)` (ligne 5) est placé **après** `@tailwind base/components/utilities` (lignes 1-3) et duplique le chargement Google Fonts déjà effectué dans `index.html`.
  - Un reset global non encapsulé dans `@layer base` (`* { margin: 0; padding: 0; box-sizing: border-box; }`) est présent après les directives Tailwind.
  - La majorité des animations personnalisées (`.animate-fade-in`, `.animate-float`, `.animate-glow`, `.hover-lift`, `.bg-particles`, `.service-card`, `.typing-effect`, `.button-shine`, `.circuit-animated`, etc.) et `.bg-noise` (pointant vers un domaine externe `transparenttextures.com`) ne sont pas utilisées par les composants.
- **Nommage fragile des fichiers dans `public/`** : le logo principal contient des espaces et un accent (`/Logo Initiales Nominatif Moderne Minimaliste Noir Coloré.png`), et les logos clients mélangent espaces et casse d'extensions (`.png` vs `.PNG`), ce qui expose au risque d'erreurs 404 sur serveurs Linux sensibles à la casse ou via certains CDN.
- **Images distantes sans repli (`Portfolio.tsx`)** : dépendance directe aux URL `images.pexels.com` sans chargement différé (`loading="lazy"`) ni image de secours locale.

### 4. Accessibilité, sémantique HTML et SEO
- **Double balise `<h1>`** sur la même page (`Header.tsx` et `Hero.tsx`), nuisible à la hiérarchie sémantique et au SEO.
- **Accessibilité (a11y)** :
  - Les `<label>` du formulaire dans `Contact.tsx` ne sont pas liés aux champs (`htmlFor` / `id` absents).
  - La duplication des logos dans `ClientsBanner.tsx` n'est pas masquée aux lecteurs d'écran (`aria-hidden="true"` absent sur le second jeu) et ne respecte pas `prefers-reduced-motion`.
  - Les liens sociaux du `Footer.tsx` n'ont pas d'`aria-label`, et le menu mobile de `Header.tsx` ne gère ni la touche `Échap` ni le piégeage/retour du focus.
- **SEO & cohérence éditoriale** : absence de balises Open Graph / Twitter Card, de lien canonique, de `robots.txt` et de `sitemap.xml` ; mention de l'« IA embarquée » et de la « cybersécurité » dans `Hero`/`Terminal` sans service dédié correspondant dans `Services.tsx`.
