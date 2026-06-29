/**
 * TACTICAL SHOP — Products Renderer
 */
import { formatPrice, getMarketplace, getCategory, getProducts } from './config.js';

const favorites = new Set(JSON.parse(localStorage.getItem('ts_favorites') || '[]'));

export function renderProducts(products, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!products.length) {
    container.innerHTML = `
      <div class="products-empty" role="status">
        <i class="fa-solid fa-box-open" aria-hidden="true"></i>
        <p>Nenhum produto encontrado com os filtros selecionados.</p>
      </div>`;
    return;
  }

  container.innerHTML = products.map(product => createProductCard(product)).join('');
  bindProductEvents(container);
  updateFavoritesCount();
}

function createProductCard(product) {
  const mp = getMarketplace(product.marketplace);
  const cat = getCategory(product.category);
  const isFav = favorites.has(product.id);
  const stars = generateStars(product.rating);
  const badgeClass = { hot: 'badge-hot', new: 'badge-new', sale: 'badge-sale', top: 'badge-top' }[product.badge] || 'badge-top';

  return `
    <article class="product-card tilt-card" data-product-id="${product.id}" data-aos="fade-up">
      <div class="product-image-wrap">
        <img class="product-image" src="${product.image}" alt="${product.name}" loading="lazy" width="400" height="300"
          onerror="this.src='images/placeholder-product.svg'">
        <div class="product-badge-wrap">
          ${product.badge ? `<span class="badge-tactical ${badgeClass}">${getBadgeLabel(product.badge)}</span>` : ''}
        </div>
        <div class="product-actions-top">
          <button class="product-action-btn fav-btn ${isFav ? 'favorited' : ''}" data-id="${product.id}"
            aria-label="${isFav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
            <i class="fa-${isFav ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <button class="product-action-btn share-btn" data-id="${product.id}" aria-label="Compartilhar produto">
            <i class="fa-solid fa-share-nodes"></i>
          </button>
        </div>
        <span class="product-marketplace mp-${product.marketplace}">${mp?.name || product.marketplace}</span>
      </div>
      <div class="product-body">
        <span class="product-category">${cat?.name || product.category}</span>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-brand">${product.brand}</p>
        <div class="product-rating" aria-label="Avaliação ${product.rating} de 5">
          <div class="stars">${stars}</div>
          <span class="rating-count">(${product.reviews})</span>
        </div>
        <div class="product-pricing">
          <span class="product-price">${formatPrice(product.price)}</span>
          ${product.oldPrice ? `<span class="product-price-old">${formatPrice(product.oldPrice)}</span>` : ''}
        </div>
        <p class="product-shipping ${product.shipping.includes('Grátis') ? 'free' : ''}">${product.shipping}</p>
        <div class="product-footer">
          <a href="${product.link}" target="_blank" rel="noopener noreferrer" class="btn-tactical btn-tactical-primary magnetic-btn buy-btn"
            data-id="${product.id}">
            <i class="fa-solid fa-cart-shopping"></i> Comprar
          </a>
          <button class="btn-ver-mais" data-id="${product.id}" aria-label="Ver detalhes de ${product.name}">
            <i class="fa-solid fa-eye"></i>
          </button>
        </div>
      </div>
    </article>`;
}

function getBadgeLabel(badge) {
  const labels = { hot: 'Hot', new: 'Novo', sale: 'Promoção', top: 'Top Vendas' };
  return labels[badge] || badge;
}

function generateStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < full; i++) html += '<i class="fa-solid fa-star"></i>';
  if (half) html += '<i class="fa-solid fa-star-half-stroke"></i>';
  for (let i = full + (half ? 1 : 0); i < 5; i++) html += '<i class="fa-regular fa-star"></i>';
  return html;
}

