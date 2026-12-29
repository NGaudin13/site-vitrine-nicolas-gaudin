/* NG DataIA - Mesure d'audience facultative, sans chargement Google avant accord. */
(() => {
  'use strict';
  const ID = 'G-VEF0VDC5LQ';
  const legalURL = new URL('mentions-legales.html#statistiques', document.currentScript.src).href;
  const KEY = 'ngdataia_analytics_consent_v1';
  const AGE = 180 * 24 * 60 * 60;
  const permittedHost = ['ngdataia.com', 'www.ngdataia.com'].includes(location.hostname);
  const domain = permittedHost ? '; Domain=ngdataia.com' : '';
  let choice = null, started = false, opener = null, expires = 0;
  let expirationTimer = null;
  const disableKey = 'ga-disable-' + ID;
  window[disableKey] = true;

  function readChoice() {
    try {
      const match = document.cookie.split('; ').find(x => x.startsWith(KEY + '='));
      if (!match) return null;
      const [state, until] = decodeURIComponent(match.slice(KEY.length + 1)).split(':');
      if (!['yes', 'no'].includes(state) || !(Number(until) > Date.now())) return null;
      expires = Number(until);
      return state;
    } catch { return null; }
  }
  function saveChoice(value) {
    expires = Date.now() + AGE * 1000;
    document.cookie = KEY + '=' + encodeURIComponent(value + ':' + expires) +
      '; Max-Age=' + AGE + '; Path=/; SameSite=Lax' + domain +
      (location.protocol === 'https:' ? '; Secure' : '');
  }
  function clearAnalyticsCookies() {
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=')[0];
      if (!/^_ga(?:_|$)/.test(name)) continue;
      for (const scope of ['', '; Domain=' + location.hostname, domain].filter((v,i,a) => a.indexOf(v) === i)) {
        document.cookie = name + '=; Max-Age=0; Path=/' + scope;
      }
    }
  }
  // V3 : seules les routes connues sont transmises, jamais les paramètres ni fragments.
  function normalizePath(path) {
    path = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    if (['/savoir-faire', '/realisations', '/recherche-formation', '/parcours'].includes(path)) path += '/';
    return path || '/';
  }
  const trackedPages = new Set([
    '/', '/savoir-faire/', '/realisations/', '/realisations/preetl-dqc',
    '/realisations/suivi-dossiers', '/recherche-formation/', '/parcours/', '/mentions-legales', '/404'
  ]);
  function pageURL() {
    const path = normalizePath(location.pathname);
    return location.origin + (trackedPages.has(path) ? path : '/404');
  }
  function referrer() {
    try { return document.referrer ? new URL(document.referrer).origin + '/' : ''; }
    catch { return ''; }
  }
  function event(name) {
    if (!started || choice !== 'yes' || expires <= Date.now() || window[disableKey]) return;
    window.gtag('event', name, { send_to: ID, page_location: pageURL(), page_referrer: referrer() });
  }
  function start() {
    if (started || choice !== 'yes' || !permittedHost || location.protocol !== 'https:') return;
    started = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      send_page_view: false, cookie_domain: 'ngdataia.com', cookie_expires: AGE, cookie_update: false,
      allow_google_signals: false, allow_ad_personalization_signals: false,
      page_location: pageURL(), page_referrer: referrer()
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(script);
    event('page_view');
  }

  const panel = document.createElement('section');
  panel.className = 'ng-privacy-panel';
  panel.id = 'ng-privacy-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'ng-privacy-title');
  panel.innerHTML = `
    <div class="ng-privacy-copy">
      <h2 id="ng-privacy-title">Votre confidentialité</h2>
      <p>Avec votre accord, Google Analytics mesure les visites et les interactions pour améliorer ce site. Vous pouvez refuser sans restriction et modifier votre choix à tout moment. <a href="${legalURL}">En savoir plus</a>.</p>
    </div>
    <div class="ng-privacy-actions">
      <button type="button" data-ng-choice="no">Refuser</button>
      <button type="button" data-ng-choice="yes">Accepter</button>
    </div>`;
  document.body.appendChild(panel);
  function openPanel(trigger) {
    opener = trigger || null;
    panel.hidden = false;
    if (trigger) panel.querySelector('button').focus();
  }
  function hidePanel() {
    panel.hidden = true;
    if (opener) { opener.focus(); opener = null; }
  }
  function stop() {
    window[disableKey] = true;
    clearAnalyticsCookies();
  }
  function scheduleExpiry() {
    clearTimeout(expirationTimer);
    if (!expires) return;
    const remaining = expires - Date.now();
    expirationTimer = setTimeout(() => {
      if (Date.now() < expires) { scheduleExpiry(); return; }
      choice = null; stop(); openPanel();
    }, Math.max(0, Math.min(remaining, 2147483647)));
  }
  panel.addEventListener('click', e => {
    const button = e.target.closest('[data-ng-choice]');
    if (!button) return;
    const previouslyStarted = started;
    choice = button.dataset.ngChoice;
    saveChoice(choice);
    scheduleExpiry();
    hidePanel();
    if (choice === 'no') {
      stop();
      if (previouslyStarted) location.reload();
    } else if (previouslyStarted && window[disableKey]) {
      location.reload();
    } else start();
  });
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-ng-privacy]');
    if (trigger) { e.preventDefault(); openPanel(trigger); return; }
    const a = e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href.startsWith('mailto:')) {
      event(href.includes('?subject=') ? 'formation_contact_click' : 'email_click');
      return;
    }
    if (href.startsWith('tel:')) { event('phone_click'); return; }
    if (href.startsWith('#')) {
      const anchors = {
        '#expertise': 'expertise_click', '#projets': 'projects_click',
        '#travaux': 'research_training_click', '#resultats': 'results_click',
        '#parcours': 'career_click', '#preetl': 'preetl_project_click',
        '#suivi': 'case_management_click'
      };
      if (anchors[href]) event(anchors[href]);
      return;
    }
    let url;
    try { url = new URL(href, location.href); } catch { return; }
    if (url.hostname === 'www.linkedin.com' || url.hostname === 'linkedin.com') {
      event('linkedin_click'); return;
    }
    if (url.origin !== location.origin) return;
    const files = {
      '/assets/CV_Nicolas_Gaudin.pdf': 'cv_click',
      '/assets/article_PreETL-DQC_sans_annexes.pdf': 'article_click',
      '/assets/cours_IA_donnees_metier_v2.pdf': 'training_click',
      '/assets/demo_suivi_dossiers.mp4': 'demo_video_click',
      '/assets/graphique_llm.html': 'benchmark_click'
    };
    if (files[url.pathname]) { event(files[url.pathname]); return; }
    const pages = {
      '/savoir-faire/': 'expertise_click',
      '/realisations/': 'projects_click',
      '/recherche-formation/': 'research_training_click',
      '/parcours/': 'career_click',
      '/realisations/preetl-dqc': 'preetl_project_click',
      '/realisations/suivi-dossiers': 'case_management_click'
    };
    const path = normalizePath(url.pathname);
    if (path === '/recherche-formation/' && url.hash === '#resultats') event('results_click');
    else if (pages[path]) event(pages[path]);
  }, true);
  for (const video of document.querySelectorAll('video')) {
    let recorded = false;
    video.addEventListener('play', () => {
      if (!recorded && choice === 'yes' && started && !window[disableKey]) {
        event('demo_video_start'); recorded = true;
      }
    });
    video.addEventListener('ended', () => { event('demo_video_complete'); recorded = false; });
  }
  // Révoquer également un accord modifié dans un autre onglet.
  window.addEventListener('focus', () => {
    const current = readChoice();
    if (choice === 'yes' && current !== 'yes') {
      choice = current; stop(); if (!current) openPanel();
      else location.reload();
    }
  });
  choice = readChoice();
  if (choice === 'yes') start();
  else { stop(); if (choice === null) openPanel(); }
  scheduleExpiry();
})();
