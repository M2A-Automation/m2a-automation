---
title: Plan de phase — M2A Automation
version: 1.0.0
phase: P0 — Conception
tags:
  - m2a
  - jalon
  - plan-phase
---

# Plan de phase — M2A Automation

## Synthèse du découpage exécuté (v1.0.0)

### Phase 1 — Réalisation (`jalon/phase-1`)
1. **Étape 1 — Stabilisation technique, navigation et socle qualité** : correction des ancres de navigation, nettoyage TypeScript/ESLint/CSS, normalisation des assets `public/`, mise en place de Vitest.
2. **Étape 2 — Finalisation des parcours interactifs et du contenu métier** : extraction de `src/data/`, modale Portfolio, formulaire de contact sans données personnelles exposées, configuration `VITE_*`.
3. **Étape 3 — Accessibilité, SEO technique et intégration continue** : navigation clavier / `aria-*` / `prefers-reduced-motion`, métadonnées SEO + `robots.txt` + `sitemap.xml`, CI GitHub Actions, fermeture automatique du `Terminal`.

### Phase 2 — Vérification et validation (`jalon/phase-2`)
1. **Étape 1 — Amélioration du panneau Terminal (Hero)** : cadence de lecture confortable, synchronisation de la barre de progression et fermeture fluide en deux temps (`fading` puis `collapsing`).
2. **Étape 2 — Qualité du code, cohérence UI et validation par les tests** : correction du menu mobile après défilement, nettoyage `animate.css`, renforcement des tests unitaires.
3. **Étape 3 — Intégrité des assets, build et préparation à la mise en production** : `README.md` complet et validation de la chaîne CI.
4. **Étape 4 — Améliorations UX** : filtre par technologie sur le Portfolio et bouton `ScrollToTop`.
5. **Étape 5 — Micro-amélioration UX** : compteur de réalisations filtrées dans `Portfolio`.

### Phase 3 — Livraison et mise en service (`jalon/phase-3`)
1. **Étape 1 — Configuration et ressources de livraison** : `.env.example`, `site.webmanifest`, `404.html`.
2. **Étape 2 — Contrôles pré-livraison et CI release** : `scripts/verify-release.mjs` et enrichissement CI.
3. **Étape 3 — Documentation d'exploitation, versionnement 1.0.0 et recette finale** : `docs/mise-en-service.md`, `docs/checklist-recette.md`, `CHANGELOG.md`, passage en `1.0.0` et déploiement Vercel (`www.m2a-automation.com`).

## Perspectives — Phase 4 (Évolution et maintenance)
- Enrichir la section **Réalisations** (nouveaux projets, visuels locaux dédiés, détails techniques).
- Activer le lien **LinkedIn** (`VITE_LINKEDIN_URL`) dans Vercel.
