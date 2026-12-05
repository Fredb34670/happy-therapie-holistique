document.addEventListener('DOMContentLoaded', function() {
  const tabBtns = Array.from(document.querySelectorAll('.binder-tab'));
  const tabPanels = document.querySelectorAll('.binder-panel');
  const canonical = document.getElementById('canonical-url');
  const descMeta = document.querySelector('meta[name="description"]');

  const SITE_URL = 'https://happy-therapie-holistique.netlify.app/';

  // Chaque onglet possède une URL propre (slug) et ses propres métadonnées.
  // Le slug sert de lien partageable : https://…/#bio-therapeute
  const TAB_META = {
    accueil: {
      slug: 'accueil',
      title: 'Happy-thérapie-holistique - Pierrette Tréguier, thérapeute à Castelnau-le-Lez',
      description: "Happy-thérapie-holistique avec Pierrette Tréguier : thérapie brève MOSAIC, hypnose ericksonienne et coaching holistique à Castelnau-le-Lez et en visio."
    },
    pourqui: {
      slug: 'pour-qui',
      title: 'Pour qui ? Stress, anxiété, confiance en soi - Happy-Thérapie-Holistique',
      description: "Mon accompagnement s'adresse aux personnes confrontées au stress, à l'anxiété, aux émotions envahissantes, à la faible estime de soi ou aux blessures traumatiques."
    },
    deroulement: {
      slug: 'mes-therapies',
      title: 'Mes thérapies : MOSAIC, hypnose ericksonienne, coaching - Castelnau-le-Lez',
      description: "Déroulement d'une séance et outils thérapeutiques : thérapie MOSAIC, hypnose ericksonienne et coaching de développement personnel holistique."
    },
    approche: {
      slug: 'bio-therapeute',
      title: 'Pierrette Tréguier, thérapeute holistique à Castelnau-le-Lez - Mon parcours',
      description: "Le parcours de Pierrette Tréguier, thérapeute holistique formée depuis 2009 à l'hypnose, la kinésiologie et la thérapie MOSAIC."
    },
    tarifs: {
      slug: 'tarifs',
      title: 'Tarifs des séances de thérapie brève - Happy-Thérapie-Holistique',
      description: "Séance de découverte à 25€, séances à 50€, tarif jeune à 30€. Séances en présentiel à Castelnau-le-Lez ou en visio."
    },
    activites: {
      slug: 'actualites',
      title: 'Actualités et ateliers - Happy-Thérapie-Holistique',
      description: "Ateliers, événements et actualités du cabinet Happy-Thérapie-Holistique à Castelnau-le-Lez."
    },
    contact: {
      slug: 'contact',
      title: 'Contact et prise de rendez-vous - Happy-Thérapie-Holistique',
      description: "Prendre rendez-vous au 06 85 45 21 62. Séances en présentiel à Castelnau-le-Lez (tram Aube Rouge, ligne 2) ou en visio."
    }
  };

  const SLUG_TO_TAB = {};
  Object.keys(TAB_META).forEach(function (tab) {
    SLUG_TO_TAB[TAB_META[tab].slug] = tab;
  });

  let currentTab = 'accueil';

  function applyMeta(tab) {
    const meta = TAB_META[tab] || TAB_META.accueil;
    document.title = meta.title;
    if (descMeta) descMeta.setAttribute('content', meta.description);
    if (canonical) {
      canonical.setAttribute('href', SITE_URL + (meta.slug === 'accueil' ? '' : '#' + meta.slug));
    }

    // Répercute le titre sur l'aperçu de partage si les balises existent.
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    const twDesc = document.querySelector('meta[name="twitter:description"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
    if (twTitle) twTitle.setAttribute('content', meta.title);
    if (twDesc) twDesc.setAttribute('content', meta.description);
  }

  // Mesure d'audience Umami : page vue virtuelle par onglet.
  // Défensif : si le tracker est absent ou bloqué, on ne fait rien.
  function trackPageview(tab) {
    const meta = TAB_META[tab] || TAB_META.accueil;
    if (typeof window.umami === 'undefined' || typeof window.umami.track !== 'function') return;
    window.umami.track(function (props) {
      return { ...props, url: '/' + meta.slug, title: meta.title };
    });
  }

  // Function to activate a tab
  function activateTab(targetTab, options) {
    const opts = options || {};
    const meta = TAB_META[targetTab] || TAB_META.accueil;

    tabBtns.forEach(btn => {
      const isActive = btn.dataset.tab === targetTab;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));

      // Move focus to activated tab for keyboard users
      if (isActive && opts.focus) {
        btn.focus();
      }
    });

    tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === 'panel-' + targetTab);
    });

    currentTab = targetTab;
    applyMeta(targetTab);
    trackPageview(targetTab);

    // Met à jour l'URL sans provoquer de saut de page.
    if (opts.updateUrl !== false) {
      const hash = meta.slug === 'accueil' ? '' : '#' + meta.slug;
      const url = window.location.pathname + window.location.search + hash;
      try {
        history.replaceState(null, '', url);
      } catch (e) {
        // file:// ou navigateur restrictif : on ignore.
      }
    }
  }

  // Au chargement : ouvre l'onglet correspondant à l'URL, sinon l'accueil.
  function tabFromLocation() {
    const slug = window.location.hash.replace(/^#\/?/, '');
    return SLUG_TO_TAB[slug] || 'accueil';
  }

  tabBtns.forEach((btn, index) => {
    btn.addEventListener('click', function() {
      activateTab(this.dataset.tab, { focus: true });
    });

    // Keyboard navigation support (WAI-ARIA tabs pattern)
    btn.addEventListener('keydown', function(e) {
      let newIndex = index;

      switch(e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          newIndex = (index + 1) % tabBtns.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          newIndex = (index - 1 + tabBtns.length) % tabBtns.length;
          break;
        case 'Home':
          e.preventDefault();
          newIndex = 0;
          break;
        case 'End':
          e.preventDefault();
          newIndex = tabBtns.length - 1;
          break;
        case 'Enter':
        case ' ':
          e.preventDefault();
          activateTab(this.dataset.tab, { focus: true });
          return;
        default:
          return;
      }

      activateTab(tabBtns[newIndex].dataset.tab, { focus: true });
    });
  });

  // Suivi des clics sur les liens de contact téléphonique.
  document.querySelectorAll('a[href^="tel:"]').forEach(function (link) {
    link.addEventListener('click', function () {
      if (typeof window.umami === 'undefined' || typeof window.umami.track !== 'function') return;
      const slug = (TAB_META[currentTab] || TAB_META.accueil).slug;
      window.umami.track('contact-telephone', { page: '/' + slug });
    });
  });

  // Navigation précédent / suivant du navigateur.
  window.addEventListener('hashchange', function() {
    activateTab(tabFromLocation(), { updateUrl: false });
  });

  // content.js peut réécrire le <title> et la description depuis meta.json :
  // on réapplique les métadonnées de l'onglet actif après son passage.
  document.addEventListener('content:meta-updated', function() {
    applyMeta(currentTab);
  });

  activateTab(tabFromLocation(), { updateUrl: false });
});
