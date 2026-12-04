# Design — Statistiques du site avec Umami Cloud

Date : 2026-12-04
Statut : en attente d'approbation

## Intent / Pourquoi

Donner au site des statistiques de fréquentation fiables et respectueuses de la vie privée :
quelles sections intéressent les visiteurs, s'ils atteignent les informations de contact
(clics sur le numéro de téléphone), d'où ils viennent.

## Objectifs

- Voir pages vues, visiteurs, sources de trafic pour l'ensemble du domaine.
- Compter chaque onglet du site une page (`/tarifs`, `/contact`, …) — le site est une page
  unique avec navigation par onglets en hash ; sans cela, tout s'afficherait comme `/`.
- Mesurer les clics sur le numéro de téléphone (`tel:`), seule action de contact du site.
- Zéro cookie : pas de bandeau de consentement, approche RGPD simple (données non
  personnelles, hébergement UE).
- Coût nul : plan Umami Cloud Hobby (100 000 événements/mois, 1 site, rétention 6 mois
  avec export possible).

## Non-objectifs

- Pas de publicité, pas de revente de données, pas de traceurs tiers.
- Pas de heatmaps, session replay ou profilage.
- Pas de bandeau de consentement.

## Anti-objectifs (ce qui serait un échec)

- Des chiffres gonflés par les robots.
- Une installation qui ralentit le site ou casse la navigation par onglets.
- Une page légale devenue inexacte après l'installation.

## Contraintes

- Site statique sur Netlify, sans étape de build : modifications directes des fichiers.
- `index.html` et `membres/index.html` partagent `script.js` (navigation par onglets en
  hash) ; `conditions-generales.html` et `copyright.html` sont des pages statiques
  simples qui ne chargent pas `script.js`.
- L'admin Decap CMS (`admin/`) ne doit pas être instrumenté.

## Approches envisagées

1. **Umami Cloud, plan Hobby (choisi)** — gratuit, région UE, sans cookie, événements
   personnalisés, aucune maintenance. Limite : rétention 6 mois (données exportables).
2. Umami auto-hébergé — contrôle total et rétention illimitée, mais serveur + base de
   données à maintenir (≈ 5 $/mois), sauvegardes et mises à jour à gérer.
3. Netlify Analytics — zéro code, mais ≈ 10 $/mois, robots comptés dans les chiffres,
   aucun événement possible (ni onglets, ni clics téléphone).

## Décisions

- **Outil** : Umami Cloud, plan Hobby, région UE. (décidé avec le client)
- **Pages vues manuelles** : script chargé avec `data-auto-pageview="false"` (le tracker
  reste initialisé ; seules les pages vues automatiques sont coupées), chaque vue émise
  par le code exactement une fois :
  - SPA (`index.html`, `membres/`) : dans `script.js`, à chaque activation d'onglet
    (y compris initiale), émettre une page vue avec l'URL virtuelle `/<slug>` ;
  - pages statiques (`conditions-generales.html`, `copyright.html`) : une page vue au
    chargement, via un petit script inline.
- **Événement** `contact-telephone` émis au clic sur les liens `.contact-phone`/`tel:`
  (propriété : page ou section d'origine).
- **Périmètre du tracker** : `index.html`, `membres/index.html`,
  `conditions-generales.html`, `copyright.html`. Jamais dans `admin/`.
- **Mentions légales** : ajout d'un paragraphe « mesure d'audience anonyme sans cookie »
  dans `copyright.html` pour rester exact.
- **Correction annexe (soumise au client)** : numéro erroné dans
  `membres/index.html` (`tel:+3368545252162`, un chiffre en trop vs numéro affiché).

## À éclaircir par le client

- L'ID du site Umami : créer le compte sur cloud.umami.is (région UE), ajouter le site
  `happy-therapie-holistique.netlify.app`, copier le Website ID et le transmettre.

## Reste au builder

- Le pattern exact d'appel (`umami.track`) selon la doc Umami actuelle, avec code
  défensif : si le tracker est absent ou bloqué, le site fonctionne normalement.
- Vérification sur le dashboard Umami après déploiement (page vue par onglet,
  événement téléphone, pages statiques).
