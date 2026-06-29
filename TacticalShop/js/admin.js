/**
 * TACTICAL SHOP — Painel Administrativo Completo
 */
import {
  getProducts, setProducts, getCategories, setCategories,
  getMarketplaces, setMarketplaces, getSiteSettings, setSiteSettings,
  resetStore, slugify, loadStore, purgeDemoProducts
} from './store.js';
import { formatPrice } from './config.js';
import { renderDebugPanel } from './debug.js';
import { initProductImporter } from './product-importer.js';

document.addEventListener('DOMContentLoaded', () => {
  purgeDemoProducts();
  initNavigation();
  renderAll();
  bindEvents();
  initProductImporter();
  if (document.getElementById('panel-debug')?.classList.contains('active')) {
    renderDebugPanel(document.getElementById('debug-results'));
  }
});

function initNavigation() {
  document.querySelectorAll('.admin-nav a[data-panel]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      showPanel(link.dataset.panel);
    });
  });
}

function showPanel(panel) {
  document.querySelectorAll('.admin-nav a[data-panel]').forEach(l => l.classList.remove('active'));
  document.querySelector(`.admin-nav a[data-panel="${panel}"]`)?.classList.add('active');
  document.querySelectorAll('.admin-panel').forEach(p => p.classList.remove('active'));
  document.getElementById(`panel-${panel}`)?.classList.add('active');
  if (panel === 'debug') renderDebugPanel(document.getElementById('debug-results'));
}

function renderAll() {
  renderDashboard();
  renderProductsTable();
  renderCategoriesTable();
  renderMarketplacesTable();
  renderUsersTable();
  renderNewsletterTable();
  populateFormSelects();
  loadSiteForms();
  renderReports();
}

function renderDashboard() {
  const users = JSON.parse(localStorage.getItem('ts_users') || '[]');
  const favorites = JSON.parse(localStorage.getItem('ts_favorites') || '[]');
  const newsletter = JSON.parse(localStorage.getItem('ts_newsletter') || '[]');

  setText('stat-products', getProducts().length);
  setText('stat-categories', getCategories().length);
  setText('stat-users', users.length);
  setText('stat-favorites', favorites.length);
  setText('stat-newsletter', newsletter.length);
  setText('stat-marketplaces', getMarketplaces().length);

  const chart = document.getElementById('sales-chart');
  if (chart) {
    const heights = [65, 45, 80, 55, 90, 70, 85, 60, 75, 95, 50, 88];
    chart.innerHTML = heights.map(h => `<div class="chart-bar" style="height:${h}%"></div>`).join('');
  }
}

