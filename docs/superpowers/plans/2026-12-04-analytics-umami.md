# Plan — Statistiques Umami Cloud pour Happy-Thérapie-Holistique

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Installer Umami Cloud (plan Hobby, gratuit) sur le site : chaque onglet de la SPA compté comme une page (`/tarifs`, `/contact`…), les pages statiques comptées au chargement, et un événement `contact-telephone` au clic sur un numéro.

**Architecture:** Balise du tracker Umami Cloud sur les 4 pages publiques (jamais sur `admin/`). Sur les pages SPA (`index.html`, `membres/index.html`), les pages vues automatiques sont désactivées (`data-auto-pageview="false"`) et `script.js` émet une page vue par activation d'onglet (initiale, clic, hashchange). Sur les 2 pages statiques, la page vue automatique d'Umami est conservée. Tous les appels sont défensifs : tracker absent ou bloqué ⇒ site inchangé.

**Tech Stack:** HTML statique + JavaScript vanilla ; tracker Umami Cloud v3 (`https://cloud.umami.is/script.js`, MIT).

**Spec:** `docs/superpowers/specs/2026-12-04-analytics-umami-design.md`

## Global Constraints

- Script tracker, copié tel quel dans les 4 pages (la balise SPA inclut `data-auto-pageview="false"` ; les pages statiques l'omettent) :
  ```html
  <script defer src="https://cloud.umami.is/script.js" data-website-id="UMAMI_WEBSITE_ID" data-auto-pageview="false" data-domains="happy-therapie-holistique.netlify.app"></script>
  ```
- `UMAMI_WEBSITE_ID` : remplacer par le Website ID fourni par le client. Si absent au moment du code, garder le placeholder et NE PAS pousser (le déploiement Netlify se déclenche au `git push` vers `origin`).
- `data-domains="happy-therapie-holistique.netlify.app"` obligatoire sur les 4 pages : évite tout envoi en local / `file://`.
- Aucun appel `umami.*` sans garde : `if (typeof window.umami === 'undefined' || typeof window.umami.track !== 'function') return;`
- Ne jamais modifier `admin/` ; aucun tracker dans `admin/`.
- URL virtuelle des onglets : `'/' + slug` où `slug` vient de `TAB_META` dans `script.js` (ex. `/tarifs`, `/pour-qui`, `/mes-therapies`, `/bio-therapeute`, `/actualites`, `/contact`). Ne pas renommer les slugs.
- Nom d'événement exact : `contact-telephone`, avec données `{ page: '/' + slug }`.
- Commentaires en français, style du fichier respecté.

## Review Focus

- Tracker bloqué (adblocker, hors-ligne) : naviguer par onglets, cliquer `tel:`, charger les pages statiques ne doit produire **aucune erreur console** et un site identique. *(Testé en Task 2, étapes 3–5.)*
- Lien partagé `#tarifs` : le premier chargement compte **une seule** page vue `/tarifs` (ni `/`, ni double comptage auto+manuel). *(Task 2, étape 4 ; Task 3, étape 4.)*
- Retour arrière navigateur (hashchange) : une page vue par activation, pas de doublon. *(Task 2, étape 5.)*
- Pages statiques : exactement une page vue chacune (`/conditions-generales`, `/copyright`). *(Task 3, étape 4.)*
- `admin/` : aucun tracker chargé. *(Task 1, étape 6 ; Task 3, étape 2.)*

---

### Task 1: Balises du tracker, mentions légales, numéro corrigé (HTML)

**Files:**
- Modify: `index.html` (insérer la balise avant `<script src="script.js"></script>`, ligne ~285)
- Modify: `membres/index.html` (même insertion avant `<script src="../script.js"></script>` ligne ~66 ; corriger le `tel:` ligne ~60)
- Modify: `conditions-generales.html` (insérer la balise avant `</body>`)
- Modify: `copyright.html` (insérer la balise avant `</body>` ; ajouter un paragraphe RGPD)

**Interfaces:**
- Consumes: rien (tâche HTML autonome).
- Produces: le tracker `window.umami` présent sur `index.html` et `membres/index.html` avec pages vues automatiques désactivées — Task 2 s'y branche ; pages vues automatiques actives sur les 2 pages statiques.

- [ ] **Step 1: Collecter le Website ID**

Demander au client le Website ID Umami (compte créé sur cloud.umami.is, région UE, site `happy-therapie-holistique.netlify.app` ajouté). S'il n'est pas encore disponible, continuer avec le placeholder `UMAMI_WEBSITE_ID` et mémoriser que la Task 3 est bloquée avant push.

- [ ] **Step 2: Insérer la balise SPA dans `index.html`**

Juste avant la ligne `<script src="script.js"></script>`, avec la contrainte « balise SPA » (avec `data-auto-pageview="false"`) et le Website ID de l'étape 1.

- [ ] **Step 3: Insérer la balise SPA dans `membres/index.html` et corriger le numéro**

Même balise avant `<script src="../script.js"></script>`, puis remplacer `tel:+3368545252162` par `tel:+33685452162` (le numéro affiché, un chiffre en trop dans le lien actuel).

- [ ] **Step 4: Insérer la balise statique dans `conditions-generales.html` et `copyright.html`**

Même balise **sans** l'attribut `data-auto-pageview` (la page vue automatique d'Umami enregistrera `/conditions-generales` et `/copyright`), avant `</body>`, après les scripts existants s'il y en a.

