/**
 * TACTICAL SHOP — Config helpers
 */
import {
  getProducts, getCategories, getMarketplaces, getSiteSettings,
  getMarketplace, getCategory, getProductCountByCategory, getProductsBySection
} from './store.js';

export const CONFIG = {
  siteName: 'TACTICAL SHOP',
  siteUrl: 'http://localhost:8081/TacticalShop',
  version: '1.1.0'
};

export { getProducts, getCategories, getMarketplaces, getSiteSettings };
export { getMarketplace, getCategory, getProductCountByCategory, getProductsBySection };

export const formatPrice = (value) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

// Compat aliases
export const PRODUCTS = getProducts;
export const CATEGORIES = getCategories;
export const MARKETPLACES = getMarketplaces;
