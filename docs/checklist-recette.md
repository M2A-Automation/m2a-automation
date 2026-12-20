# Checklist de recette pré/post-bascule

Cette fiche regroupe l'ensemble des vérifications à valider **avant la bascule en production** puis **après mise en ligne dans un navigateur**.  
Pour les modèles d'en-têtes HTTP, les règles `Cache-Control`, le contrat CORS détaillé et la procédure de retour arrière, consulter [`docs/mise-en-service.md`](mise-en-service.md).

---

## Avant bascule

### 1. Décisions préalables, domaine et conformité légale
- [ ] Valider la plateforme d'hébergement statique cible : HTTPS géré, prise en charge d'en-têtes HTTP personnalisés par chemin (`Content-Security-Policy`, `Cache-Control`, etc.), page `404.html` servie avec un véritable statut HTTP `404` et purge de cache CDN rapide.
- [ ] Valider le domaine final de production (actuellement configuré sur `https://m2a-automation.com/`). En cas de domaine différent, mettre à jour de façon cohérente `index.html` (`link[rel="canonical"]`, `meta[property="og:url"]`, `meta[property="og:image"]`, `meta[name="twitter:image"]`), `public/robots.txt` (`Sitemap:`) et `public/sitemap.xml` (`<loc>`).
- [ ] Confirmer le mode de déploiement à la racine `/` (`vite.config.ts` sans option `base`) ou, en cas de déploiement en sous-dossier, adapter `base` dans `vite.config.ts` et les chemins absolus décrits dans `docs/mise-en-service.md` (Section 1.3).
- [ ] Vérifier et faire valider les **mentions légales** (éditeur, immatriculation, directeur de publication, coordonnées de l'hébergeur) et la **politique de confidentialité / information RGPD** du formulaire de contact : actuellement, `src/components/Footer.tsx` n'affiche que la ligne de copyright et `src/components/Contact.tsx` uniquement une mention synthétique ; prévoir l'ajout ou l'affichage des mentions requises avant l'ouverture publique.

### 2. Variables d'environnement `VITE_*`, build et vérifications pré-livraison
- [ ] Préparer les vraies URL HTTPS de production sans aucune valeur factice (`example.com`, `exemple`, `localhost`, `127.0.0.1`) : `VITE_CONTACT_FORM_ENDPOINT` (obligatoire en production), ainsi que `VITE_WHATSAPP_URL`, `VITE_LINKEDIN_URL` et `VITE_FACEBOOK_URL` si ces canaux doivent être affichés.
- [ ] Vérifier qu'aucun secret, mot de passe ou jeton privé n'est placé dans une variable `VITE_*` (elles sont injectées en clair dans le bundle JavaScript) et qu'aucun fichier `.env` contenant des valeurs réelles n'est suivi par Git.
- [ ] Vérifier que la version de Node.js active correspond à **Node.js 20** (`.nvmrc` et champ `"engines"` de `package.json`) et installer les dépendances verrouillées via `npm ci`.
- [ ] **Exporter explicitement `VITE_CONTACT_FORM_ENDPOINT` (et les variables `VITE_*` optionnelles retenues) dans le shell avant le build et le contrôle strict** : `scripts/verify-release.mjs` lit directement `process.env.VITE_CONTACT_FORM_ENDPOINT` et ne charge pas automatiquement les fichiers `.env` ou `.env.local` (ex. `export VITE_CONTACT_FORM_ENDPOINT="https://..."` sous bash/zsh ou `$env:VITE_CONTACT_FORM_ENDPOINT = "https://..."` sous PowerShell).
- [ ] Exécuter avec les vraies variables `VITE_*` exportées dans le shell la chaîne de contrôle et de compilation : `npm run typecheck`, `npm run lint`, `npm test` puis `npm run build`.
- [ ] Exécuter `npm run verify:release -- --strict-env` (avec `VITE_CONTACT_FORM_ENDPOINT` exportée dans le même shell) et confirmer l'absence d'erreur : présence de `index.html`, `robots.txt`, `sitemap.xml`, `404.html` et `site.webmanifest` dans `dist/`, validité du manifeste, résolution casse-sensible des assets locaux, unicité de l'origine HTTPS et validation stricte de `VITE_CONTACT_FORM_ENDPOINT`.
- [ ] Exécuter `npm audit --omit=dev --audit-level=high` et vérifier l'absence de vulnérabilité haute ou critique dans les dépendances de production.
- [ ] Vérifier que l'artefact CI générique `m2a-automation-dist` (construit sans `--strict-env` ni variables `VITE_*` de production) n'est **pas** utilisé tel quel pour la mise en ligne, et archiver le `dist/` de release avec le commit/tag Git associé pour permettre un rollback rapide.

### 3. Contrat CORS de l'endpoint et configuration HTTP de l'hébergeur
- [ ] Tester l'endpoint `VITE_CONTACT_FORM_ENDPOINT` vis-à-vis du contrat de `src/services/contactService.ts` (`fetch` avec `method: 'POST'`, en-têtes `Content-Type: application/json` et `Accept: application/json`, corps `{ "nom", "societe", "email", "message" }`) :
  - Requête de pré-vérification **`OPTIONS` (preflight)** retournant `2xx` (`200` ou `204`) avec `Access-Control-Allow-Origin` égal à l'origine exacte de production, `Access-Control-Allow-Methods: POST, OPTIONS`, `Access-Control-Allow-Headers: Content-Type, Accept` et `Vary: Origin`.
  - Requête **`POST`** retournant `2xx` avec `Access-Control-Allow-Origin` égal à l'origine exacte de production et `Vary: Origin` (sans utiliser `*` de façon trop permissive si l'endpoint est dédié au site).
