---
title: M2A Automation — Documentation
version: 1.0.0
status: Prêt pour la production
tags:
  - m2a
  - documentation
  - jalon
---

# M2A Automation — Documentation

> [!success] Statut du projet : v1.0.0 — Prêt pour la mise en production
> Phases 1, 2 et 3 validées et intégrées sur `main` via **JALON**.

## Sommaire

- [[jalon/etat-des-lieux|État des lieux initial (Phase 0)]] — Audit de départ du dépôt et architecture observée.
- [[mise-en-service|Guide de mise en service]] — Configuration des variables d'environnement (`VITE_*`), déploiement et exploitation.
- [[checklist-recette|Checklist de recette]] — Vérifications fonctionnelles, visuelles, accessibilité et SEO avant mise en ligne.

## Fichiers clés à la racine du dépôt

- `README.md` — Présentation générale, installation et commandes.
- `CHANGELOG.md` — Historique de la version `1.0.0`.
- `.env.example` — Modèle des variables d'environnement (`VITE_CONTACT_FORM_ENDPOINT`, `VITE_WHATSAPP_URL`, `VITE_LINKEDIN_URL`, `VITE_FACEBOOK_URL`).

## Commandes rapides

```powershell
npm run dev        # Serveur de développement local
npm run typecheck  # Vérification TypeScript
npm run lint       # Vérification ESLint
npm test           # Suite de tests Vitest
npm run build      # Build de production (dist/)
npm run preview    # Prévisualisation locale du build
```
