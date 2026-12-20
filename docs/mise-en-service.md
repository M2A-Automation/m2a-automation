# Guide de mise en service, sécurité hébergement et retour arrière

> **Périmètre du document** : ce guide décrit les décisions préalables, la préparation reproductible, les en-têtes HTTP de sécurité, le contrat CORS du formulaire de contact et les procédures de déploiement et de retour arrière pour **M2A Automation**. Aucun fichier de configuration hébergeur actif n'est créé dans le dépôt tant que l'hébergeur cible n'est pas arrêté.

---

## 1 — Décisions préalables avant bascule

Avant toute mise en production, l'équipe doit valider explicitement les cinq points suivants :

### 1.1 Choix de la plateforme d'hébergement
- Sélectionner un hébergeur de fichiers statiques supportant :
  - le **HTTPS obligatoire** (certificat TLS géré) ;
  - la configuration d'**en-têtes HTTP personnalisés** par chemin (`Content-Security-Policy`, `Cache-Control`, etc.) ;
  - la gestion d'une **page 404 personnalisée** retournant un vrai statut HTTP `404` ;
  - une **purge de cache CDN** rapide en cas de retour arrière.
- Exemples de plateformes adaptées : Netlify, Vercel, Cloudflare Pages, serveur web dédié (Nginx/Apache), stockage objet + CDN (S3 + CloudFront). *(À noter : un hébergement basique type GitHub Pages limite le contrôle fin des en-têtes HTTP de sécurité.)*

### 1.2 Validation du domaine final (vs `https://m2a-automation.com/`)
- Les métadonnées actuelles du dépôt utilisent l'origine `https://m2a-automation.com/`. **Ce domaine reste une proposition à valider définitivement** (avec ou sans sous-domaine `www.`, ou autre domaine cible) avant la mise en ligne.
- Si le domaine final retenu diffère de `https://m2a-automation.com/`, mettre à jour de manière strictement cohérente **tous** les emplacements suivants :
  - `index.html` : `<link rel="canonical">`, `meta[property="og:url"]`, `meta[property="og:image"]`, `meta[name="twitter:image"]` ;
  - `public/robots.txt` : directive `Sitemap:` ;
  - `public/sitemap.xml` : balise `<loc>`.
- Le script `scripts/verify-release.mjs` (`checkOriginsAndHttp`) rejette toute URL en `http://` et toute incohérence d'origine HTTPS entre ces trois fichiers.

### 1.3 Déploiement à la racine `/` vs en sous-dossier
- **Déploiement à la racine `/` (configuration actuelle)** : `vite.config.ts` ne définit pas d'option `base` (valeur par défaut `'/'`). Aucun ajustement de chemin n'est requis.
- **Déploiement en sous-dossier (ex. `/mon-sous-dossier/`)** : nécessite obligatoirement :
  1. D'ajouter `base: '/mon-sous-dossier/'` dans `vite.config.ts` ;
  2. D'adapter tous les chemins absolus commençant par `/` qui ne sont pas préfixés automatiquement par Vite :
     - `index.html` (`/logo-m2a.png`, `/site.webmanifest`) ;
     - `public/site.webmanifest` (`"start_url": "/"` et `"icons[].src": "/logo-m2a.png"`) ;
     - `public/404.html` (`<a href="/">Accueil</a>`) ;
     - `src/components/Header.tsx` et `src/components/Footer.tsx` (`/logo-m2a.png`) ;
     - `src/data/clients.ts` (`CLIENT_FALLBACK_LOGO` et `logo` des partenaires, ex. `/images/clients/fallback-client.svg`, `/mcphy-logo.png`, etc.) ;
     - `src/data/portfolio.ts` (`PORTFOLIO_FALLBACK_IMAGE` et `image` des réalisations, ex. `/images/portfolio/fallback-project.svg`, `/images/portfolio/machines-speciales.svg`, etc.) ;
     - `public/robots.txt` et `public/sitemap.xml`.
  3. De vérifier la compatibilité avec `scripts/verify-release.mjs`, qui contrôle les chemins absolus directement à la racine de `dist/`.

