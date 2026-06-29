/**
 * TACTICAL SHOP — Aplica conteúdo dinâmico do store na página
 */
import { getSiteSettings, getProducts, getCategories, getMarketplaces } from './store.js';
import { renderCategories, renderMarketplaces } from './categories.js';
import { refreshSearch } from './search.js';

export function applySiteContent() {
  const site = getSiteSettings();
  if (!site) return;

  if (site.seo?.title) document.title = site.seo.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && site.seo?.description) metaDesc.content = site.seo.description;
  const metaKeys = document.querySelector('meta[name="keywords"]');
  if (metaKeys && site.seo?.keywords) metaKeys.content = site.seo.keywords;

  const badge = document.getElementById('hero-badge-text');
  if (badge) badge.textContent = site.hero?.badge || badge.textContent;

  const title = document.getElementById('hero-title');
  if (title && site.hero) {
    title.innerHTML = `${site.hero.titleBefore} <span class="highlight">${site.hero.titleHighlight}</span> ${site.hero.titleAfter}`;
  }

  const subtitle = document.getElementById('hero-subtitle');
  if (subtitle) subtitle.textContent = site.hero?.subtitle || subtitle.textContent;

  const statsContainer = document.getElementById('hero-stats');
  if (statsContainer) {
    const clientsStat = site.hero?.stats?.find(s => s.label === 'Clientes') || { count: 15000, suffix: '+', label: 'Clientes' };
    const liveStats = [
      { count: getProducts().length, suffix: '+', label: 'Produtos' },
      { count: getCategories().length, suffix: '', label: 'Categorias' },
      { count: getMarketplaces().length, suffix: '', label: 'Marketplaces' },
      clientsStat
    ];
    statsContainer.innerHTML = liveStats.map(s => `
      <div class="hero-stat">
        <div class="hero-stat-value" data-count="${s.count}" data-suffix="${s.suffix || ''}">0</div>
        <div class="hero-stat-label">${s.label}</div>
      </div>`).join('');
  }

  const sections = site.sections || {};
  setText('categories-title', sections.categoriesTitle);
  setText('categories-subtitle', sections.categoriesSubtitle);
  setText('products-title', sections.productsTitle);
  setText('products-subtitle', sections.productsSubtitle);
  setText('partners-title', sections.partnersTitle);
  setText('partners-subtitle', sections.partnersSubtitle);
  setText('cta-title', sections.ctaTitle);
  setText('cta-subtitle', sections.ctaSubtitle);

  const contact = site.contact || {};
  const emailEl = document.getElementById('contact-email');
  if (emailEl) { emailEl.textContent = contact.email; emailEl.href = `mailto:${contact.email}`; }
  const waEl = document.getElementById('contact-whatsapp');
  if (waEl) { waEl.textContent = contact.whatsapp; waEl.href = contact.whatsappLink || '#'; }
  setText('contact-hours', contact.hours);

  const social = site.social || {};
  setHref('social-instagram', social.instagram);
  setHref('social-facebook', social.facebook);
  setHref('social-youtube', social.youtube);
  setHref('social-tiktok', social.tiktok);
}

export function refreshSiteData() {
  applySiteContent();
  renderCategories();
  renderMarketplaces();
  refreshSearch();
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (el && text) el.textContent = text;
}

function setHref(id, url) {
  const el = document.getElementById(id);
  if (el && url) el.href = url;
}
