/**
 * TACTICAL SHOP — Categories Renderer
 */
import { getCategories, getMarketplaces, getProductCountByCategory } from './config.js';
import { filterByCategory } from './search.js';

export function renderCategories() {
  const container = document.getElementById('categories-grid');
  if (!container) return;

  container.innerHTML = getCategories().map((cat, i) => {
    const count = getProductCountByCategory(cat.id);
    return `
      <div class="category-card" data-category="${cat.id}" data-aos="fade-up" data-aos-delay="${(i % 6) * 50}" role="button" tabindex="0"
        aria-label="Filtrar categoria ${cat.name}">
        <img class="category-card-image" src="${cat.image}" alt="" loading="lazy" onerror="this.style.display='none'">
        <div class="category-card-bg"></div>
        <div class="category-card-glow"></div>
        <div class="category-card-inner">
          <i class="${cat.icon} category-icon" aria-hidden="true"></i>
          <span class="category-name">${cat.name}</span>
          <span class="category-count">${count} produto(s)</span>
        </div>
      </div>`;
  }).join('');

  container.querySelectorAll('.category-card').forEach(card => {
    const handler = () => filterByCategory(card.dataset.category);
    card.addEventListener('click', handler);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); }
    });
  });
}

export function renderMarketplaces() {
  const container = document.getElementById('marketplaces-grid');
  if (!container) return;

  container.innerHTML = getMarketplaces().map((mp, i) => `
    <div class="marketplace-card" data-aos="zoom-in" data-aos-delay="${i * 50}">
      <div class="marketplace-icon" style="color: ${mp.color}">
        <i class="${mp.icon}" aria-hidden="true"></i>
      </div>
      <span class="marketplace-name">${mp.name}</span>
    </div>
  `).join('');
}
