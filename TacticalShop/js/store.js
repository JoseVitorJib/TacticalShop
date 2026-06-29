/**
 * TACTICAL SHOP — Store central (localStorage)
 */
const STORAGE_KEY = 'ts_site_data';
const DEMO_PRODUCT_IDS = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

const DEFAULTS = {
  products: [],
  categories: [
    { id: 'coletes', name: 'Coletes', icon: 'fa-solid fa-vest', image: 'images/categories/vest.jpg' },
    { id: 'lanternas', name: 'Lanternas', icon: 'fa-solid fa-flashlight', image: 'images/categories/flashlight.jpg' },
    { id: 'canivetes', name: 'Canivetes', icon: 'fa-solid fa-screwdriver-wrench', image: 'images/categories/knife.jpg' },
    { id: 'facas', name: 'Facas', icon: 'fa-solid fa-khanda', image: 'images/categories/blade.jpg' },
    { id: 'mochilas', name: 'Mochilas', icon: 'fa-solid fa-backpack', image: 'images/categories/backpack.jpg' },
    { id: 'coldres', name: 'Coldres', icon: 'fa-solid fa-shield-halved', image: 'images/categories/holster.jpg' },
    { id: 'algemas', name: 'Algemas', icon: 'fa-solid fa-link', image: 'images/categories/handcuffs.jpg' },
    { id: 'cintos', name: 'Cintos Táticos', icon: 'fa-solid fa-grip-lines', image: 'images/categories/belt.jpg' },
    { id: 'patches', name: 'Patches', icon: 'fa-solid fa-flag', image: 'images/categories/patch.jpg' },
    { id: 'botas', name: 'Botas', icon: 'fa-solid fa-shoe-prints', image: 'images/categories/boots.jpg' },
    { id: 'luvas', name: 'Luvas', icon: 'fa-solid fa-mitten', image: 'images/categories/gloves.jpg' },
    { id: 'oculos', name: 'Óculos', icon: 'fa-solid fa-glasses', image: 'images/categories/glasses.jpg' },
    { id: 'capacetes', name: 'Capacetes', icon: 'fa-solid fa-hard-hat', image: 'images/categories/helmet.jpg' },
    { id: 'miras', name: 'Miras', icon: 'fa-solid fa-crosshairs', image: 'images/categories/scope.jpg' },
    { id: 'acessorios', name: 'Acessórios', icon: 'fa-solid fa-toolbox', image: 'images/categories/accessories.jpg' },
    { id: 'outdoor', name: 'Equip. Outdoor', icon: 'fa-solid fa-mountain', image: 'images/categories/outdoor.jpg' },
    { id: 'sobrevivencia', name: 'Sobrevivência', icon: 'fa-solid fa-fire', image: 'images/categories/survival.jpg' },
    { id: 'primeiros-socorros', name: 'Primeiros Socorros', icon: 'fa-solid fa-kit-medical', image: 'images/categories/medical.jpg' },
    { id: 'comunicacao', name: 'Comunicação', icon: 'fa-solid fa-walkie-talkie', image: 'images/categories/radio.jpg' },
    { id: 'iluminacao', name: 'Iluminação', icon: 'fa-solid fa-lightbulb', image: 'images/categories/light.jpg' },
    { id: 'ferramentas', name: 'Ferramentas', icon: 'fa-solid fa-wrench', image: 'images/categories/tools.jpg' },
    { id: 'camping', name: 'Camping', icon: 'fa-solid fa-campground', image: 'images/categories/camping.jpg' }
  ],
  marketplaces: [
    { id: 'amazon', name: 'Amazon', icon: 'fa-brands fa-amazon', color: '#FF9900', url: 'https://www.amazon.com.br' },
    { id: 'mercadolivre', name: 'Mercado Livre', icon: 'fa-solid fa-bag-shopping', color: '#FFE600', url: 'https://www.mercadolivre.com.br' },
    { id: 'shopee', name: 'Shopee', icon: 'fa-solid fa-shop', color: '#EE4D2D', url: 'https://shopee.com.br' },
    { id: 'aliexpress', name: 'AliExpress', icon: 'fa-solid fa-globe', color: '#E62E04', url: 'https://pt.aliexpress.com' },
    { id: 'magalu', name: 'Magazine Luiza', icon: 'fa-solid fa-store', color: '#0086FF', url: 'https://www.magazineluiza.com.br' },
    { id: 'americanas', name: 'Americanas', icon: 'fa-solid fa-cart-shopping', color: '#E60014', url: 'https://www.americanas.com.br' },
    { id: 'casasbahia', name: 'Casas Bahia', icon: 'fa-solid fa-house', color: '#0033A0', url: 'https://www.casasbahia.com.br' },
    { id: 'kabum', name: 'Kabum', icon: 'fa-solid fa-microchip', color: '#FF6500', url: 'https://www.kabum.com.br' },
    { id: 'pichau', name: 'Pichau', icon: 'fa-solid fa-computer', color: '#FF0000', url: 'https://www.pichau.com.br' },
    { id: 'terabyte', name: 'Terabyte', icon: 'fa-solid fa-server', color: '#00A651', url: 'https://www.terabyteshop.com.br' }
  ],
  site: {
    hero: {
      badge: 'Catálogo Premium 2026',
      titleBefore: 'Equipamentos Táticos para Quem Leva',
      titleHighlight: 'Segurança',
      titleAfter: 'a Sério',
      subtitle: 'O catálogo inteligente que conecta profissionais de segurança e entusiastas táticos aos melhores produtos nos marketplaces parceiros. Autoridade, qualidade e confiança.',
      stats: [
        { count: 0, suffix: '', label: 'Produtos' },
        { count: 22, suffix: '', label: 'Categorias' },
        { count: 10, suffix: '', label: 'Marketplaces' },
        { count: 0, suffix: '', label: 'Clientes' }
      ]
    },
    sections: {
      categoriesTitle: 'Categorias',
      categoriesSubtitle: 'Explore nosso arsenal completo de equipamentos táticos organizados por categoria.',
      productsTitle: 'Produtos em Destaque',
      productsSubtitle: 'Os melhores equipamentos táticos selecionados para profissionais e entusiastas.',
      partnersTitle: 'Marketplaces Parceiros',
      partnersSubtitle: 'Compre com segurança nos maiores marketplaces do Brasil e do mundo.',
      ctaTitle: 'Pronto para Equipar sua Missão?',
      ctaSubtitle: 'Cadastre-se gratuitamente e receba alertas de promoções exclusivas nos melhores marketplaces.'
    },
    contact: {
      email: 'contato@tacticalshop.com.br',
      whatsapp: '(11) 99999-9999',
      whatsappLink: 'https://wa.me/5511999999999',
      hours: 'Seg-Sex: 9h às 18h'
    },
    social: {
      instagram: '#', facebook: '#', youtube: '#', tiktok: '#'
    },
    seo: {
      title: 'TACTICAL SHOP — Equipamentos Táticos Premium | Catálogo Oficial',
      description: 'Catálogo premium de equipamentos táticos para policiais, militares, CACs e entusiastas.',
      keywords: 'equipamentos táticos, colete tático, lanterna tática, mochila tática'
    }
  }
};