### 1.4 Variables d'environnement `VITE_*` réelles
Les variables sont lues via `import.meta.env` dans `src/config/contact.ts` (`getContactConfig`) et validées par `parseSafeHttpUrl` (seuls les protocoles `http:` et `https:` avec un nom d'hôte non vide sont acceptés ; en production, exiger exclusivement `https://`).

| Variable | Rôle | Statut | Comportement si absente ou invalide |
| --- | --- | --- | --- |
| `VITE_CONTACT_FORM_ENDPOINT` | URL HTTPS (`POST` JSON) du service de réception du formulaire de devis | **Requise en production** | `submitContactForm` lève `ContactSubmissionError` (`ENDPOINT_NOT_CONFIGURED`) : le formulaire affiche un message d'erreur de configuration. |
| `VITE_WHATSAPP_URL` | Lien HTTPS vers le contact WhatsApp | Optionnelle | Le bloc WhatsApp dans `src/components/Contact.tsx` est masqué. |
| `VITE_LINKEDIN_URL` | Lien HTTPS vers la page LinkedIn | Optionnelle | L'icône LinkedIn dans `src/components/Footer.tsx` est masquée. |
| `VITE_FACEBOOK_URL` | Lien HTTPS vers la page Facebook | Optionnelle | L'icône Facebook dans `src/components/Footer.tsx` est masquée. |

- **Aucun secret côté client** : toutes les variables `VITE_*` sont intégrées **en clair** dans le bundle JavaScript produit dans `dist/`. Ne jamais y stocker de clé API secrète, mot de passe ou jeton privé.
- **Protection Git** : `.gitignore` exclut `.env`, `.env.*` (sauf `!.env.example`) et `*.local`. Ne jamais versionner de fichier `.env` contenant des URL réelles.
- **Remplacement obligatoire des valeurs fictives** : aucune coordonnée d'exemple ne doit être utilisée en production. `scripts/verify-release.mjs --strict-env` bloque tout hôte contenant `example.com`, `exemple`, `localhost` ou `127.0.0.1` (`FORBIDDEN_ENV_HOSTS`).

### 1.5 Mentions légales et politique de confidentialité
- Avant l'ouverture publique du site, faire valider par le responsable légal :
  - les **mentions légales** (raison sociale, adresse, immatriculation, directeur de publication, coordonnées de l'hébergeur retenu) ;
  - la **politique de confidentialité / information RGPD** couvrant les données collectées par le formulaire (`nom`, `societe`, `email`, `message`), leur finalité, la durée de conservation, les destinataires (service hébergeant `VITE_CONTACT_FORM_ENDPOINT`) et l'exercice des droits des personnes.
- Actuellement, `src/components/Footer.tsx` n'affiche que le copyright et `src/components/Contact.tsx` indique une mention synthétique sur la confidentialité des échanges : vérifier si des liens/pages dédiés doivent être ajoutés avant la mise en production finale.

---

## 2 — Préparation reproductible et contrôles avant livraison

### 2.1 Environnement Node.js et dépendances
- **Version requise** : **Node.js 20** (`.nvmrc` fixé à `20`, `package.json` `"engines": { "node": ">=20 <21" }`, aligné sur `.github/workflows/ci.yml`).
- Vérifier la version active :
  ```bash
  node -v
  ```
- Installer exactement les versions verrouillées par `package-lock.json` :
  ```bash
  npm ci
  ```

### 2.2 Injection des variables `VITE_*` et export shell préalable
- Vite injecte statiquement les variables `VITE_*` **au moment de `npm run build`**. Toute modification ultérieure d'une variable reste sans effet tant que `npm run build` n'est pas relancé.
- **Point d'attention critique sur `verify:release -- --strict-env`** : `scripts/verify-release.mjs` lit directement `process.env.VITE_CONTACT_FORM_ENDPOINT` et **ne charge pas automatiquement** les fichiers `.env` ou `.env.local`. L'opérateur doit donc exporter les variables dans son shell **avant** d'exécuter `npm run build` et `npm run verify:release -- --strict-env`.
- Remplacer `<votre-endpoint-reel>` ci-dessous par l'URL HTTPS réelle fournie pour la production (sans utiliser `example.com`, `exemple`, `localhost` ni `127.0.0.1`) :

  Sous **Linux / macOS (bash/zsh)** :
  ```bash
  export VITE_CONTACT_FORM_ENDPOINT="https://<votre-endpoint-reel>/contact"
  # Optionnelles selon la décision Section 1.4 :
  # export VITE_WHATSAPP_URL="https://<lien-whatsapp-reel>"
  # export VITE_LINKEDIN_URL="https://<lien-linkedin-reel>"
  # export VITE_FACEBOOK_URL="https://<lien-facebook-reel>"
  ```

  Sous **Windows (PowerShell)** *(attention : avant de publier sur un serveur Linux, toujours vérifier la casse exacte des fichiers ; `verify:release` contrôle déjà la casse)* :
  ```powershell
  $env:VITE_CONTACT_FORM_ENDPOINT = "https://<votre-endpoint-reel>/contact"
  ```

### 2.3 Séquence complète de vérification et de build
Exécuter les commandes **dans cet ordre** après avoir exporté les variables `VITE_*` :

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run verify:release -- --strict-env
npm audit --omit=dev --audit-level=high
```

Détail des contrôles exécutés :
1. `npm run typecheck` : `tsc -p tsconfig.app.json --noEmit && tsc -p tsconfig.node.json --noEmit`.
2. `npm run lint` : `eslint .`.
3. `npm test` : `vitest run`.
4. `npm run build` : `vite build` (génère `dist/` avec les variables `VITE_*` injectées).
5. `npm run verify:release -- --strict-env` : vérifie dans `dist/` la présence de `index.html`, `robots.txt`, `sitemap.xml`, `404.html`, `site.webmanifest`, la validité du manifeste, l'existence casse-sensible des assets locaux, l'unicité de l'origine HTTPS SEO/robots/sitemap et la validité stricte de `VITE_CONTACT_FORM_ENDPOINT`.
6. `npm audit --omit=dev --audit-level=high` : vérifie l'absence de vulnérabilité haute/critique dans les dépendances de production.

---

## 3 — Sécurité HTTP, page 404 et stratégie de cache

Les blocs ci-dessous sont des **modèles génériques** à transposer dans la configuration de l'hébergeur ou du reverse-proxy retenu.

### 3.1 En-têtes HTTP de sécurité globaux (à appliquer aux pages HTML et réponses statiques)

```text
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self'; connect-src 'self' <origine-exacte-de-VITE_CONTACT_FORM_ENDPOINT>; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
X-Frame-Options: DENY
```

Notes d'adaptation importantes :
- **Absence de `'unsafe-inline'` dans `script-src`** : le build Vite ne génère pas de script inline dans `index.html` ; conserver `script-src 'self'`.
- **Gestion explicite des styles en ligne (`style-src`)** :
  - L'application utilise des styles en ligne à trois endroits :
    1. `src/components/Terminal.tsx` (attribut `style` pour `animationDuration`) ;
    2. `framer-motion` (styles en ligne appliqués dynamiquement sur les éléments animés) ;
    3. `public/404.html` (bloc `<style>...</style>` intégré dans l'en-tête HTML).
  - C'est pourquoi le modèle ci-dessus inclut `'unsafe-inline'` dans `style-src` avec `'self'` et `https://fonts.googleapis.com`.
  - Si votre politique sécurité impose de restreindre davantage `style-src`, testez d'abord avec `Content-Security-Policy-Report-Only` sur l'environnement de pré-production (par exemple en combinant `style-src-elem` avec le hash SHA-256 du `<style>` de `public/404.html` et `style-src-attr 'unsafe-inline'`, après validation de compatibilité des navigateurs cibles).
- **`connect-src`** : remplacer `<origine-exacte-de-VITE_CONTACT_FORM_ENDPOINT>` uniquement par le schéma, l'hôte et le port éventuel de l'endpoint réel (format `https://<hote-endpoint>`).
- **HSTS (optionnel après validation HTTPS)** : une fois le certificat TLS confirmé sur le domaine final (et sur les sous-domaines s'il y en a), ajouter `Strict-Transport-Security: max-age=31536000; includeSubDomains`.

### 3.2 Gestion de la page 404 (`public/404.html`)
- `public/404.html` est copié à la racine de `dist/404.html` lors du build et inclut `<meta name="robots" content="noindex" />`.
- Configurer l'hébergeur pour servir `404.html` avec le **statut HTTP `404`** sur toute route inconnue. Ne pas rediriger les routes inexistantes en `200` vers `index.html` (le site est une page unique `/` sans routage multi-URL).
- Appliquer les mêmes en-têtes de sécurité sur la réponse `404.html` (en veillant à autoriser son bloc `<style>` interne dans `style-src`) et un cache désactivé (`Cache-Control: no-store`).

### 3.3 Stratégie `Cache-Control` différenciée par ressource
Ne **jamais** appliquer `immutable` globalement à tout le site. Configurer des règles distinctes :

| Ressource / Chemin | En-tête `Cache-Control` recommandé | Justification |
| --- | --- | --- |
| `/assets/*` | `public, max-age=31536000, immutable` | Fichiers JS/CSS générés par Vite avec hash de contenu dans le nom. |
| `/index.html` (et `/`) | `no-cache, must-revalidate` | Garantit que les navigateurs vérifient immédiatement les nouveaux builds et les rollbacks. |
| `/404.html` | `no-store` | Évite la mise en cache d'une réponse d'erreur. |
| `/robots.txt`, `/sitemap.xml`, `/site.webmanifest`, `/logo-m2a.png`, `/images/*`, `/*.png` | `public, max-age=3600, must-revalidate` | Ressources non hashées : cache court permettant une mise à jour rapide en production. |

---

## 4 — Contrat CORS du formulaire de contact

D'après `src/services/contactService.ts` (`submitContactForm`), lorsque `VITE_CONTACT_FORM_ENDPOINT` pointe vers une origine différente du site vitrine, le navigateur exécute un échange CORS strict.

### 4.1 Requête émise par le navigateur
1. **Pré-vérification (preflight)** : le navigateur envoie automatiquement une requête **`OPTIONS`** avant le `POST` car la requête utilise `Content-Type: application/json` et `Accept: application/json`.
2. **Requête effective** (`fetch(formEndpoint, ...)` sans `credentials: 'include'`) :
   - Méthode : **`POST`**
   - En-têtes :
     ```text
     Content-Type: application/json
     Accept: application/json
     ```
   - Corps JSON envoyé (valeurs nettoyées par `.trim()`) :
     ```json
     {
       "nom": "string",
       "societe": "string",
       "email": "string",
       "message": "string"
     }
     ```

### 4.2 Réponses attendues côté serveur (endpoint)
- **Réponse à `OPTIONS` (preflight)** :
  - Code HTTP : **`2xx`** (typiquement `200` ou `204`).
  - En-têtes CORS requis :
    ```text
    Access-Control-Allow-Origin: <origine-exacte-du-site-de-production>
    Access-Control-Allow-Methods: POST, OPTIONS
    Access-Control-Allow-Headers: Content-Type, Accept
    Access-Control-Max-Age: 86400
    Vary: Origin
    ```
  - Ne pas utiliser `Access-Control-Allow-Origin: *` si l'endpoint est réservé au site en production : déclarer l'origine exacte (ex. `https://m2a-automation.com` si ce domaine est retenu en Section 1.2, sans slash final).
- **Réponse à `POST`** :
  - Code HTTP : **`2xx`** (`contactService.ts` vérifie `response.ok`, c'est-à-dire tout statut `200–299` ; tout autre statut déclenche `ContactSubmissionError` avec `code: 'HTTP_ERROR'` et `status: response.status`).
  - En-tête CORS requis sur la réponse `POST` également :
    ```text
    Access-Control-Allow-Origin: <origine-exacte-du-site-de-production>
    Vary: Origin
    ```
  - Si cet en-tête manque sur la réponse `POST` (ou en cas d'échec réseau/TLS), `fetch()` rejette et `contactService.ts` remonte `NETWORK_ERROR`.
  - En réponse à `Accept: application/json`, il est recommandé que le serveur renvoie un corps JSON valide (ex. `{"ok":true}`) avec `Content-Type: application/json`.

---

## 5 — Mise en ligne et retour arrière (rollback)

### 5.1 Avertissement sur l'artefact CI `m2a-automation-dist`
- Le workflow `.github/workflows/ci.yml` génère l'artefact nommé **`m2a-automation-dist`** (contenu de `dist/`, conservé **`14` jours**).
- **Point de vigilance critique** : ce workflow exécute `npm run build` et `npm run verify:release` **sans `--strict-env`** et **sans variables `VITE_*` de production par défaut**.
- Par conséquent, **l'artefact `m2a-automation-dist` issu de la CI standard ne doit pas être mis en production tel quel** : le formulaire de contact y serait inopérant (`ENDPOINT_NOT_CONFIGURED`).
- Deux options saines pour produire le livrable de production :
  1. Construire le bundle localement ou depuis un workflow de release dédié disposant des variables `VITE_*` de production et validé par `npm run verify:release -- --strict-env` (Section 2) ;
  2. Archiver cet artefact de release validé (avec son commit / tag Git associé) pour pouvoir le redéployer directement en cas d'incident.

### 5.2 Procédure de mise en ligne étape par étape
1. **Valider les prérequis (Section 1)** : hébergeur, domaine final, racine vs sous-dossier, variables `VITE_*` réelles, mentions légales/confidentialité.
2. **Construire et vérifier le livrable (Section 2)** : exporter les variables `VITE_*` de production, exécuter `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run verify:release -- --strict-env` et `npm audit --omit=dev --audit-level=high`.
3. **Tracer la version déployée** : poser un tag Git (ex. `v1.0.0`) sur le commit exact et conserver une copie identifiée du `dist/` validé.
4. **Déployer le contenu de `dist/`** : transférer les fichiers contenus dans `dist/` vers la cible de l'hébergeur (racine du site ou sous-dossier configuré).
5. **Appliquer la configuration HTTP (Section 3)** : vérifier que la CSP, les en-têtes de sécurité, la règle `404.html` (statut `404`) et les règles `Cache-Control` différenciées sont actifs.
6. **Contrôle post-mise en ligne (smoke test)** :
   - Ouvrir l'URL HTTPS finale et vérifier l'absence d'erreur réseau ou CSP dans la console navigateur ;
   - Vérifier le chargement des polices (`Orbitron`, `Inter`), du logo, des logos clients et des schémas portfolio ;
   - Tester une soumission réelle du formulaire de devis (pré-vérification `OPTIONS` 2xx + `POST` 2xx) et vérifier les liens sociaux configurés ;
   - Tester une URL inexistante (ex. `/page-inexistante-test`) et vérifier qu'elle renvoie bien un statut HTTP `404` avec la page `404.html`.

### 5.3 Procédure de retour arrière (rollback) rapide
En cas de régression ou d'incident après bascule :

1. **Basculer vers la version saine précédente** :
   - *Si l'hébergeur conserve l'historique des déploiements* : réactiver immédiatement le déploiement sain précédent depuis la console ou la CLI officielle de l'hébergeur retenu.
   - *Sinon (restauration depuis tag Git ou artefact de release)* :
     - Si un artefact de release validé (construit avec les variables `VITE_*` de production et `--strict-env`) de la version `N-1` est conservé (dans les 14 jours si artefact CI de release, ou archivage interne), redéployer son contenu directement ;
     - À défaut, revenir sur le tag Git sain précédent (`git checkout <tag-sain>`), réexporter les variables `VITE_*` de production, exécuter la séquence Section 2 (`npm ci`, vérifications, `npm run build`, `npm run verify:release -- --strict-env`) et republier `dist/`.
2. **Purger impérativement le cache CDN / reverse-proxy** :
   - Déclencher une invalidation/purge complète du cache (ou au minimum de `/`, `/index.html`, `/404.html`, `/site.webmanifest`, `/robots.txt`, `/sitemap.xml`) via l'interface ou la CLI officielle de votre hébergeur.
   - Grâce à `Cache-Control: no-cache, must-revalidate` sur `index.html`, les navigateurs basculeront immédiatement sur les anciens bundles `/assets/*` de la version restaurée.
3. **Vérifier le rétablissement du service** :
   - Contrôler le chargement de la page d'accueil en navigation privée (HTTPS, absence d'erreur console/404 sur les assets) et revalider l'envoi du formulaire de contact (`OPTIONS` + `POST` 2xx).