function renderProductsTable() {
  const tbody = document.getElementById('products-table-body');
  if (!tbody) return;

  tbody.innerHTML = getProducts().map(p => {
    const mp = getMarketplaces().find(m => m.id === p.marketplace);
    const cat = getCategories().find(c => c.id === p.category);
    return `<tr>
      <td>${p.id}</td>
      <td>${esc(p.name)}</td>
      <td>${cat?.name || p.category}</td>
      <td>${mp?.name || p.marketplace}</td>
      <td>${formatPrice(p.price)}</td>
      <td><span class="badge-tactical badge-${p.badge}">${p.badge}</span></td>
      <td>
        <button class="btn-admin btn-edit" data-edit-product="${p.id}" title="Editar"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-admin btn-delete" data-delete-product="${p.id}" title="Excluir"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--text-muted)">Nenhum produto</td></tr>';

  tbody.querySelectorAll('[data-delete-product]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Excluir este produto?')) return;
      setProducts(getProducts().filter(p => p.id !== Number(btn.dataset.deleteProduct)));
      renderAll();
      toast('Produto excluído');
    });
  });
  tbody.querySelectorAll('[data-edit-product]').forEach(btn => {
    btn.addEventListener('click', () => loadProductForEdit(Number(btn.dataset.editProduct)));
  });
}

function renderCategoriesTable() {
  const tbody = document.getElementById('categories-table-body');
  if (!tbody) return;

  tbody.innerHTML = getCategories().map(c => {
    const count = getProducts().filter(p => p.category === c.id).length;
    return `<tr>
      <td>${c.id}</td>
      <td><i class="${c.icon}"></i> ${esc(c.name)}</td>
      <td>${count}</td>
      <td>
        <button class="btn-admin btn-edit" data-edit-cat="${c.id}"><i class="fa-solid fa-pen"></i></button>
        <button class="btn-admin btn-delete" data-delete-cat="${c.id}"><i class="fa-solid fa-trash"></i></button>
      </td>
    </tr>`;
  }).join('');

  tbody.querySelectorAll('[data-delete-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Excluir categoria? Produtos vinculados permanecerão.')) return;
      setCategories(getCategories().filter(c => c.id !== btn.dataset.deleteCat));
      renderAll();
      toast('Categoria excluída');
    });
  });
  tbody.querySelectorAll('[data-edit-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = getCategories().find(c => c.id === btn.dataset.editCat);
      if (!cat) return;
      document.getElementById('cat-edit-id').value = cat.id;
      document.getElementById('cat-name').value = cat.name;
      document.getElementById('cat-icon').value = cat.icon;
      document.getElementById('cat-image').value = cat.image;
      showPanel('categories');
    });
  });
}

function renderMarketplacesTable() {
  const tbody = document.getElementById('marketplaces-table-body');
  if (!tbody) return;

  tbody.innerHTML = getMarketplaces().map(m => `<tr>
    <td>${m.id}</td>
    <td style="color:${m.color}"><i class="${m.icon}"></i> ${esc(m.name)}</td>
    <td>${esc(m.url || '')}</td>
    <td>
      <button class="btn-admin btn-edit" data-edit-mp="${m.id}"><i class="fa-solid fa-pen"></i></button>
      <button class="btn-admin btn-delete" data-delete-mp="${m.id}"><i class="fa-solid fa-trash"></i></button>
    </td>
  </tr>`).join('');

  tbody.querySelectorAll('[data-delete-mp]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Excluir marketplace?')) return;
      setMarketplaces(getMarketplaces().filter(m => m.id !== btn.dataset.deleteMp));
      renderAll();
      toast('Marketplace excluído');
    });
  });
  tbody.querySelectorAll('[data-edit-mp]').forEach(btn => {
    btn.addEventListener('click', () => {
      const m = getMarketplaces().find(x => x.id === btn.dataset.editMp);
      if (!m) return;
      document.getElementById('mp-edit-id').value = m.id;
      document.getElementById('mp-name').value = m.name;
      document.getElementById('mp-icon').value = m.icon;
      document.getElementById('mp-color').value = m.color;
      document.getElementById('mp-url').value = m.url || '';
      showPanel('marketplaces');
    });
  });
}

function renderUsersTable() {
  const tbody = document.getElementById('users-table-body');
  if (!tbody) return;
  const users = JSON.parse(localStorage.getItem('ts_users') || '[]');
  tbody.innerHTML = users.length
    ? users.map((u, i) => `<tr>
        <td>${i + 1}</td><td>${esc(u.name)}</td><td>${esc(u.email)}</td>
        <td>${new Date(u.date).toLocaleDateString('pt-BR')}</td>
        <td><button class="btn-admin btn-delete" data-delete-user="${i}"><i class="fa-solid fa-trash"></i></button></td>
      </tr>`).join('')
    : '<tr><td colspan="5" style="text-align:center;color:var(--text-muted)">Nenhum usuário</td></tr>';

  tbody.querySelectorAll('[data-delete-user]').forEach(btn => {
    btn.addEventListener('click', () => {
      const users = JSON.parse(localStorage.getItem('ts_users') || '[]');
      users.splice(Number(btn.dataset.deleteUser), 1);
      localStorage.setItem('ts_users', JSON.stringify(users));
      renderUsersTable();
      renderDashboard();
    });
  });
}

function renderNewsletterTable() {
  const tbody = document.getElementById('newsletter-table-body');
  if (!tbody) return;
  const subs = JSON.parse(localStorage.getItem('ts_newsletter') || '[]');
  tbody.innerHTML = subs.length
    ? subs.map((e, i) => `<tr><td>${i + 1}</td><td>${esc(e)}</td>
        <td><button class="btn-admin btn-delete" data-delete-sub="${i}"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')
    : '<tr><td colspan="3" style="text-align:center;color:var(--text-muted)">Nenhuma inscrição</td></tr>';

  tbody.querySelectorAll('[data-delete-sub]').forEach(btn => {
    btn.addEventListener('click', () => {
      const subs = JSON.parse(localStorage.getItem('ts_newsletter') || '[]');
      subs.splice(Number(btn.dataset.deleteSub), 1);
      localStorage.setItem('ts_newsletter', JSON.stringify(subs));
      renderNewsletterTable();
      renderDashboard();
    });
  });
}

function populateFormSelects() {
  const catSelect = document.getElementById('admin-category');
  const mpSelect = document.getElementById('admin-marketplace');
  if (catSelect) {
    const val = catSelect.value;
    catSelect.innerHTML = '';
    getCategories().forEach(c => catSelect.insertAdjacentHTML('beforeend', `<option value="${c.id}">${c.name}</option>`));
    catSelect.value = val;
  }
  if (mpSelect) {
    const val = mpSelect.value;
    mpSelect.innerHTML = '';
    getMarketplaces().forEach(m => mpSelect.insertAdjacentHTML('beforeend', `<option value="${m.id}">${m.name}</option>`));
    mpSelect.value = val;
  }
}

function loadSiteForms() {
  const site = getSiteSettings();
  if (!site) return;

  const h = site.hero || {};
  setVal('hero-badge', h.badge);
  setVal('hero-title-before', h.titleBefore);
  setVal('hero-title-highlight', h.titleHighlight);
  setVal('hero-title-after', h.titleAfter);
  setVal('hero-subtitle', h.subtitle);
  setVal('hero-clients', h.stats?.find(s => s.label === 'Clientes')?.count || 15000);

  const s = site.sections || {};
  setVal('sec-categories-title', s.categoriesTitle);
  setVal('sec-categories-sub', s.categoriesSubtitle);
  setVal('sec-products-title', s.productsTitle);
  setVal('sec-products-sub', s.productsSubtitle);
  setVal('sec-partners-title', s.partnersTitle);
  setVal('sec-partners-sub', s.partnersSubtitle);
  setVal('sec-cta-title', s.ctaTitle);
  setVal('sec-cta-sub', s.ctaSubtitle);

  const c = site.contact || {};
  setVal('contact-email', c.email);
  setVal('contact-whatsapp', c.whatsapp);
  setVal('contact-wa-link', c.whatsappLink);
  setVal('contact-hours', c.hours);

  const soc = site.social || {};
  setVal('social-instagram', soc.instagram);
  setVal('social-facebook', soc.facebook);
  setVal('social-youtube', soc.youtube);
  setVal('social-tiktok', soc.tiktok);

  const seo = site.seo || {};
  setVal('seo-title', seo.title);
  setVal('seo-description', seo.description);
  setVal('seo-keywords', seo.keywords);
}

function renderReports() {
  const products = getProducts();
  const avgRating = products.length
    ? (products.reduce((s, p) => s + p.rating, 0) / products.length).toFixed(1) : '0';
  const avgPrice = products.length
    ? formatPrice(products.reduce((s, p) => s + p.price, 0) / products.length) : 'R$ 0';
  setText('report-products', products.length);
  setText('report-categories', getCategories().length);
  setText('report-rating', avgRating);
  setText('report-ticket', avgPrice);
}

function bindEvents() {
  document.getElementById('product-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('admin-edit-id').value;
    const products = getProducts();
    const product = {
      id: editId ? Number(editId) : Date.now(),
      name: document.getElementById('admin-name').value,
      category: document.getElementById('admin-category').value,
      brand: document.getElementById('admin-brand').value,
      marketplace: document.getElementById('admin-marketplace').value,
      price: parseFloat(document.getElementById('admin-price').value),
      oldPrice: parseFloat(document.getElementById('admin-old-price').value) || null,
      link: document.getElementById('admin-link').value,
      description: document.getElementById('admin-description').value,
      coupon: document.getElementById('admin-coupon').value,
      shipping: document.getElementById('admin-shipping').value,
      badge: document.getElementById('admin-badge').value,
      image: document.getElementById('admin-image').value || 'images/placeholder-product.svg',
      rating: parseFloat(document.getElementById('admin-rating').value) || 4.5,
      reviews: parseInt(document.getElementById('admin-reviews').value, 10) || 0,
      available: document.getElementById('admin-available').checked,
      popularity: parseInt(document.getElementById('admin-popularity').value, 10) || 50,
      featured: document.getElementById('admin-featured').checked,
      section: document.getElementById('admin-section').value
    };

    if (editId) {
      const idx = products.findIndex(p => p.id === Number(editId));
      if (idx >= 0) products[idx] = { ...products[idx], ...product };
    } else {
      products.push(product);
    }
    setProducts(products);
    e.target.reset();
    document.getElementById('admin-edit-id').value = '';
    document.getElementById('admin-available').checked = true;
    renderAll();
    toast('Produto salvo! Recarregue a landing page para ver as alterações.');
  });

  document.getElementById('category-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('cat-edit-id').value;
    const name = document.getElementById('cat-name').value;
    const cat = {
      id: editId || slugify(name),
      name,
      icon: document.getElementById('cat-icon').value || 'fa-solid fa-box',
      image: document.getElementById('cat-image').value || 'images/placeholder-product.svg'
    };
    const cats = getCategories();
    if (editId) {
      const idx = cats.findIndex(c => c.id === editId);
      if (idx >= 0) cats[idx] = cat;
    } else {
      cats.push(cat);
    }
    setCategories(cats);
    document.getElementById('cat-edit-id').value = '';
    e.target.reset();
    renderAll();
    toast('Categoria salva!');
  });

  document.getElementById('marketplace-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = document.getElementById('mp-edit-id').value;
    const name = document.getElementById('mp-name').value;
    const mp = {
      id: editId || slugify(name),
      name,
      icon: document.getElementById('mp-icon').value || 'fa-solid fa-store',
      color: document.getElementById('mp-color').value || '#39FF14',
      url: document.getElementById('mp-url').value
    };
    const list = getMarketplaces();
    if (editId) {
      const idx = list.findIndex(m => m.id === editId);
      if (idx >= 0) list[idx] = mp;
    } else {
      list.push(mp);
    }
    setMarketplaces(list);
    document.getElementById('mp-edit-id').value = '';
    e.target.reset();
    renderAll();
    toast('Marketplace salvo!');
  });

  document.getElementById('hero-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = getSiteSettings();
    site.hero = {
      badge: document.getElementById('hero-badge').value,
      titleBefore: document.getElementById('hero-title-before').value,
      titleHighlight: document.getElementById('hero-title-highlight').value,
      titleAfter: document.getElementById('hero-title-after').value,
      subtitle: document.getElementById('hero-subtitle').value,
      stats: [
        { count: 500, suffix: '+', label: 'Produtos' },
        { count: 22, suffix: '', label: 'Categorias' },
        { count: 10, suffix: '', label: 'Marketplaces' },
        { count: parseInt(document.getElementById('hero-clients').value, 10), suffix: '+', label: 'Clientes' }
      ]
    };
    setSiteSettings(site);
    toast('Hero atualizado!');
  });

  document.getElementById('sections-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = getSiteSettings();
    site.sections = {
      categoriesTitle: document.getElementById('sec-categories-title').value,
      categoriesSubtitle: document.getElementById('sec-categories-sub').value,
      productsTitle: document.getElementById('sec-products-title').value,
      productsSubtitle: document.getElementById('sec-products-sub').value,
      partnersTitle: document.getElementById('sec-partners-title').value,
      partnersSubtitle: document.getElementById('sec-partners-sub').value,
      ctaTitle: document.getElementById('sec-cta-title').value,
      ctaSubtitle: document.getElementById('sec-cta-sub').value
    };
    setSiteSettings(site);
    toast('Seções atualizadas!');
  });

  document.getElementById('contact-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = getSiteSettings();
    site.contact = {
      email: document.getElementById('contact-email').value,
      whatsapp: document.getElementById('contact-whatsapp').value,
      whatsappLink: document.getElementById('contact-wa-link').value,
      hours: document.getElementById('contact-hours').value
    };
    site.social = {
      instagram: document.getElementById('social-instagram').value,
      facebook: document.getElementById('social-facebook').value,
      youtube: document.getElementById('social-youtube').value,
      tiktok: document.getElementById('social-tiktok').value
    };
    setSiteSettings(site);
    toast('Contato e redes atualizados!');
  });

  document.getElementById('seo-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const site = getSiteSettings();
    site.seo = {
      title: document.getElementById('seo-title').value,
      description: document.getElementById('seo-description').value,
      keywords: document.getElementById('seo-keywords').value
    };
    setSiteSettings(site);
    toast('SEO atualizado!');
  });

  document.getElementById('btn-reset-store')?.addEventListener('click', () => {
    if (!confirm('Restaurar todos os dados padrão? Esta ação não pode ser desfeita.')) return;
    resetStore();
    renderAll();
    toast('Dados restaurados ao padrão');
  });

  document.getElementById('btn-export')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(loadStore(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tactical-shop-backup.json';
    a.click();
  });

  document.getElementById('btn-run-debug')?.addEventListener('click', () => {
    showPanel('debug');
  });

  document.getElementById('btn-new-product')?.addEventListener('click', () => {
    document.getElementById('product-form')?.reset();
    document.getElementById('admin-edit-id').value = '';
    showPanel('add-product');
  });
}

