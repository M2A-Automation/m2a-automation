---
title: Cahier des charges — M2A Automation
version: 1.0.0
phase: P0 — Conception
tags:
  - m2a
  - jalon
  - cahier-des-charges
---

# Cahier des charges — M2A Automation

## 1. Objectifs du projet
Concevoir et industrialiser le site vitrine monopage (SPA) de **M2A Automation**, cabinet d'ingénierie en automatisme industriel, supervision (SCADA/IHM), vision industrielle et réseaux industriels, pour disposer d'une vitrine professionnelle fiable, rapide, accessible et prête pour la mise en production (`www.m2a-automation.com`).

## 2. Périmètre fonctionnel
- **Navigation (`Header`)** : barre de navigation fixe desktop et menu mobile accessible au clavier (`Échap`, gestion du focus) pointant vers les 4 sections (`Accueil`, `Services`, `Réalisations`, `Contact`).
- **Section Accueil (`Hero` + `Terminal`)** : présentation de M2A Automation, terminal animé simulant un chargement d'IHM de supervision avec barre de progression synchronisée, cadence de lecture confortable et fermeture fluide en deux temps pour laisser remonter les boutons d'action.
- **Bandeau partenaires (`ClientsBanner`)** : défilement continu des logos clients (respectant `prefers-reduced-motion`).
- **Différenciation & Services (`Differentiation`, `Services`)** : présentation des 4 pôles d'expertise (Études & Programmation automates, Supervision IHM/SCADA & Vision, Mise en service & Dépannage, Réseaux & Communication).
- **Portfolio (`Portfolio` + `PortfolioModal`)** : réalisations filtrables par technologie avec compteur de résultats (`aria-live="polite"`) et modale de détail accessible.
- **Contact (`Contact`)** : formulaire de demande de devis avec validation, retour d'état accessible et envoi réel via endpoint configurable (`VITE_CONTACT_FORM_ENDPOINT`, compatible Formspree / Web3Forms), accompagné d'un accès WhatsApp optionnel (`VITE_WHATSAPP_URL`).
- **Confort UX & Pied de page (`ScrollToTop`, `Footer`)** : bouton discret de retour en haut après défilement, liens sociaux optionnels (`VITE_LINKEDIN_URL`, `VITE_FACEBOOK_URL`) et copyright dynamique.

## 3. Contraintes non fonctionnelles et sécurité
- **Confidentialité** : aucun numéro de téléphone, aucune adresse email en clair et aucune adresse postale/pays exposés dans le code source ou l'interface publique.
- **Configuration** : variables d'environnement `VITE_*` documentées dans `.env.example` et injectées côté hébergeur (Vercel).
- **Accessibilité & Responsive** : hiérarchie sémantique (`<h1>` unique, landmark `<main>`), contrastes conformes, navigation clavier complète et support de `prefers-reduced-motion`.
- **SEO & Performance** : métadonnées Open Graph / Twitter Card, URL canonique, `robots.txt`, `sitemap.xml`, `site.webmanifest` et page `404.html`.
- **Qualité** : typage TypeScript strict, ESLint sans erreur, suite de tests automatisés Vitest et pipeline CI GitHub Actions.

## 4. Critères d'acceptation globaux
- `npm run typecheck`, `npm run lint`, `npm test` (80 tests) et `npm run build` passent sans erreur.
- `npm run verify:release` valide l'intégrité du bundle `dist/` (fichiers requis, manifeste, casse des assets).
- Déploiement fonctionnel sur `www.m2a-automation.com` avec WhatsApp et formulaire email opérationnels sur `contact@m2a-automation.com`.
