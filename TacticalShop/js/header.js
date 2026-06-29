/**
 * TACTICAL SHOP — Header & Navigation
 */
import { navigateToView } from './navigation.js';
import { showFavoritesPanel } from './products.js';

function closeNavMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');
  menuToggle?.classList.remove('active');
  siteNav?.classList.remove('open');
  siteNav?.setAttribute('aria-hidden', 'true');
  menuToggle?.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('nav-open');
}

function openNavMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');
  menuToggle?.classList.add('active');
  siteNav?.classList.add('open');
  siteNav?.setAttribute('aria-hidden', 'false');
  menuToggle?.setAttribute('aria-expanded', 'true');
  document.body.classList.add('nav-open');
}

function closeOverlay(overlay) {
  overlay?.classList.remove('active');
  overlay?.setAttribute('aria-hidden', 'true');
}

function openOverlay(overlay) {
  overlay?.classList.add('active');
  overlay?.setAttribute('aria-hidden', 'false');
}

export function initHeader() {
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');
  const searchToggle = document.getElementById('search-toggle');
  const searchOverlay = document.getElementById('search-overlay');
  const searchClose = document.getElementById('search-close');
  const favoritesToggle = document.getElementById('favorites-toggle');
  const cartToggle = document.getElementById('cart-toggle');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartClose = document.getElementById('cart-close');

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.remove('transparent');
      header.classList.add('solid');
    } else {
      header.classList.add('transparent');
      header.classList.remove('solid');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  menuToggle?.addEventListener('click', () => {
    if (siteNav?.classList.contains('open')) {
      closeNavMenu();
    } else {
      closeOverlay(searchOverlay);
      closeOverlay(cartOverlay);
      openNavMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeNavMenu();
      closeOverlay(searchOverlay);
      closeOverlay(cartOverlay);
    }
  });

  searchToggle?.addEventListener('click', () => {
    closeNavMenu();
    closeOverlay(cartOverlay);
    openOverlay(searchOverlay);
    searchOverlay?.querySelector('input')?.focus();
  });

  searchClose?.addEventListener('click', () => closeOverlay(searchOverlay));

  searchOverlay?.addEventListener('click', (e) => {
    if (e.target === searchOverlay) closeOverlay(searchOverlay);
  });

  favoritesToggle?.addEventListener('click', () => {
    closeNavMenu();
    closeOverlay(searchOverlay);
    closeOverlay(cartOverlay);
    navigateToView('produtos');
    showFavoritesPanel();
  });

  cartToggle?.addEventListener('click', () => {
    closeNavMenu();
    closeOverlay(searchOverlay);
    openOverlay(cartOverlay);
  });

  cartClose?.addEventListener('click', () => closeOverlay(cartOverlay));

  cartOverlay?.addEventListener('click', (e) => {
    if (e.target === cartOverlay) closeOverlay(cartOverlay);
  });

  document.getElementById('cart-go-products')?.addEventListener('click', () => {
    closeOverlay(cartOverlay);
    navigateToView('produtos');
  });

  document.addEventListener('ts-view-change', () => {
    closeNavMenu();
    closeOverlay(searchOverlay);
    closeOverlay(cartOverlay);
  });
}
