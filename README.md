# M2A Automation

Site vitrine de **M2A Automation**, spécialisé en automatisation industrielle (études et programmation d'automates Siemens, Schneider et Rockwell, supervision IHM/SCADA, vision industrielle, mise en service, dépannage et réseaux industriels).

Application monopage construite avec **React 18**, **TypeScript**, **Vite 5** et **Tailwind CSS**.

---

## Prérequis et installation

### Prérequis

- **Node.js 20** (version alignée sur la chaîne d'intégration continue `.github/workflows/ci.yml`)
- **npm** (fourni avec Node.js)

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
├── .github/workflows/ci.yml   # Pipeline CI (typecheck, lint, test, build)
├── index.html                 # Point d'entrée HTML, métadonnées SEO/OG/Twitter, Google Fonts
├── public/                    # Ressources statiques copiées à la racine de dist/
│   ├── images/
│   │   ├── clients/           # Visuel SVG de repli pour les logos partenaires
│   │   └── portfolio/         # Schémas SVG des réalisations et visuel de repli
│   ├── *.png                  # Logo M2A (logo-m2a.png) et 7 logos partenaires
│   ├── robots.txt             # Directives d'indexation et lien vers sitemap.xml
│   └── sitemap.xml            # Plan du site XML
├── src/
│   ├── components/            # Sections de la page (Header, Hero, ClientsBanner, Portfolio, Contact, Footer, etc.)
│   ├── config/contact.ts      # Lecture et validation (parseSafeHttpUrl) des variables VITE_*
│   ├── data/                  # Données structurées (clients.ts, portfolio.ts)
│   ├── services/              # Envoi JSON du formulaire de contact (contactService.ts)
│   ├── App.tsx                # Assemblage principal de l'application
│   ├── index.css              # Styles globaux, animations et préférences reduced-motion
│   ├── main.tsx               # Montage React
│   └── vite-env.d.ts          # Typage TypeScript de import.meta.env
└── dist/                      # Bundle statique généré par `npm run build` (ignoré par Git)
```

---

## Commandes npm disponibles

| Script | Commande | Description |
| --- | --- | --- |
| Développement | `npm run dev` | Lance le serveur de développement Vite avec rechargement à chaud. |
| Typage TypeScript | `npm run typecheck` | Vérifie les types sur `tsconfig.app.json` et `tsconfig.node.json` sans émettre de fichiers. |
| Lint | `npm run lint` | Analyse le code TypeScript/React avec ESLint (`eslint .`). |
| Tests | `npm test` | Exécute la suite de tests unitaires et composants avec Vitest (`vitest run`). |
| Build production | `npm run build` | Compile le bundle optimisé dans le dossier `dist/`. |
| Prévisualisation | `npm run preview` | Sert localement le contenu du dossier `dist/` généré par le build. |

---

## Variables d'environnement (`VITE_*`)

Les paramètres de contact et de réseaux sociaux sont lus via `import.meta.env` dans `src/config/contact.ts` et typés dans `src/vite-env.d.ts`.

### Configuration locale

1. Créez un fichier `.env.local` (recommandé) ou `.env` à la racine du projet. Ces fichiers sont exclus du suivi Git par `.gitignore` (règles `.env` et `*.local` ; pour un environnement spécifique, utilisez donc `.env.production.local` plutôt que `.env.production` qui n'est pas ignoré par `.gitignore`).
2. Renseignez un exemple de configuration avec des URL HTTPS valides (sans secret) :

```dotenv
# Endpoint HTTPS recevant les demandes de devis en POST JSON (recommandé)
VITE_CONTACT_FORM_ENDPOINT=https://form.example.com/contact

# Liens optionnels (masqués dans l'interface s'ils sont absents ou vides)
VITE_WHATSAPP_URL=https://wa.me/00000000000
VITE_LINKEDIN_URL=https://www.linkedin.com/company/example-company
VITE_FACEBOOK_URL=https://www.facebook.com/example-company
```

3. Rôle et comportement de repli des variables :

| Variable | Rôle | Obligatoire | Comportement si absente ou invalide |
| --- | --- | --- | --- |
| `VITE_CONTACT_FORM_ENDPOINT` | URL de réception (`POST` JSON) du formulaire de devis | Recommandée | Le formulaire affiche : `Le service d'envoi du formulaire n'est pas configuré.` (`ENDPOINT_NOT_CONFIGURED`). |
| `VITE_WHATSAPP_URL` | Lien d'ouverture du contact WhatsApp | Optionnelle | Le bloc WhatsApp dans la section Contact est automatiquement masqué. |
| `VITE_LINKEDIN_URL` | Lien vers la page LinkedIn M2A Automation | Optionnelle | L'icône LinkedIn dans le pied de page est masquée. |
| `VITE_FACEBOOK_URL` | Lien vers la page Facebook M2A Automation | Optionnelle | L'icône Facebook dans le pied de page est masquée. |

### Injection au moment du build et sécurité

- **Injection statique à la compilation** : Vite remplace les variables `VITE_*` lors de l'exécution de `npm run build`. Toute modification d'une variable après compilation reste sans effet tant que le projet n'est pas recompilé.
- **Validation des URL** : `parseSafeHttpUrl` n'accepte que les URL valides utilisant le protocole `http:` ou `https:` avec un nom d'hôte non vide (afin de rejeter les schémas dangereux tels que `javascript:`).
- **Aucun secret côté client** : toutes les variables `VITE_*` sont intégrées en clair dans le bundle JavaScript distribué au navigateur. N'y placez jamais de clé secrète, mot de passe ou jeton privé.

---

## Checklist de mise en production

### 1. HTTPS obligatoire
- Servez le site exclusivement en **HTTPS** et configurez toutes les URL `VITE_*` (notamment `VITE_CONTACT_FORM_ENDPOINT`) en `https://` pour éviter le blocage des requêtes par contenu mixte (*Mixed Content*) et protéger les données saisies dans le formulaire.

### 2. Configuration CORS de l'endpoint de contact
Lors de la soumission du formulaire (`src/services/contactService.ts`), le navigateur envoie une requête cross-origin :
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
- `index.html` : `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`
- `public/robots.txt` : directive `Sitemap:`
- `public/sitemap.xml` : balise `<loc>`

### 4. Sensibilité à la casse des ressources statiques (Windows vs Linux)
Sous Windows, les systèmes de fichiers sont généralement insensibles à la casse, contrairement aux serveurs Linux de production. Veillez à conserver la **casse exacte** entre les fichiers dans `public/` et les chemins référencés dans `index.html`, `src/components/*` et `src/data/*` (ex. `/logo-m2a.png`, `/images/portfolio/machines-speciales.svg`).

### 5. Polices externes Google Fonts et Content-Security-Policy (CSP)
`index.html` charge les polices `Orbitron` et `Inter` depuis Google Fonts (`https://fonts.googleapis.com` et `https://fonts.gstatic.com`). Si votre serveur web ou proxy applique une politique **CSP**, autorisez :
- `style-src`: `'self'` et `https://fonts.googleapis.com` (ainsi que les règles nécessaires au CSS généré)
- `font-src`: `'self'` et `https://fonts.gstatic.com`
- `img-src`: `'self'` (et `data:` si requis)
- `connect-src`: `'self'` et l'origine HTTPS de `VITE_CONTACT_FORM_ENDPOINT`

### 6. Lisibilité des logos partenaires
Dans `src/data/clients.ts`, la propriété `hasLightBackground` ajoute un fond blanc (`bg-white`) uniquement aux logos marqués à `true` (actuellement Airbus). Lors de l'ajout ou de la mise à jour d'un logo partenaire sombre sur la bannière `bg-gray-800`, vérifiez son contraste visuel après compilation.
