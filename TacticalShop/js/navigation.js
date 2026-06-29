/**
 * TACTICAL SHOP — Navegação por painéis (menos scroll)
 */
import { filterBySection } from './search.js';

const VIEW_ALIASES = {
  lancamentos: { view: 'produtos', section: 'lancamentos' },
  promocoes: { view: 'produtos', section: 'promocoes' },
  'mais-vendidos': { view: 'produtos', section: 'mais-vendidos' }
};

let currentView = 'home';

function closeNavMenu() {
  document.getElementById('menu-toggle')?.classList.remove('active');
  const siteNav = document.getElementById('site-nav');
  siteNav?.classList.remove('open');
  siteNav?.setAttribute('aria-hidden', 'true');
  document.getElementById('menu-toggle')?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('nav-open');
}

export function getCurrentView() {
  return currentView;
}

export function navigateToView(view, options = {}) {
  const alias = VIEW_ALIASES[view];
  const targetView = alias?.view || view;
  const section = options.section || alias?.section || null;

  const viewEl = document.querySelector(`.page-view[data-view="${targetView}"]`);
  if (!viewEl) return;

  document.querySelectorAll('.page-view').forEach(panel => {
    const isActive = panel.dataset.view === targetView;
    panel.classList.toggle('active', isActive);
    panel.setAttribute('aria-hidden', String(!isActive));
  });

  currentView = targetView;
  window.scrollTo({ top: 0, behavior: 'auto' });

  if (location.hash !== `#${targetView}`) {
    history.replaceState(null, '', `#${targetView}`);
  }

  if (section) {
    filterBySection(section);
  }

  document.querySelectorAll('.nav-link').forEach(link => {
    const linkView = link.dataset.view || link.getAttribute('href')?.replace('#', '');
    const linkSection = link.dataset.section || null;
    const isActive = linkView === targetView && (!linkSection || linkSection === section);
    link.classList.toggle('active', isActive);
  });

  document.dispatchEvent(new CustomEvent('ts-view-change', { detail: { view: targetView, section } }));
}

export function initNavigation() {
  const hash = location.hash.replace('#', '') || 'home';
  navigateToView(hash);

  window.addEventListener('hashchange', () => {
    navigateToView(location.hash.replace('#', '') || 'home');
  });

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-view]');
    if (!trigger || trigger.classList.contains('page-view')) return;

    e.preventDefault();
    navigateToView(trigger.dataset.view, { section: trigger.dataset.section || null });
    closeNavMenu();
  });
}
