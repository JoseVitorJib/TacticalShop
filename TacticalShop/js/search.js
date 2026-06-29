/**
 * TACTICAL SHOP — Search & Filter Engine
 */
import { getProducts, getCategories, getMarketplaces } from './config.js';
import { renderProducts } from './products.js';
import { navigateToView } from './navigation.js';

let filteredProducts = [];

export function initSearch() {
  const searchInput = document.getElementById('search-input');
  const filterCategory = document.getElementById('filter-category');
  const filterMarketplace = document.getElementById('filter-marketplace');
  const filterPrice = document.getElementById('filter-price');
  const filterSort = document.getElementById('filter-sort');
  const overlaySearch = document.getElementById('overlay-search-input');
  const resultsInfo = document.getElementById('search-results-info');

  populateFilters(filterCategory, filterMarketplace);

  const applyFilters = () => {
    const products = getProducts();
    const query = (searchInput?.value || overlaySearch?.value || '').toLowerCase().trim();
    const category = filterCategory?.value || '';
    const marketplace = filterMarketplace?.value || '';
    const priceRange = filterPrice?.value || '';
    const sort = filterSort?.value || 'popularity';

    filteredProducts = products.filter(product => {
      const matchQuery = !query ||
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);
      const matchCategory = !category || product.category === category;
      const matchMarketplace = !marketplace || product.marketplace === marketplace;
      let matchPrice = true;
      if (priceRange) {
        const [min, max] = priceRange.split('-').map(Number);
        matchPrice = product.price >= min && (max ? product.price <= max : true);
      }
      return matchQuery && matchCategory && matchMarketplace && matchPrice;
    });

    filteredProducts.sort((a, b) => {
      switch (sort) {
        case 'price-asc': return a.price - b.price;
        case 'price-desc': return b.price - a.price;
        case 'rating': return b.rating - a.rating;
        case 'name': return a.name.localeCompare(b.name);
        default: return b.popularity - a.popularity;
      }
    });

    if (resultsInfo) {
      resultsInfo.innerHTML = `<strong>${filteredProducts.length}</strong> produto(s) encontrado(s)`;
    }
    renderProducts(filteredProducts, 'products-grid');
  };

  const debounce = (fn, delay) => {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  };

  const debouncedFilter = debounce(applyFilters, 250);

  searchInput?.addEventListener('input', debouncedFilter);
  overlaySearch?.addEventListener('input', (e) => {
    if (searchInput) searchInput.value = e.target.value;
    if (e.target.value.trim()) {
      import('./navigation.js').then(({ navigateToView }) => navigateToView('produtos'));
    }
    debouncedFilter();
  });
  filterCategory?.addEventListener('change', applyFilters);
  filterMarketplace?.addEventListener('change', applyFilters);
  filterPrice?.addEventListener('change', applyFilters);
  filterSort?.addEventListener('change', applyFilters);

  applyFilters();
}

export function refreshSearch() {
  const filterCategory = document.getElementById('filter-category');
  const filterMarketplace = document.getElementById('filter-marketplace');
  populateFilters(filterCategory, filterMarketplace);
  filterCategory?.dispatchEvent(new Event('change'));
}

function populateFilters(categorySelect, marketplaceSelect) {
  if (categorySelect) {
    categorySelect.innerHTML = '<option value="">Todas Categorias</option>';
    getCategories().forEach(cat => {
      categorySelect.insertAdjacentHTML('beforeend', `<option value="${cat.id}">${cat.name}</option>`);
    });
  }
  if (marketplaceSelect) {
    marketplaceSelect.innerHTML = '<option value="">Todos Marketplaces</option>';
    getMarketplaces().forEach(mp => {
      marketplaceSelect.insertAdjacentHTML('beforeend', `<option value="${mp.id}">${mp.name}</option>`);
    });
  }
}

export function filterByCategory(categoryId) {
  const filterCategory = document.getElementById('filter-category');
  if (filterCategory) {
    filterCategory.value = categoryId;
    filterCategory.dispatchEvent(new Event('change'));
  }
  navigateToView('produtos');
}

export function filterBySection(section) {
  const tabs = document.querySelectorAll('.section-tab');
  tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.section === section));
  const sectionProducts = section === 'todos'
    ? getProducts()
    : getProducts().filter(p => p.section === section);
  renderProducts(sectionProducts, 'products-grid');
  const resultsInfo = document.getElementById('search-results-info');
  if (resultsInfo) {
    resultsInfo.innerHTML = `<strong>${sectionProducts.length}</strong> produto(s) encontrado(s)`;
  }
}

export { filteredProducts };
