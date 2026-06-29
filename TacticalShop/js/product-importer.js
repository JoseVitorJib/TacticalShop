/**
 * TACTICAL SHOP — Importação de produto por link de afiliado
 */

const API_URL = '../api/fetch-product.php';

export function initProductImporter() {
  const btn = document.getElementById('btn-import-link');
  const input = document.getElementById('affiliate-link');
  const preview = document.getElementById('import-preview');
  const status = document.getElementById('import-status');

  if (!btn || !input) return;

  btn.addEventListener('click', () => importFromAffiliateLink(input.value.trim()));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      importFromAffiliateLink(input.value.trim());
    }
  });
}

export async function importFromAffiliateLink(url) {
  const btn = document.getElementById('btn-import-link');
  const preview = document.getElementById('import-preview');
  const status = document.getElementById('import-status');

  if (!url) {
    showImportStatus('error', 'Cole o link de afiliado do produto.');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Importando...';
  showImportStatus('loading', 'Buscando informações reais do marketplace...');
  preview?.classList.remove('show');

  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || 'Falha ao importar produto.');
    }

    fillProductForm(data);
    showImportPreview(data);
    showImportStatus('success', `Produto importado de ${formatMarketplace(data.marketplace)}. Revise os dados e salve.`);

  } catch (err) {
    showImportStatus('error', err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Importar Dados do Link';
  }
}

function fillProductForm(data) {
  setVal('affiliate-link', data.link || '');
  setVal('admin-link', data.link || '');
  setVal('admin-name', data.name || '');
  setVal('admin-brand', data.brand || guessBrand(data.name));
  setVal('admin-description', data.description || '');
  setVal('admin-image', data.image || '');

  if (data.price) setVal('admin-price', data.price);
  if (data.oldPrice && data.oldPrice > (data.price || 0)) setVal('admin-old-price', data.oldPrice);
  if (data.rating) setVal('admin-rating', data.rating);
  if (data.reviews) setVal('admin-reviews', data.reviews);

  const mpSelect = document.getElementById('admin-marketplace');
  if (mpSelect && data.marketplace && data.marketplace !== 'unknown') {
    const exists = [...mpSelect.options].some(o => o.value === data.marketplace);
    if (exists) mpSelect.value = data.marketplace;
  }

  if (data.oldPrice && data.price && data.oldPrice > data.price) {
    setVal('admin-badge', 'sale');
  }
}

function showImportPreview(data) {
  const preview = document.getElementById('import-preview');
  if (!preview) return;

  const priceFmt = data.price
    ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.price)
    : '—';

  preview.innerHTML = `
    <div class="import-preview-card">
      ${data.image ? `<img src="${esc(data.image)}" alt="" class="import-preview-img" onerror="this.style.display='none'">` : ''}
      <div class="import-preview-info">
        <span class="import-preview-mp">${formatMarketplace(data.marketplace)}</span>
        <h4>${esc(data.name)}</h4>
        ${data.brand ? `<p class="import-preview-brand">${esc(data.brand)}</p>` : ''}
        <p class="import-preview-price">${priceFmt}</p>
        ${data.description ? `<p class="import-preview-desc">${esc(data.description.slice(0, 180))}...</p>` : ''}
      </div>
    </div>`;
  preview.classList.add('show');
}

function showImportStatus(type, message) {
  const status = document.getElementById('import-status');
  if (!status) return;
  status.className = `import-status ${type}`;
  status.innerHTML = `<i class="fa-solid fa-${type === 'success' ? 'circle-check' : type === 'error' ? 'circle-xmark' : 'spinner fa-spin'}"></i> ${esc(message)}`;
}

function formatMarketplace(id) {
  const names = {
    amazon: 'Amazon', mercadolivre: 'Mercado Livre', shopee: 'Shopee',
    aliexpress: 'AliExpress', magalu: 'Magazine Luiza', americanas: 'Americanas',
    casasbahia: 'Casas Bahia', kabum: 'Kabum', pichau: 'Pichau', terabyte: 'Terabyte', unknown: 'Marketplace'
  };
  return names[id] || id;
}

function guessBrand(name) {
  if (!name) return '';
  const parts = name.split(' ');
  return parts.length > 1 ? parts[0] : '';
}

function setVal(id, value) {
  const el = document.getElementById(id);
  if (el && value !== undefined && value !== null) el.value = value;
}

function esc(str) {
  const d = document.createElement('div');
  d.textContent = str;
  return d.innerHTML;
}
