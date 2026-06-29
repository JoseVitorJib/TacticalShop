/**
 * TACTICAL SHOP — Main Entry Point
 */
import { initHeader } from './header.js';
import { initNavigation, navigateToView } from './navigation.js';
import { purgeDemoProducts } from './store.js';
import { initSearch, filterBySection } from './search.js';
import { renderProducts, updateFavoritesCount } from './products.js';
import { renderCategories, renderMarketplaces } from './categories.js';
import { initAnimations, initRipple } from './animations.js';
import { initThreeScene } from './three-scene.js';
import { initParticles } from './particles.js';
import { initRegistrationForm, initNewsletter } from './forms.js';
import { applySiteContent, refreshSiteData } from './site-content.js';
import { runDebugTests } from './debug.js';

document.addEventListener('DOMContentLoaded', () => {
  applySiteContent();
  purgeDemoProducts();
  initNavigation();
  initHeader();
  initParticles();
  initThreeScene();
  renderCategories();
  renderMarketplaces();
  initSearch();
  initRegistrationForm();
  initNewsletter();
  initRipple();
  updateFavoritesCount();

  // Section tabs (dentro do painel produtos)
  document.querySelectorAll('.section-tab').forEach(tab => {
    tab.addEventListener('click', () => filterBySection(tab.dataset.section));
  });

  // Hero CTA
  document.getElementById('btn-explorar')?.addEventListener('click', () => {
    navigateToView('produtos');
  });
  document.getElementById('btn-promocoes')?.addEventListener('click', () => {
    navigateToView('produtos', { section: 'promocoes' });
  });

  // AOS init
  if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 800, once: true, offset: 80, easing: 'ease-out-cubic' });
  }

  // GSAP animations (after AOS)
  requestAnimationFrame(() => initAnimations());

  // Lazy load images observer
  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute('data-src');
          }
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
    document.querySelectorAll('img[data-src]').forEach(img => imgObserver.observe(img));
  }

  console.log('%c TACTICAL SHOP %c v1.1 ', 'background:#39FF14;color:#050505;font-weight:bold;padding:4px 8px;', 'background:#050505;color:#39FF14;padding:4px 8px;');

  window.addEventListener('ts-data-updated', () => refreshSiteData());

  if (new URLSearchParams(location.search).has('debug')) {
    runDebugTests().then(r => console.table(r.tests));
  }
});