function loadProductForEdit(id) {
  const product = getProducts().find(p => p.id === id);
  if (!product) return;
  document.getElementById('admin-edit-id').value = product.id;
  document.getElementById('affiliate-link').value = product.link || '';
  document.getElementById('admin-name').value = product.name;
  document.getElementById('admin-category').value = product.category;
  document.getElementById('admin-brand').value = product.brand;
  document.getElementById('admin-marketplace').value = product.marketplace;
  document.getElementById('admin-price').value = product.price;
  document.getElementById('admin-old-price').value = product.oldPrice || '';
  document.getElementById('admin-link').value = product.link;
  document.getElementById('admin-description').value = product.description || '';
  document.getElementById('admin-coupon').value = product.coupon || '';
  document.getElementById('admin-shipping').value = product.shipping || '';
  document.getElementById('admin-badge').value = product.badge || 'new';
  document.getElementById('admin-image').value = product.image || '';
  document.getElementById('admin-rating').value = product.rating || 4.5;
  document.getElementById('admin-reviews').value = product.reviews || 0;
  document.getElementById('admin-popularity').value = product.popularity || 50;
  document.getElementById('admin-section').value = product.section || 'lancamentos';
  document.getElementById('admin-available').checked = product.available !== false;
  document.getElementById('admin-featured').checked = !!product.featured;
  showPanel('add-product');
}

function setText(id, val) { const el = document.getElementById(id); if (el) el.textContent = val; }
function setVal(id, val) { const el = document.getElementById(id); if (el && val !== undefined) el.value = val; }
function esc(str) { const d = document.createElement('div'); d.textContent = str; return d.innerHTML; }

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'admin-toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.classList.add('show'), 10);
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 3500);
}