- [ ] **Step 5: Ajouter le paragraphe mesure d'audience dans `copyright.html`**

Dans la section « 4. Données personnelles », après le paragraphe existant (ligne ~67), ajouter :

```html
      <p>Ce site mesure son audience de manière anonyme et sans dépôt de cookie, à l'aide de la solution Umami (données agrégées, hébergées dans l'Union européenne). Aucune donnée permettant d'identifier une personne n'est collectée à cette occasion.</p>
```

et passer « Dernière mise à jour : novembre 2026 » à « décembre 2026 ».

- [ ] **Step 6: Vérification locale**

Lancer `npx --yes serve .` (ou `python -m http.server`), ouvrir les 4 pages dans le navigateur : aucune erreur console, aucune requête envoyée vers `cloud.umami.is/api` en local (garantie par `data-domains`). Vérifier par grep que `admin/` ne référence pas umami :

Run: `grep -ri umami admin/` (attendu : aucun résultat) et `grep -c "data-website-id" index.html membres/index.html conditions-generales.html copyright.html` (attendu : 1 pour chacun).

- [ ] **Step 7: Commit**

```bash
git add index.html membres/index.html conditions-generales.html copyright.html
git commit -m "feat: intégration du tracker Umami + correctif téléphone espace membre"
```

---

### Task 2: Suivi dans `script.js` — pages vues par onglet et événement téléphone

**Files:**
- Modify: `script.js`

**Interfaces:**
- Consumes: `window.umami.track()` (tracker de la Task 1, présent sur les 2 pages SPA).
- Produces: rien d'exporté — fonctions internes à la closure `DOMContentLoaded` de `script.js`.

- [ ] **Step 1: Ajouter la fonction `trackPageview(tab)` dans `script.js`**

Dans la closure `DOMContentLoaded`, juste après la définition de `applyMeta` (avant `activateTab`), ajouter :

```js
  // Mesure d'audience Umami : page vue virtuelle par onglet.
  // Défensif : si le tracker est absent ou bloqué, on ne fait rien.
  function trackPageview(tab) {
    const meta = TAB_META[tab] || TAB_META.accueil;
    if (typeof window.umami === 'undefined' || typeof window.umami.track !== 'function') return;
    window.umami.track(function (props) {
      return { ...props, url: '/' + meta.slug, title: meta.title };
    });
  }
```

- [ ] **Step 2: Appeler `trackPageview` dans `activateTab`**

Dans `activateTab`, juste après `applyMeta(targetTab);` (ligne ~96), ajouter `trackPageview(targetTab);` — couvre l'activation initiale, les clics souris et le retour navigateur (`hashchange`) avec exactement un appel par activation.

