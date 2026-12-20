# M2A Automation

Site vitrine de **M2A Automation**, spécialisé en automatisation industrielle (études et programmation d'automates Siemens, Schneider et Rockwell, supervision IHM/SCADA, vision industrielle, mise en service, dépannage et réseaux industriels).

Application monopage construite avec **React 18**, **TypeScript**, **Vite 5** et **Tailwind CSS**.

---

## Prérequis et installation

### Prérequis

- **Node.js 20** (version définie dans [`.nvmrc`](.nvmrc), `"engines"` de [`package.json`](package.json) et alignée sur la CI [`.github/workflows/ci.yml`](.github/workflows/ci.yml))
- **npm** (inclus avec Node.js)

### Installation des dépendances

En environnement reproductible / CI (recommandé avec `package-lock.json`) :

```bash
npm ci
```

En développement local classique :

```bash
npm install
```

---

## Organisation du projet

```text
.
├── .env.example                 # Modèle des variables d'environnement VITE_* (suivi par Git)
├── .github/workflows/ci.yml     # Pipeline CI (typecheck, lint, test, build, verify:release)
├── .gitignore                   # Règles d'exclusion Git (ignore .env, .env.* sauf .env.example, *.local)
├── .nvmrc                       # Version Node.js cible pour l'équipe (20)
├── CHANGELOG.md                 # Journal des versions et évolutions notables
├── README.md                    # Documentation générale du projet
├── docs/
│   ├── checklist-recette.md     # Fiche de recette pré-bascule et post-mise en ligne
│   └── mise-en-service.md       # Guide de mise en service, sécurité HTTP, CORS et rollback
├── index.html                   # Point d'entrée HTML, métadonnées SEO/OG/Twitter, Google Fonts
├── package.json                 # Dépendances, contrainte engines et scripts npm
├── package-lock.json            # Verrouillage exact des versions npm
├── vite.config.ts               # Configuration Vite et alias @ -> src/
├── scripts/
│   └── verify-release.mjs       # Contrôle pré-livraison du bundle dist/ (fichiers, casse, HTTPS, --strict-env)
├── public/                      # Ressources statiques copiées à la racine de dist/
│   ├── 404.html                 # Page 404 personnalisée (noindex)
│   ├── logo-m2a.png             # Logo principal et icône PWA
│   ├── robots.txt               # Directives d'indexation et lien vers sitemap.xml
│   ├── site.webmanifest         # Manifeste Web PWA
│   ├── sitemap.xml              # Plan du site XML
│   └── images/                  # Visuels techniques et logos de repli (clients/, portfolio/)
├── src/                         # Code source de l'application
│   ├── App.tsx                  # Assemblage des sections, MotionConfig et lien d'évitement
│   ├── main.tsx                 # Point d'entrée React
│   ├── index.css                # Styles globaux, polices et animations (prefers-reduced-motion)
│   ├── vite-env.d.ts            # Typage TypeScript des variables import.meta.env
│   ├── components/              # Composants UI (Header, Hero, Terminal, Portfolio, Contact, Footer, etc.)
│   ├── config/contact.ts        # Lecture et validation des variables VITE_* (parseSafeHttpUrl)
│   ├── data/                    # Données statiques (clients, différenciation, services, portfolio)
│   └── services/contactService.ts # Soumission POST JSON du formulaire de devis
└── dist/                        # Bundle statique généré par `npm run build` (ignoré par Git)
```

---

## Commandes npm disponibles

| Script | Commande | Description |
| --- | --- | --- |
| Développement | `npm run dev` (`vite`) | Lance le serveur de développement Vite avec rechargement à chaud. |
| Typage TypeScript | `npm run typecheck` | Vérifie les types sur `tsconfig.app.json` et `tsconfig.node.json` sans émettre de fichiers. |
| Lint | `npm run lint` (`eslint .`) | Analyse le code TypeScript/React avec ESLint. |
| Tests | `npm test` (`vitest run`) | Exécute la suite de tests unitaires et composants avec Vitest. |
| Build production | `npm run build` (`vite build`) | Compile le bundle optimisé dans le dossier `dist/`. |
| Prévisualisation | `npm run preview` (`vite preview`) | Sert localement le contenu de `dist/` pour vérifier le build compilé. |
| Vérification pré-livraison | `npm run verify:release` | Contrôle `dist/` (fichiers requis, `site.webmanifest`, casse des assets locaux, origines HTTPS). Ajouter `-- --strict-env` après export shell de `VITE_CONTACT_FORM_ENDPOINT`. |

---

## Variables d'environnement (`VITE_*`)

Les paramètres de contact et de réseaux sociaux sont lus via `import.meta.env` dans [`src/config/contact.ts`](src/config/contact.ts) et typés dans [`src/vite-env.d.ts`](src/vite-env.d.ts).

### Configuration locale

1. Copiez [`.env.example`](.env.example) vers `.env.local` (recommandé) ou `.env` à la racine du projet :

```bash
cp .env.example .env.local
```

   Ces fichiers sont exclus du suivi Git par [`.gitignore`](.gitignore), qui ignore `.env`, l'ensemble des fichiers `.env.*` (y compris `.env.production` et `.env.production.local`) ainsi que `*.local` ; seul `.env.example` est suivi dans Git (`!.env.example`).

2. Renseignez vos URL HTTPS valides (sans secret) sur la base de `.env.example` :

```dotenv
# Endpoint HTTPS recevant les demandes de devis en POST JSON (recommandé)
VITE_CONTACT_FORM_ENDPOINT=https://form.example.com/contact

# Liens optionnels (masqués dans l'interface s'ils sont absents ou vides)
VITE_WHATSAPP_URL=https://wa.me/00000000000
VITE_LINKEDIN_URL=https://www.linkedin.com/company/example-company
VITE_FACEBOOK_URL=https://www.facebook.com/example-company
```

> **Note pour `npm run verify:release -- --strict-env`** : [`scripts/verify-release.mjs`](scripts/verify-release.mjs) lit directement `process.env.VITE_CONTACT_FORM_ENDPOINT` et ne charge pas automatiquement les fichiers `.env` ou `.env.local`. Exportez donc les variables `VITE_*` dans votre shell avant de lancer `npm run build` et `npm run verify:release -- --strict-env`.

3. Rôle et comportement de repli des variables :

| Variable | Rôle | Obligatoire | Comportement si absente ou invalide |
| --- | --- | --- | --- |
| `VITE_CONTACT_FORM_ENDPOINT` | URL de réception (`POST` JSON) du formulaire de devis | Recommandée (requise en production) | Le formulaire affiche : `Le service d'envoi du formulaire n'est pas configuré.` (`ENDPOINT_NOT_CONFIGURED`). |
| `VITE_WHATSAPP_URL` | Lien d'ouverture du contact WhatsApp | Optionnelle | Le bloc WhatsApp dans la section Contact est automatiquement masqué. |
| `VITE_LINKEDIN_URL` | Lien vers la page LinkedIn M2A Automation | Optionnelle | L'icône LinkedIn dans le pied de page est masquée. |
| `VITE_FACEBOOK_URL` | Lien vers la page Facebook M2A Automation | Optionnelle | L'icône Facebook dans le pied de page est masquée. |

### Injection au moment du build et sécurité

- **Injection statique à la compilation** : Vite remplace les variables `VITE_*` lors de l'exécution de `npm run build`. Toute modification d'une variable après compilation reste sans effet tant que le projet n'est pas recompilé.
- **Validation des URL** : `parseSafeHttpUrl` n'accepte que les URL valides utilisant le protocole `http:` ou `https:` avec un nom d'hôte non vide (afin de rejeter les schémas dangereux tels que `javascript:`).
- **Aucun secret côté client** : toutes les variables `VITE_*` sont intégrées en clair dans le bundle JavaScript distribué au navigateur. N'y placez jamais de clé secrète, mot de passe ou jeton privé.

---

## Documentation complémentaire

- [Guide de mise en service, sécurité hébergement et retour arrière](docs/mise-en-service.md) (`docs/mise-en-service.md`) : décisions préalables, préparation reproductible, en-têtes HTTP (`CSP`, `Cache-Control`, page 404), contrat CORS et procédure de *rollback*.
- [Checklist de recette pré/post-bascule](docs/checklist-recette.md) (`docs/checklist-recette.md`) : fiche de vérification interactive avant bascule et après mise en ligne en navigateur.
- [Journal des versions](CHANGELOG.md) (`CHANGELOG.md`) : historique des fonctionnalités livrées et versions publiées.

---

## Checklist de mise en production

### 1. HTTPS obligatoire
- Servez le site exclusivement en **HTTPS** et configurez toutes les URL `VITE_*` (notamment `VITE_CONTACT_FORM_ENDPOINT`) en `https://` pour éviter le blocage des requêtes par contenu mixte (*Mixed Content*) et protéger les données saisies dans le formulaire.

### 2. Configuration CORS de l'endpoint de contact
Lors de la soumission du formulaire ([`src/services/contactService.ts`](src/services/contactService.ts)), le navigateur envoie une requête cross-origin :
- Méthode : `POST`
- En-têtes : `Content-Type: application/json`, `Accept: application/json`
- Corps JSON : `{ "nom": "...", "societe": "...", "email": "...", "message": "..." }`

Le serveur recevant `VITE_CONTACT_FORM_ENDPOINT` doit donc répondre correctement aux requêtes de pré-vérification **`OPTIONS` (preflight)** et aux requêtes **`POST`** :
- `Access-Control-Allow-Origin`: l'origine exacte du site en production (ex. `https://m2a-automation.com`), sans autoriser `*` de façon trop permissive si des contrôles d'origine sont attendus.
- `Access-Control-Allow-Methods`: `POST, OPTIONS`
- `Access-Control-Allow-Headers`: `Content-Type, Accept`
- Réponse HTTP `2xx` (ex. `200` ou `204`) sur `OPTIONS` et `2xx` sur `POST`.

### 3. Alignement SEO, balises sociales et plan du site
Les métadonnées et fichiers d'indexation pointent actuellement vers `https://m2a-automation.com/`. Si vous déployez sur un autre domaine ou sous-domaine, mettez à jour de façon cohérente :
- [`index.html`](index.html) : `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`
- [`public/robots.txt`](public/robots.txt) : directive `Sitemap:`
- [`public/sitemap.xml`](public/sitemap.xml) : balise `<loc>`

### 4. Sensibilité à la casse des ressources statiques (Windows vs Linux)
Sous Windows, les systèmes de fichiers sont généralement insensibles à la casse, contrairement aux serveurs Linux de production. Veillez à conserver la **casse exacte** entre les fichiers dans `public/` et les chemins référencés dans `index.html`, `src/components/*` et `src/data/*` (ex. `/logo-m2a.png`, `/images/portfolio/machines-speciales.svg`). Le script [`scripts/verify-release.mjs`](scripts/verify-release.mjs) contrôle cette résolution casse-sensible dans `dist/`.

### 5. Polices externes Google Fonts et Content-Security-Policy (CSP)
`index.html` charge les polices `Orbitron` et `Inter` depuis Google Fonts (`https://fonts.googleapis.com` et `https://fonts.gstatic.com`). Si votre serveur web ou proxy applique une politique **CSP**, autorisez :
- `style-src`: `'self'` et `https://fonts.googleapis.com` (ainsi que `'unsafe-inline'` ou les règles adaptées aux styles en ligne décrits dans [`docs/mise-en-service.md`](docs/mise-en-service.md))
- `font-src`: `'self'` et `https://fonts.gstatic.com`
- `img-src`: `'self'` (et `data:` si requis)
- `connect-src`: `'self'` et l'origine HTTPS de `VITE_CONTACT_FORM_ENDPOINT`

### 6. Lisibilité des logos partenaires
Dans [`src/data/clients.ts`](src/data/clients.ts), la propriété `hasLightBackground` ajoute un fond blanc (`bg-white`) uniquement aux logos marqués à `true` (actuellement Airbus). Lors de l'ajout ou de la mise à jour d'un logo partenaire sombre sur la bannière `bg-gray-800`, vérifiez son contraste visuel après compilation.