function bindProductEvents(container) {
  container.querySelectorAll('.fav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.id);
      if (favorites.has(id)) {
        favorites.delete(id);
        btn.classList.remove('favorited');
        btn.querySelector('i').className = 'fa-regular fa-heart';
      } else {
        favorites.add(id);
        btn.classList.add('favorited');
        btn.querySelector('i').className = 'fa-solid fa-heart';
      }
      localStorage.setItem('ts_favorites', JSON.stringify([...favorites]));
      updateFavoritesCount();
    });
  });

  container.querySelectorAll('.share-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = Number(btn.dataset.id);
      const product = container.querySelector(`[data-product-id="${id}"]`);
      const name = product?.querySelector('.product-name')?.textContent || 'Produto TACTICAL SHOP';
      const url = window.location.href;
      if (navigator.share) {
        await navigator.share({ title: name, url });
      } else {
        await navigator.clipboard.writeText(`${name} - ${url}`);
        showToast('Link copiado!');
      }
    });
  });

  container.querySelectorAll('.btn-ver-mais').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      openProductModal(id);
    });
  });
}

function openProductModal(id) {
  import('./config.js').then(({ getProducts, formatPrice, getMarketplace, getCategory }) => {
    const product = getProducts().find(p => p.id === id);
    if (!product) return;
    const mp = getMarketplace(product.marketplace);
    const cat = getCategory(product.category);

    const modal = document.getElementById('productModal');
    const body = document.getElementById('product-modal-body');
    if (!body || !modal) return;

    body.innerHTML = `
      <div class="row g-4">
        <div class="col-md-5">
          <img src="${product.image}" alt="${product.name}" class="img-fluid rounded"
            onerror="this.src='images/placeholder-product.svg'">
        </div>
        <div class="col-md-7">
          <span class="badge-tactical badge-${product.badge}">${getBadgeLabel(product.badge)}</span>
          <h3 class="mt-2">${product.name}</h3>
          <p class="text-muted">${product.brand} · ${cat?.name}</p>
          <div class="product-rating mb-3">${generateStars(product.rating)} <span class="rating-count">(${product.reviews} avaliações)</span></div>
          <p>${product.description}</p>
          <div class="product-pricing my-3">
            <span class="product-price">${formatPrice(product.price)}</span>
            ${product.oldPrice ? `<span class="product-price-old">${formatPrice(product.oldPrice)}</span>` : ''}
          </div>
          ${product.coupon ? `<p class="text-neon"><i class="fa-solid fa-ticket"></i> Cupom: <strong>${product.coupon}</strong></p>` : ''}
          <p class="product-shipping ${product.shipping.includes('Grátis') ? 'free' : ''}">${product.shipping}</p>
          <p><i class="fa-solid fa-store"></i> Marketplace: <strong>${mp?.name}</strong></p>
          <a href="${product.link}" target="_blank" rel="noopener noreferrer" class="btn-tactical btn-tactical-primary mt-3">
            <i class="fa-solid fa-external-link-alt"></i> Comprar no ${mp?.name}
          </a>
        </div>
      </div>`;

    const bsModal = bootstrap.Modal.getOrCreateInstance(modal);
    bsModal.show();
  });
}

function updateFavoritesCount() {
  const badge = document.getElementById('favorites-count');
  if (badge) badge.textContent = favorites.size;
}

export function showFavoritesPanel() {
  const favProducts = getProducts().filter(p => favorites.has(p.id));
  renderProducts(favProducts, 'products-grid');

  document.querySelectorAll('.section-tab').forEach(tab => {
    tab.classList.remove('active');
    tab.setAttribute('aria-selected', 'false');
  });

  const resultsInfo = document.getElementById('search-results-info');
  if (resultsInfo) {
    resultsInfo.innerHTML = favProducts.length
      ? `<strong>${favProducts.length}</strong> produto(s) nos favoritos`
      : 'Nenhum favorito ainda — toque no <i class="fa-solid fa-heart"></i> nos produtos.';
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'position-fixed bottom-0 end-0 m-4 px-4 py-3 glass-card text-neon';
  toast.style.zIndex = '10000';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

export { favorites, updateFavoritesCount };
