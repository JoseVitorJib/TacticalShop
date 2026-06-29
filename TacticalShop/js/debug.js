/**
 * TACTICAL SHOP — Debug & Test Suite
 */
import { getProducts, getCategories, getMarketplaces, getSiteSettings, loadStore } from './store.js';
import { formatPrice } from './config.js';
import { filterBySection } from './search.js';

export async function runDebugTests() {
  const results = [];
  const onSite = !!document.getElementById('products-grid');

  const test = async (name, fn) => {
    try {
      const result = await fn();
      const pass = result === true || (result && result.pass !== false);
      const detail = typeof result === 'object' && result.detail ? result.detail : (pass ? 'OK' : String(result));
      results.push({ name, pass: !!pass, detail });
    } catch (e) {
      results.push({ name, pass: false, detail: e.message });
    }
  };

  await test('Store carrega dados', async () => {
    const store = loadStore();
    return store?.products?.length ? true : { pass: false, detail: 'Store vazio' };
  });

  await test('Produtos disponíveis', async () => {
    const n = getProducts().length;
    return n > 0 ? { pass: true, detail: `${n} produtos` } : { pass: false, detail: 'Nenhum produto' };
  });

  await test('Categorias disponíveis', async () => {
    const n = getCategories().length;
    return n > 0 ? { pass: true, detail: `${n} categorias` } : { pass: false, detail: 'Nenhuma categoria' };
  });

  await test('Marketplaces disponíveis', async () => {
    const n = getMarketplaces().length;
    return n > 0 ? { pass: true, detail: `${n} marketplaces` } : { pass: false, detail: 'Nenhum marketplace' };
  });

  await test('Configurações do site', async () => {
    return getSiteSettings()?.hero?.titleBefore ? true : { pass: false, detail: 'Hero não configurado' };
  });

  await test('formatPrice()', async () => {
    const p = formatPrice(99.9);
    return p.includes('99') ? { pass: true, detail: p } : { pass: false, detail: p };
  });

  await test('localStorage acessível', async () => {
    localStorage.setItem('ts_debug_test', '1');
    const ok = localStorage.getItem('ts_debug_test') === '1';
    localStorage.removeItem('ts_debug_test');
    return ok ? true : { pass: false, detail: 'Bloqueado' };
  });

  if (onSite) {
  await test('DOM: Header', async () => document.getElementById('site-header') ? true : { pass: false, detail: 'Ausente' });
  await test('DOM: Hero', async () => document.querySelector('.hero') ? true : { pass: false, detail: 'Ausente' });
  await test('DOM: Grid produtos', async () => document.getElementById('products-grid') ? true : { pass: false, detail: 'Ausente' });
  await test('DOM: Grid categorias', async () => document.getElementById('categories-grid') ? true : { pass: false, detail: 'Ausente' });
  await test('DOM: Busca', async () => document.getElementById('search-input') ? true : { pass: false, detail: 'Ausente' });
  await test('DOM: Formulário cadastro', async () => document.getElementById('registration-form') ? true : { pass: false, detail: 'Ausente' });

  await test('CPF removido do cadastro', async () => {
    return !document.getElementById('cpf') ? true : { pass: false, detail: 'Campo CPF ainda existe' };
  });

  await test('Produtos renderizados', async () => {
    const n = document.getElementById('products-grid')?.querySelectorAll('.product-card').length || 0;
    return n > 0 ? { pass: true, detail: `${n} cards` } : { pass: false, detail: 'Nenhum card' };
  });

  await test('Categorias renderizadas', async () => {
    const n = document.getElementById('categories-grid')?.children.length || 0;
    return n > 0 ? { pass: true, detail: `${n} cards` } : { pass: false, detail: 'Vazio' };
  });

  await test('Filtros populados', async () => {
    const opts = document.getElementById('filter-category')?.options.length || 0;
    return opts > 1 ? { pass: true, detail: `${opts - 1} no filtro` } : { pass: false, detail: 'Filtro vazio' };
  });

  await test('Filtro por seção', async () => {
    filterBySection('promocoes');
    const n = document.getElementById('products-grid')?.querySelectorAll('.product-card').length || 0;
    filterBySection('todos');
    return n > 0 ? { pass: true, detail: `${n} promoções` } : { pass: false, detail: 'Falhou' };
  });

  await test('Busca por texto', async () => {
    const input = document.getElementById('search-input');
    if (!input) return { pass: false, detail: 'Input ausente' };
    input.value = 'lanterna';
    input.dispatchEvent(new Event('input'));
    await new Promise(r => setTimeout(r, 350));
    const n = document.getElementById('products-grid')?.querySelectorAll('.product-card').length || 0;
    input.value = '';
    input.dispatchEvent(new Event('input'));
    return n >= 1 ? { pass: true, detail: `${n} resultado(s)` } : { pass: false, detail: 'Sem resultado' };
  });

  await test('Marketplaces renderizados', async () => {
    const n = document.getElementById('marketplaces-grid')?.children.length || 0;
    return n > 0 ? { pass: true, detail: `${n} parceiros` } : { pass: false, detail: 'Vazio' };
  });

  await test('GSAP carregado', async () => typeof gsap !== 'undefined' ? true : { pass: false, detail: 'Não carregado' });
  await test('Bootstrap carregado', async () => typeof bootstrap !== 'undefined' ? true : { pass: false, detail: 'Não carregado' });
  await test('Three.js carregado', async () => typeof THREE !== 'undefined' ? true : { pass: false, detail: 'Não carregado' });
  } else {
    await test('Contexto Admin', async () => ({ pass: true, detail: 'Testes de DOM executados na landing (?debug=1)' }));
  }

  const passed = results.filter(r => r.pass).length;
  const summary = { total: results.length, passed, failed: results.length - passed, allPass: passed === results.length };

  console.log(`%c DEBUG %c ${passed}/${results.length} OK `,
    'background:#39FF14;color:#050505;font-weight:bold;padding:4px 8px;',
    summary.allPass ? 'background:#39FF14;color:#050505;padding:4px 8px;' : 'background:#FF6B2C;color:#fff;padding:4px 8px;');
  console.table(results);

  return { summary, tests: results };
}

export function renderDebugPanel(container) {
  if (!container) return;
  container.innerHTML = '<p style="color:var(--text-muted)">Executando testes...</p>';
  runDebugTests().then(({ summary, tests }) => {
    container.innerHTML = `
      <div class="debug-summary ${summary.allPass ? 'pass' : 'fail'}">
        <i class="fa-solid fa-${summary.allPass ? 'circle-check' : 'triangle-exclamation'}"></i>
        <strong>${summary.passed}/${summary.total}</strong> testes aprovados
      </div>
      <table class="admin-table debug-table">
        <thead><tr><th>Teste</th><th>Status</th><th>Detalhe</th></tr></thead>
        <tbody>${tests.map(t => `
          <tr>
            <td>${t.name}</td>
            <td><span class="debug-status ${t.pass ? 'ok' : 'err'}">${t.pass ? 'PASS' : 'FAIL'}</span></td>
            <td>${t.detail}</td>
          </tr>`).join('')}</tbody>
      </table>`;
  });
}
