---
title: Architecture technique — M2A Automation
version: 1.0.0
phase: P0 — Conception
tags:
  - m2a
  - jalon
  - architecture
---

# Architecture technique — M2A Automation

## 1. Stack technique
- **Front-end** : React 18, TypeScript (mode strict), Vite 5, Tailwind CSS 3, Framer Motion, Lucide React.
- **Qualité & Tests** : ESLint 9 (flat config), TypeScript (`tsc --noEmit`), Vitest 2, Testing Library (`@testing-library/react`, `jest-dom`, `user-event`), jsdom.
- **CI / CD & Hébergement** : GitHub Actions (`.github/workflows/ci.yml`), Vercel (Production sur `main`, Node.js `26.x`), script de contrôle pré-livraison `scripts/verify-release.mjs`.
- **Services externes** : Web3Forms (relais de soumission du formulaire vers `contact@m2a-automation.com` via IONOS), lien d'alias WhatsApp configurable.

## 2. Organisation du dépôt
```text
m2a-automation/
├── .github/workflows/ci.yml      # Pipeline CI (typecheck, lint, test, build, verify:release)
├── docs/                         # Documentation (coffre Obsidian)
│   ├── Accueil.md
│   ├── checklist-recette.md
│   ├── mise-en-service.md
│   └── jalon/                    # Livrables JALON (P0)
├── public/                       # Assets statiques normalisés (logos, favicon, robots.txt, sitemap.xml, site.webmanifest, 404.html)
├── scripts/verify-release.mjs    # Vérification statique du bundle dist/
└── src/
    ├── config/contact.ts         # Lecture sécurisée des variables VITE_*
    ├── data/                     # Données métier typées (clients, differentiation, portfolio, services)
    ├── services/contactService.ts# Envoi JSON vers Formspree / Web3Forms
    ├── seo/seoAssets.test.ts     # Validation automatisée SEO & CI
    └── components/               # Composants UI + tests unitaires (*.test.tsx)
```

## 3. Choix structurants
- **Séparation données / présentation** : tout le contenu métier est centralisé dans `src/data/` avec des interfaces TypeScript strictes.
- **Configuration sans secrets dans le code** : `src/config/contact.ts` lit `VITE_CONTACT_FORM_ENDPOINT`, `VITE_WHATSAPP_URL`, `VITE_LINKEDIN_URL` et `VITE_FACEBOOK_URL` ; tout canal non configuré est masqué proprement dans l'UI.
- **Compatibilité multi-endpoints** : `src/services/contactService.ts` supporte nativement les endpoints directs (Formspree / webhook) ainsi que Web3Forms (`?access_key=...` extrait et envoyé dans le payload JSON).
- **Résilience des images** : composant `SafeImage` avec gestion de repli et chargement différé, complété par une normalisation stricte des noms de fichiers dans `public/` (minuscules, sans accents ni espaces).