- [ ] **Step 3: Ajouter l'écouteur des liens téléphone**

Après le bloc `tabBtns.forEach(...)` (avant l'écouteur `hashchange`, ligne ~158), ajouter :

```js
  // Suivi des clics sur les liens de contact téléphonique.
  document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.umami === 'undefined' || typeof window.umami.track !== 'function') return;
      const slug = (TAB_META[currentTab] || TAB_META.accueil).slug;
      window.umami.track('contact-telephone', { page: '/' + slug });
    });
  });
```

- [ ] **Step 4: Vérification syntaxique et défensive**

Run: `node --check script.js`
Expected: aucune sortie (syntaxe valide).

Lancer le serveur local de la Task 1, ouvrir `index.html` et `membres/index.html`, cliquer chaque onglet : aucune erreur console (en local, `window.umami` est absent grâce à `data-domains` — la garde doit faire son travail) ; vérifier que le lien `tel:` de `membres/index.html` vaut bien `tel:+33685452162`.

- [ ] **Step 5: Vérifier le parcours « lien partagé »**

Servir le site localement, ouvrir `http://localhost:3000/index.html#tarifs` (port selon le serveur) : l'onglet Tarifs s'ouvre directement, aucune erreur, et (réseau) aucune requête n'est envoyée en local. La vérification du comptage exact une fois l'ID en place se fait en Task 3.

- [ ] **Step 6: Commit**

```bash
git add script.js
git commit -m "feat: pages vues Umami par onglet et suivi des clics téléphone"
```

---

### Task 3: Website ID réel, push et vérification sur le dashboard

**Files:**
- Modify: `index.html`, `membres/index.html`, `conditions-generales.html`, `copyright.html` (remplacement du placeholder uniquement)

**Interfaces:**
- Consumes: tout le travail des Tasks 1–2 ; Website ID du client.

- [ ] **Step 1: Remplacer le placeholder par le vrai Website ID**

Remplacer chaque occurrence de `UMAMI_WEBSITE_ID` par l'ID réel dans les 4 fichiers.

- [ ] **Step 2: Vérification structurelle**

Run: `grep -rn "UMAMI_WEBSITE_ID" . --include="*.html"` (attendu : aucun résultat) et `grep -c "data-website-id" index.html membres/index.html conditions-generales.html copyright.html` (attendu : 1 chacun) et `grep -ri umami admin/` (attendu : aucun résultat).

- [ ] **Step 3: Commit et push (déclenche le déploiement Netlify)**

```bash
git add index.html membres/index.html conditions-generales.html copyright.html
git commit -m "chore: activer le tracking Umami avec le Website ID"
git push origin main
```

Attendre ~2 min la fin du déploiement Netlify.

- [ ] **Step 4: Vérification sur le site en production**

Ouvrir `https://happy-therapie-holistique.netlify.app/` avec DevTools (onglet Réseau) :
- au chargement : une requête vers `cloud.umami.is/api/send` avec `url: "/"` ;
- cliquer Tarifs, puis Contact : une requête par onglet avec `url: "/tarifs"` puis `"/contact"` (une seule chacune) ;
- ouvrir `/conditions-generales.html` : une requête avec `url: "/conditions-generales"`.
- Événement téléphone : sur l'onglet Contact, exécuter en console `document.querySelector('a[href^="tel:"]').click()` (annuler la boîte de dialogue de l'OS si elle s'ouvre) : une requête avec `"name": "contact-telephone"` et `data.page` = `/contact`. Si la boîte OS gêne, la variante équivalente est d'appeler `window.umami.track('contact-telephone', { page: '/contact' })` en console (valide la chaîne dashboard ; le câblage du clic est revu dans le code).

- [ ] **Step 5: Vérification dashboard**

Sur cloud.umami.is, ouvrir le site : « View statistics » en temps réel doit montrer les pages `/`, `/tarifs`, `/contact`, `/conditions-generales` et l'événement `contact-telephone`. Confirmer au client que tout est en place.