let cache = null;

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function withoutDemoProducts(products = []) {
  return products.filter(p => !DEMO_PRODUCT_IDS.has(Number(p.id)));
}

function syncHeroProductStat(data) {
  const count = data.products?.length || 0;
  if (data.site?.hero?.stats?.[0]) {
    data.site.hero.stats[0].count = count;
    data.site.hero.stats[0].suffix = count > 0 ? '+' : '';
  }
}

export function loadStore() {
  if (cache) return cache;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      cache = { ...deepClone(DEFAULTS), ...JSON.parse(saved) };
      const cleaned = withoutDemoProducts(cache.products);
      if (cleaned.length !== (cache.products?.length || 0)) {
        cache.products = cleaned;
        syncHeroProductStat(cache);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
      }
      return cache;
    }
  } catch { /* fallback */ }
  cache = deepClone(DEFAULTS);
  return cache;
}

export function purgeDemoProducts() {
  const data = loadStore();
  const cleaned = withoutDemoProducts(data.products);
  if (cleaned.length === (data.products?.length || 0)) return data;
  data.products = cleaned;
  syncHeroProductStat(data);
  cache = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('ts-data-updated'));
  return data;
}

export function saveStore(partial) {
  const data = loadStore();
  Object.assign(data, partial);
  if (partial.products) syncHeroProductStat(data);
  cache = data;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('ts-data-updated'));
  return data;
}

export function resetStore() {
  cache = deepClone(DEFAULTS);
  localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent('ts-data-updated'));
  return cache;
}

export function getProducts() { return loadStore().products; }
export function setProducts(products) { return saveStore({ products }); }

export function getCategories() { return loadStore().categories; }
export function setCategories(categories) { return saveStore({ categories }); }

export function getMarketplaces() { return loadStore().marketplaces; }
export function setMarketplaces(marketplaces) { return saveStore({ marketplaces }); }

export function getSiteSettings() { return loadStore().site; }
export function setSiteSettings(site) { return saveStore({ site }); }

export function getMarketplace(id) {
  return getMarketplaces().find(m => m.id === id);
}

export function getCategory(id) {
  return getCategories().find(c => c.id === id);
}

export function getProductCountByCategory(categoryId) {
  return getProducts().filter(p => p.category === categoryId).length;
}

export function getProductsBySection(section) {
  return section === 'todos' ? getProducts() : getProducts().filter(p => p.section === section);
}

export function slugify(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export { DEFAULTS, STORAGE_KEY };
