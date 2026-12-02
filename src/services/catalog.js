import { CRM, EXCLUDED_CATEGORY_SLUGS, HIDDEN_TAGS } from '../config';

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
  const categoryMap = new Map(rawCategories.map((c) => [String(c.category_id), {
    id: String(c.category_id),
    categoryId: Number(c.category_id),
    name: c.category_name || 'Collection',
    slug: slugify(c.category_name),
    image: '',
  }]));

  products = rawProducts.map((p) => {
    const category = categoryMap.get(String(p.category_id));
    const categoryName = p.category_name || category?.name || 'All Products';
    const categorySlug = category?.slug || slugify(categoryName);
    const image = imageUrl(p.image_url || p.product_image);
    const tag = p.tag && !hiddenTags.has(String(p.tag).toLowerCase()) ? p.tag : null;
    return {
      ...p,
      id: String(p.product_id),
      productId: Number(p.product_id),
      slug: String(p.product_id),
      name: p.product_name || 'Product',
      description: p.description || '',
      price: Number(p.price || 0),
      sku: p.sku || '',
      stock_quantity: Number(p.stock_quantity ?? p.available_stock ?? 0),
      image,
      categoryId: p.category_id == null ? null : Number(p.category_id),
      categoryName,
      categorySlug,
      tag,
      designs: [],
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
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${CRM.apiUrl}/catalog`, {
      headers: { Accept: 'application/json' }, signal: controller.signal, cache: 'no-store',
    });
    const raw = await response.text();
    let data;
    try { data = raw ? JSON.parse(raw) : null; } catch { throw new Error('Vihana catalogue API returned invalid JSON.'); }
    if (!response.ok) throw new Error(data?.detail || `Catalogue request failed (${response.status}).`);
    if (!data || !Array.isArray(data.products) || !Array.isArray(data.categories)) {
      throw new Error('Vihana catalogue response is missing products[] or categories[].');
    }
    setCatalog(data);
    return true;
  } catch (error) {
    console.error('Could not load Vihana catalogue:', error);
    return false;
  } finally { clearTimeout(timer); }
}

export async function getProductGallery(productId) {
  if (!productId) return [];
  try {
    const response = await fetch(`${CRM.apiUrl}/products/${encodeURIComponent(productId)}/gallery`, { headers: { Accept: 'application/json' } });
    if (!response.ok) return [];
    const data = await response.json();
    return (Array.isArray(data?.images) ? data.images : [])
      .map((item) => imageUrl(typeof item === 'string' ? item : item?.image_url || item?.url))
      .filter(Boolean);
  } catch { return []; }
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

export function getProducts({ categorySlug, categorySlugs, query, collection, sort, minPrice, maxPrice } = {}) {
  let list = [...products];
  if (categorySlug) list = list.filter((p) => p.categorySlug === categorySlug);
  if (categorySlugs?.length) list = list.filter((p) => categorySlugs.includes(p.categorySlug));
  if (Number.isFinite(minPrice)) list = list.filter((p) => p.price >= minPrice);
  if (Number.isFinite(maxPrice)) list = list.filter((p) => p.price <= maxPrice);
  if (collection === 'new') list = list.filter((p) => p.isNew);
  if (collection === 'best') list = list.filter((p) => p.bestSeller);
  const q = String(query || '').trim().toLowerCase();
  if (q) list = list.filter((p) => [p.name, p.description, p.categoryName, p.sku].some((v) => String(v || '').toLowerCase().includes(q)));
  if (sort === 'price-asc') list.sort((a,b) => a.price-b.price);
  if (sort === 'price-desc') list.sort((a,b) => b.price-a.price);
  if (sort === 'name-asc') list.sort((a,b) => a.name.localeCompare(b.name));
  return list;
}

export function searchSuggestions(query, limit = 5) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { categories: [], products: [] };
  return {
    categories: categories.filter((c) => c.name.toLowerCase().includes(q)).slice(0, limit),
    products: products.filter((p) => p.name.toLowerCase().includes(q)).slice(0, limit),
  };
}