- [ ] Configurer les en-têtes HTTP de sécurité sur l'hébergeur / reverse-proxy : `Content-Security-Policy` (incluant `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`, `font-src 'self' https://fonts.gstatic.com`, `img-src 'self'`, `connect-src 'self' <origine-exacte-de-VITE_CONTACT_FORM_ENDPOINT>`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` et `X-Frame-Options: DENY`.
- [ ] Configurer les règles `Cache-Control` différenciées : `public, max-age=31536000, immutable` uniquement sur `/assets/*`, `no-cache, must-revalidate` sur `/index.html` (et `/`), `no-store` sur `/404.html`, et cache court (`public, max-age=3600, must-revalidate`) sur les ressources statiques non hashées (`robots.txt`, `sitemap.xml`, `site.webmanifest`, `/logo-m2a.png`, `/images/*`, `/*.png`).

---

## Après mise en ligne

### 1. HTTPS, sécurité HTTP, console et fichiers SEO/statiques
- [ ] Confirmer que le site est servi exclusivement en **HTTPS** (certificat TLS valide, redirection automatique HTTP → HTTPS) et sans aucun avertissement de contenu mixte (*Mixed Content*).
- [ ] Ouvrir les outils de développement du navigateur (onglets Console et Réseau) et vérifier l'absence totale d'erreur JavaScript, de ressource en erreur (`4xx`/`5xx`) et de blocage/avertissement **CSP** (`Content-Security-Policy`).
- [ ] Vérifier le chargement effectif des polices Google Fonts **Orbitron** et **Inter** dans le navigateur (onglet Réseau / polices calculées).
- [ ] Tester une URL inexistante (ex. `/page-inexistante-test`) et vérifier qu'elle affiche la page `404.html` avec un véritable statut HTTP **`404`** (et `<meta name="robots" content="noindex" />`), puis tester le lien « Accueil » vers `/`.
- [ ] Vérifier l'accessibilité en ligne de `robots.txt` (directive `Sitemap:` pointant vers `https://<domaine>/sitemap.xml`), de `sitemap.xml` (balise `<loc>` cohérente) et de `site.webmanifest` (JSON valide et icône `/logo-m2a.png` accessible).

### 2. Affichage responsive, ressources visuelles et contraste
- [ ] Contrôler l'affichage complet sur **mobile**, **tablette** et **desktop** sans débordement horizontal ni chevauchement sur toutes les sections (`Hero`, bannière clients, `Différenciation`, `Services`, `Réalisations`, `Contact`, `Footer`).
- [ ] Vérifier le chargement de toutes les images (`/logo-m2a.png`, logos partenaires dans `ClientsBanner`, schémas techniques du portfolio) sans déclenchement inattendu d'image de repli et sans erreur de casse sous Linux.
- [ ] Vérifier la lisibilité visuelle de tous les logos partenaires dans `ClientsBanner` (notamment les logos sombres utilisant `hasLightBackground: true` sur fond `bg-white`, comme Airbus, sur la bannière `bg-gray-800`).

### 3. Animations, accessibilité et interactions UI
- [ ] Vérifier l'animation du composant **Terminal** dans la section d'accueil (apparition progressive des 5 lignes, barre de progression, affichage du statut « Chargement terminé — Prêt à démarrer. », puis fondu et repli) ainsi que les animations SVG de fond du Hero.
- [ ] Activer **`prefers-reduced-motion: reduce`** (dans les paramètres système ou l'émulation DevTools) et vérifier que les animations CSS/SVG/pulse sont désactivées, que la barre de progression du Terminal s'affiche directement à `100 %`, que la fermeture du Terminal s'effectue sans fondu prolongé et que le défilement vers les ancres est instantané.
- [ ] Tester l'accessibilité clavier du lien d'évitement (« Aller au contenu principal » vers `#main-content`), la navigation par ancres du Header (`Accueil`, `Services`, `Réalisations`, `Contact`) et le menu mobile : ouverture, placement du focus sur le premier lien, fermeture via clic sur l'overlay ou touche **`Échap` (`Esc`)** avec retour du focus sur le bouton menu.
- [ ] Tester le **filtrage du portfolio** par technologie (boutons `Tous` et filtres techniques, état `aria-pressed`, mise à jour dynamique du compteur `aria-live` « X réalisation(s) » et affichage des cartes correspondantes).
- [ ] Tester la **modale de détail du portfolio** (`PortfolioModal`) : ouverture depuis « Voir les détails », piège de focus (`Tab` / `Shift+Tab`), défilement interne du contenu, fermeture via la touche **`Échap` (`Esc`)**, le clic sur l'arrière-plan ou le bouton « Fermer », et restitution du focus sur le bouton déclencheur.
- [ ] Tester le bouton **ScrollToTop** (« Retour en haut de la page ») : apparition après défilement (`> 400 px`) et retour effectif en haut de page.

### 4. Formulaire de contact et liens externes optionnels
- [ ] Tester la validation côté client du formulaire de contact (`Nom`, `Société`, `Email` valide, `Message` obligatoires avec affichage des messages d'erreur associés) puis soumettre une **demande réelle** : confirmer dans l'onglet Réseau l'exécution réussie de la pré-vérification `OPTIONS` (`2xx`) puis du `POST` (`2xx`), l'affichage du bandeau de confirmation, la réinitialisation des champs et la réception effective du message côté destinataire.
- [ ] Vérifier l'affichage des liens optionnels configurés (**WhatsApp** dans la section Contact, **LinkedIn** et **Facebook** dans le pied de page) et leur ouverture correcte dans un nouvel onglet (`rel="noopener noreferrer"`), ou leur masquage propre s'ils ne sont pas définis.
