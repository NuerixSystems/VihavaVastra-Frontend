import { CRM, EXCLUDED_CATEGORY_SLUGS, HIDDEN_TAGS } from '../config';
import { api } from './api';

let products = [];
let categories = [];

const slugify = (value) => String(value || 'all-products')
  .toLowerCase().trim().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'all-products';

export const imageUrl = (path) => {
  if (!path) return '';
  const value = String(path).trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('data:')) return value;
  const root = String(CRM.mediaUrl || '').replace(/\/+$/, '');
  if (!root) return value;
  return `${root}${value.startsWith('/') ? '' : '/'}${value}`;
};

const excluded = new Set(EXCLUDED_CATEGORY_SLUGS.map((x) => String(x).toLowerCase()));
const hiddenTags = new Set(HIDDEN_TAGS.map((x) => String(x).toLowerCase()));

export function setCatalog(data) {
  const rawProducts = Array.isArray(data?.products) ? data.products : [];
  const rawCategories = Array.isArray(data?.categories) ? data.categories : [];
  const categoryMap = new Map(rawCategories.map((c) => [String(c.id), {
    id: String(c.id),
    categoryId: Number(c.id),
    name: c.name,
    slug: c.slug,
    image: '',
  }]));

  products = rawProducts.map((p) => {
    const category = categoryMap.get(String(p.category_id));
    const categoryName = category?.name || 'All Products';
    const categorySlug = category?.slug || slugify(categoryName);
    const image = imageUrl(p.image);
    const tag = p.tag && !hiddenTags.has(String(p.tag).toLowerCase()) ? p.tag : null;
    return {
      ...p,
      id: String(p.slug),
      productId: Number(p.id),
      slug: String(p.slug),
      name: p.name,
      description: p.description || '',
      price: Number(p.price || 0),
      sku: p.sku || '',
      stock_quantity: Number(p.stock_quantity ?? p.available_stock ?? 0),
      image,
      categoryId: p.category_id == null ? null : Number(p.category_id),
      categoryName,
      categorySlug,
      tag,
      designs: Array.isArray(p.designs) ? p.designs : [],
      isNew: false,
      bestSeller: false,
      featured: false,
    };
  }).filter((p) => !excluded.has(p.categorySlug));

  categories = [...categoryMap.values()].map((c) => {
    const items = products.filter((p) => p.categorySlug === c.slug);
    return { ...c, image: items.find((p) => p.image)?.image || '', count: items.length,
      minPrice: items.length ? Math.min(...items.map((p) => p.price)) : 0,
      maxPrice: items.length ? Math.max(...items.map((p) => p.price)) : 0 };
  });

  const uncategorized = products.filter((p) => !categoryMap.has(String(p.categoryId)));
  if (uncategorized.length) {
    categories.push({
      id: 'all-products', categoryId: null, name: 'All Products', slug: 'all-products',
      image: uncategorized.find((p) => p.image)?.image || '', count: uncategorized.length,
      minPrice: Math.min(...uncategorized.map((p) => p.price)),
      maxPrice: Math.max(...uncategorized.map((p) => p.price)),
    });
  }
}

export async function hydrateCatalog({ timeoutMs = 60000 } = {}) {
  const [categories, products] = await Promise.all([
    api('/categories', { timeoutMs }),
    api('/products', { timeoutMs }),
  ]);
  if (!Array.isArray(products) || !Array.isArray(categories)) {
    throw new Error('Vihana catalogue response is missing products[] or categories[].');
  }
  setCatalog({ products, categories });
}

export async function getProductGallery(productId) {
  const product = getProductById(productId);
  if (!product) throw new Error('Product not found in the catalogue.');
  return product.image ? [product.image] : [];
}

export const getCategories = () => categories;
export const getCategory = (slug) => categories.find((c) => c.slug === slug) || null;
export const getProductById = (id) => products.find((p) => String(p.id) === String(id)) || null;
export const getProductBySlug = (slug) => getProductById(slug);
export const getRelatedProducts = (product, limit = 4) => products.filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id).slice(0, limit);
export const getOtherProducts = (product) => products.filter((p) => p.id !== product.id);
export const getFeaturedProducts = (limit = 8) => products.filter((p) => p.featured).slice(0, limit);
export const getTrendingProducts = (limit = 8) => products.slice(0, limit);
export const getPriceBounds = () => products.length ? { min: Math.min(...products.map((p) => p.price)), max: Math.max(...products.map((p) => p.price)) } : null;

const normalizeSearch = (value) => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

function matchesSearch(product, query) {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeSearch([
    product.name, product.description, product.categoryName,
    product.categorySlug, product.sku, product.tag,
  ].join(' '));
  return terms.every((term) => haystack.includes(term));
}

export function getProducts({ categorySlug, categorySlugs, query, collection, sort, minPrice, maxPrice } = {}) {
  let list = [...products];
  if (categorySlug) list = list.filter((p) => p.categorySlug === categorySlug);
  if (categorySlugs?.length) list = list.filter((p) => categorySlugs.includes(p.categorySlug));
  if (Number.isFinite(minPrice)) list = list.filter((p) => p.price >= minPrice);
  if (Number.isFinite(maxPrice)) list = list.filter((p) => p.price <= maxPrice);
  if (collection === 'new') list = list.filter((p) => p.isNew);
  if (collection === 'best') list = list.filter((p) => p.bestSeller);
  if (query) list = list.filter((product) => matchesSearch(product, query));
  if (sort === 'price-asc') list.sort((a,b) => a.price-b.price);
  if (sort === 'price-desc') list.sort((a,b) => b.price-a.price);
  if (sort === 'name-asc') list.sort((a,b) => a.name.localeCompare(b.name));
  return list;
}

export function searchSuggestions(query, limit = 5) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { categories: [], products: [] };
  const matchedCategories = categories.filter((category) =>
    normalizeSearch(category.name).includes(normalizeSearch(q))
  ).slice(0, limit);
  const matchedProducts = products.filter((product) =>
    matchesSearch(product, q)
  ).slice(0, limit);
  return {
    categories: matchedCategories,
    products: matchedProducts,
  };
}
