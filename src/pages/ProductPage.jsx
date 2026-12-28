import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import RecommendedProducts from '../components/RecommendedProducts';
import ReviewsSection from '../components/ReviewsSection';
import SafeImage from '../components/SafeImage';
import { HeartIcon } from '../components/Icons';
import { BRAND } from '../config';
import { useStore } from '../context/StoreContext';
import { useUI } from '../context/UIContext';
import { useAddToCart } from '../hooks/useAddToCart';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  getCategory,
  getOtherProducts,
  getProductBySlug,
  getProductGallery,
} from '../services/catalog';
import { getAddresses, setDefaultAddress } from '../services/address';
import { getSession } from '../services/auth';
import { formatPrice } from '../utils/format';
import NotFound from './NotFound';
import './ProductPage.css';
import { trackMetaEvent } from '../utils/metaPixel';

function sanitizeDescriptionHtml(input) {
  if (!input || typeof input !== 'string') return '';

  const parser = new DOMParser();
  let doc = parser.parseFromString(input, 'text/html');

  for (let i = 0; i < 3; i += 1) {
    const decodedText = doc.body.textContent || '';
    if (!/<\/?[a-z][\s\S]*>/i.test(decodedText)) break;
    const decodedDoc = parser.parseFromString(decodedText, 'text/html');
    if (decodedDoc.body.innerHTML === doc.body.innerHTML) break;
    doc = decodedDoc;
  }

  const allowedTags = new Set([
    'P', 'BR', 'STRONG', 'B', 'EM', 'I', 'U',
    'UL', 'OL', 'LI',
    'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'BLOCKQUOTE', 'A', 'SPAN', 'DIV',
  ]);

  const blockedTags = new Set([
    'SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED',
    'SVG', 'MATH', 'FORM', 'INPUT', 'BUTTON',
    'VIDEO', 'AUDIO', 'TEMPLATE',
  ]);

  const allowedStyles = new Set([
    'color', 'background-color', 'font-size',
    'font-family', 'font-weight', 'font-style',
    'text-decoration', 'text-align',
  ]);

  function cleanChildren(parent) {
    for (const node of [...parent.childNodes]) {
      if (node.nodeType !== Node.ELEMENT_NODE) continue;

      const tag = node.tagName;

      if (blockedTags.has(tag)) {
        node.remove();
        continue;
      }

      if (!allowedTags.has(tag)) {
        node.replaceWith(...node.childNodes);
        continue;
      }

      const originalStyle = node.getAttribute('style');
      const originalHref = tag === 'A' ? node.getAttribute('href') : null;

      for (const attr of [...node.attributes]) {
        node.removeAttribute(attr.name);
      }

      if (originalStyle) {
        const safeStyles = [];
        for (const declaration of originalStyle.split(';')) {
          const colon = declaration.indexOf(':');
          if (colon === -1) continue;
          const property = declaration.slice(0, colon).trim().toLowerCase();
          const value = declaration.slice(colon + 1).trim();

          if (
            allowedStyles.has(property) &&
            value &&
            !/url\s*\(|expression\s*\(|javascript:|[<>]/i.test(value)
          ) {
            safeStyles.push(`${property}: ${value}`);
          }
        }
        if (safeStyles.length) {
          node.setAttribute('style', safeStyles.join('; '));
        }
      }

      if (tag === 'A' && originalHref) {
        try {
          const url = new URL(originalHref, window.location.origin);
          if (['https:', 'http:', 'mailto:'].includes(url.protocol)) {
            node.setAttribute('href', url.href);
            if (url.protocol !== 'mailto:') {
              node.setAttribute('target', '_blank');
              node.setAttribute('rel', 'noopener noreferrer');
            }
          }
        } catch {
          // Ignore invalid links.
        }
      }

      cleanChildren(node);
    }
  }

  cleanChildren(doc.body);

  doc.body.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((heading) => {
    if (!heading.textContent.trim()) heading.remove();
  });

  return doc.body.innerHTML;
}


function stockOf(product) {
  const raw = product?.stock_quantity ?? product?.stockQuantity;
  const quantity = Number(raw ?? 0);

  return Number.isFinite(quantity)
    ? Math.max(0, Math.floor(quantity))
    : 0;
}

// API/database IDs can arrive as either strings or numbers.
// Normalize them before comparing selected options with variant rows.
function sameOptionId(left, right) {
  if (left === null || left === undefined || left === '' ||
      right === null || right === undefined || right === '') {
    return false;
  }
  return String(left) === String(right);
}

function unwrapOptionArray(payload, keys) {
  const queue = [payload];
  const visited = new Set();
  while (queue.length) {
    const candidate = queue.shift();
    if (Array.isArray(candidate)) return candidate;
    if (!candidate || typeof candidate !== 'object' || visited.has(candidate)) continue;
    visited.add(candidate);
    for (const key of keys) {
      if (Array.isArray(candidate[key])) return candidate[key];
    }
    ['data', 'result', 'results', 'options', 'payload'].forEach((key) => {
      if (candidate[key] && typeof candidate[key] === 'object') queue.push(candidate[key]);
    });
  }
  return [];
}

function optionsFromVariantRows(rows, type) {
  const idKeys = type === 'sizes'
    ? ['size_id', 'sizeId']
    : type === 'colors' ? ['color_id', 'colorId'] : ['fabric_id', 'fabricId'];
  const nameKeys = type === 'sizes'
    ? ['size_name', 'sizeName', 'size', 'size_label']
    : type === 'colors' ? ['color_name', 'colorName', 'color', 'color_label']
      : ['fabric_name', 'fabricName', 'fabric', 'fabric_label'];
  const seen = new Set();
  return rows.reduce((result, row) => {
    const id = idKeys.map((key) => row?.[key]).find((value) => value !== null && value !== undefined && value !== '');
    const name = nameKeys.map((key) => row?.[key]).find((value) => value !== null && value !== undefined && String(value).trim());
    if (id == null || name == null) return result;
    const key = String(id);
    if (seen.has(key)) return result;
    seen.add(key);
    result.push(type === 'sizes'
      ? { size_id: id, size_name: String(name) }
      : type === 'colors'
        ? { color_id: id, color_name: String(name) }
        : { fabric_id: id, fabric_name: String(name) });
    return result;
  }, []);
}


// Normalize Vihana storefront image paths to the media server's public folder.
// Supports:
//   products/55/220/file.jpg
//   /products/55/220/file.jpg
//   /image/images/Vihana/products/...
//   /images/Vihana/products/...
// Absolute URLs from other hosts are left unchanged.
function resolveStorefrontMediaUrl(path, mediaBase, productImage) {
  if (!path || typeof path !== 'string') return '';

  const value = path.trim();
  if (/^(data:|blob:)/i.test(value)) return value;

  const configuredBase = (mediaBase || '').replace(/\/+$/, '');
  let mediaOrigin = configuredBase;

  // Use the configured media host for relative paths. If it is not configured,
  // try the host from the product's existing absolute image URL.
  if (!mediaOrigin && productImage && /^https?:\/\//i.test(productImage)) {
    try {
      mediaOrigin = new URL(productImage).origin;
    } catch {
      // Fall through to the default media host.
    }
  }
  if (!mediaOrigin) mediaOrigin = 'https://image.nuerix.in';

  let pathname = value;
  let suffix = '';

  if (/^https?:\/\//i.test(value)) {
    let parsed;
    try {
      parsed = new URL(value);
    } catch {
      return value;
    }

    // Do not rewrite images hosted by an unrelated external provider.
    let configuredOrigin = '';
    try {
      configuredOrigin = new URL(mediaOrigin).origin;
    } catch {
      configuredOrigin = '';
    }
    if (configuredOrigin && parsed.origin !== configuredOrigin) return value;

    mediaOrigin = parsed.origin;
    pathname = parsed.pathname;
    suffix = `${parsed.search}${parsed.hash}`;
  } else {
    const suffixIndex = value.search(/[?#]/);
    if (suffixIndex >= 0) {
      pathname = value.slice(0, suffixIndex);
      suffix = value.slice(suffixIndex);
    }
  }

  pathname = pathname.replace(/^\/+/, '').replace(/\\/g, '/');

  // Remove the accidental legacy "/image/" prefix, if present.
  pathname = pathname.replace(/^image\/+/i, '');

  const lowerPath = pathname.toLowerCase();

  if (lowerPath.startsWith('images/vihana/')) {
    // Already has the correct Vihana media folder.
  } else if (lowerPath.startsWith('images/products/') ||
             lowerPath.startsWith('images/categories/')) {
    pathname = `images/Vihana/${pathname.slice('images/'.length)}`;
  } else if (lowerPath.startsWith('vihana/')) {
    pathname = `images/${pathname}`;
  } else if (lowerPath.startsWith('products/') ||
             lowerPath.startsWith('categories/')) {
    pathname = `images/Vihana/${pathname}`;
  } else if (lowerPath.startsWith('images/')) {
    // Preserve other already-rooted image paths.
  } else {
    pathname = `images/Vihana/${pathname}`;
  }

  return new URL(`${pathname}${suffix}`, `${mediaOrigin}/`).toString();
}

function ProductDetails({ product }) {
  const mediaBase = (import.meta.env.VITE_MEDIA_BASE || 'https://image.nuerix.in').trim().replace(/\/+$/, '');
  const resolveMediaUrl = (path) => resolveStorefrontMediaUrl(path, mediaBase, product?.image);

  const { toggleWishlist, isWishlisted, isAtMax, maxQty } = useStore();
  const { open, setCheckoutAddress } = useUI();
  const addToCart = useAddToCart();
  const navigate = useNavigate();

  const [galleryImages, setGalleryImages] = useState([]);
  const [selectedImage, setSelectedImage] = useState(() => resolveMediaUrl(product.image) || '');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [designId, setDesignId] = useState(null);
  const [designError, setDesignError] = useState(false);
  const [cartError, setCartError] = useState('');
  const [variantOptions, setVariantOptions] = useState({ colors: [], sizes: [], fabrics: [] });
  const [variants, setVariants] = useState([]);
  const [variantLoading, setVariantLoading] = useState(false);
  const [variantError, setVariantError] = useState('');
  const [selectedColorId, setSelectedColorId] = useState('');
  const [selectedSizeId, setSelectedSizeId] = useState('');
  const [selectedFabricId, setSelectedFabricId] = useState('');

  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  
  const session = getSession();
  const sessionToken = session?.token;

  // Storefront catalog endpoints are public and tenant-scoped. Do not call
  // the protected CRM /api/products/{numeric_id}/... endpoints from shoppers.
  const apiBase = (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_BACKEND_URL ||   '').replace(/\/api(\/.*)?$/, '').replace(/\/+$/, '');
  const storeSlug = import.meta.env.VITE_STORE_SLUG || 'vihana';
  const apiUrl = (path) => `${apiBase}${path}`;

  useEffect(() => {
    let active = true;
    const loadVariants = async () => {
      setVariantLoading(true);
      setVariantError('');
      try {
        const basePath = `/api/stores/${encodeURIComponent(storeSlug)}/products/${encodeURIComponent(product.slug)}`;
        const [optionsResponse, variantsResponse] = await Promise.all([
          fetch(apiUrl(`${basePath}/variant-options`), { headers: { Accept: 'application/json' } }),
          fetch(apiUrl(`${basePath}/variants`), { headers: { Accept: 'application/json' } }),
        ]);
        if (optionsResponse.status === 404 && variantsResponse.status === 404) {
          if (active) { setVariantOptions({ colors: [], sizes: [], fabrics: [] }); setVariants([]); }
          return;
        }
        if (!optionsResponse.ok || !variantsResponse.ok) {
          const details = await Promise.all([
            optionsResponse.clone().json().catch(() => ({})),
            variantsResponse.clone().json().catch(() => ({})),
          ]);
          throw new Error(`Storefront variant API failed (options ${optionsResponse.status}: ${details[0]?.detail || 'no detail'}; variants ${variantsResponse.status}: ${details[1]?.detail || 'no detail'}).`);
        }
        const [optionsPayload, variantsPayload] = await Promise.all([optionsResponse.json(), variantsResponse.json()]);
        if (!active) return;
        const rows = unwrapOptionArray(variantsPayload, ['variants', 'items', 'results', 'data']);
        const colorsFromApi = unwrapOptionArray(optionsPayload, ['colors', 'color_options', 'colorOptions']);
        const sizesFromApi = unwrapOptionArray(optionsPayload, ['sizes', 'size_options', 'sizeOptions']);
        const fabricsFromApi = unwrapOptionArray(optionsPayload, ['fabrics', 'fabric_options', 'fabricOptions']);
        // Some storefront API versions return size/color labels only on each
        // variant row. Derive the picker options from those rows as a fallback.
        setVariantOptions({
          colors: colorsFromApi.length ? colorsFromApi : optionsFromVariantRows(rows, 'colors'),
          sizes: sizesFromApi.length ? sizesFromApi : optionsFromVariantRows(rows, 'sizes'),
          fabrics: fabricsFromApi.length ? fabricsFromApi : optionsFromVariantRows(rows, 'fabrics'),
        });
        setVariants(rows.filter((row) => row && row.is_active !== false && row.isActive !== false).map((row) => ({
          ...row,
          variant_id: row.variant_id ?? row.id,
          image_path: row.image_path ?? row.image ?? '',
          image_paths: Array.isArray(row.image_paths)
            ? row.image_paths
            : Array.isArray(row.images)
              ? row.images
              : (row.image_path ?? row.image)
                ? [row.image_path ?? row.image]
                : [],
        })));
      } catch (error) {
        console.error('Failed to load public storefront variants:', error);
        if (active) setVariantError(error?.message || 'Variant choices could not be loaded. Please try again.');
      } finally {
        if (active) setVariantLoading(false);
      }
    };
    if (product?.slug) loadVariants();
    return () => { active = false; };
  }, [product.slug, storeSlug]);

  const hasVariants = variants.length > 0;

  // Use a variant only when the chosen attributes identify one combination.
  const selectedColorName = variantOptions.colors.find(
    (option) => sameOptionId(option.color_id, selectedColorId)
  )?.color_name;
  const selectedSizeName = variantOptions.sizes.find(
    (option) => sameOptionId(option.size_id, selectedSizeId)
  )?.size_name;
  const selectedFabricName = variantOptions.fabrics.find(
    (option) => sameOptionId(option.fabric_id, selectedFabricId)
  )?.fabric_name;

  const normalizeOptionName = (value) =>
    String(value ?? '').trim().toLowerCase();

  const matchingVariants = variants.filter((variant) => {
    const colorMatches = !selectedColorId || (selectedColorName && variant.color
      ? normalizeOptionName(variant.color) === normalizeOptionName(selectedColorName)
      : sameOptionId(variant.color_id ?? variant.colorId, selectedColorId));
    const sizeMatches = !selectedSizeId || (selectedSizeName && variant.size
      ? normalizeOptionName(variant.size) === normalizeOptionName(selectedSizeName)
      : sameOptionId(variant.size_id ?? variant.sizeId, selectedSizeId));
    const fabricMatches = !selectedFabricId || (selectedFabricName && variant.fabric
      ? normalizeOptionName(variant.fabric) === normalizeOptionName(selectedFabricName)
      : sameOptionId(variant.fabric_id ?? variant.fabricId, selectedFabricId));
    return colorMatches && sizeMatches && fabricMatches;
  });
  const selectedVariant = matchingVariants.length === 1 ? matchingVariants[0] : null;

  const variantStock = selectedVariant
    ? Math.max(0, Number(selectedVariant.stock ?? selectedVariant.stock_quantity ?? 0))
    : 0;

  const rawVariantPrice = selectedVariant?.price
    ?? selectedVariant?.unit_price
    ?? selectedVariant?.selling_price
    ?? selectedVariant?.sale_price;

  const parsedVariantPrice = rawVariantPrice == null
    ? null
    : Number(rawVariantPrice);

  const displayPrice = (
    parsedVariantPrice !== null && Number.isFinite(parsedVariantPrice)
  )
    ? parsedVariantPrice
    : product.price;

  // Meta Pixel: product detail viewed. Base Pixel and PageView are unchanged.
  useEffect(() => {
    if (!product?.id) return;
    trackMetaEvent('ViewContent', {
      content_ids: [String(product.id)],
      content_type: 'product',
      content_name: product.name || 'Product',
      value: Number(displayPrice) || 0,
      currency: 'INR',
    });
  }, [product?.id, product?.name, displayPrice]);

  // Build a strictly color-scoped gallery. Prefer the color NAME when the
  // variant row includes it (some storefront APIs expose a different ID shape
  // from variant-options); otherwise compare normalized color IDs. Never use
  // an unfiltered/global image list after a color has been selected.
  const selectedColorImages = selectedColorId
    ? [...new Map(variants
        .filter((variant) => {
          const rowColorName = variant.color_name ?? variant.colorName ??
            (typeof variant.color === 'string' ? variant.color : variant.color?.color_name ?? variant.color?.name);
          const rowColorId = variant.color_id ?? variant.colorId ??
            (typeof variant.color === 'object' ? variant.color.color_id ?? variant.color.id : undefined);

          if (selectedColorName && rowColorName) {
            return normalizeOptionName(rowColorName) === normalizeOptionName(selectedColorName);
          }
          return sameOptionId(rowColorId, selectedColorId);
        })
        .flatMap((variant) => {
          const rawPaths = Array.isArray(variant.color_images) ? variant.color_images
            : Array.isArray(variant.image_paths) ? variant.image_paths
            : Array.isArray(variant.images) ? variant.images
            : [variant.image_path ?? variant.image].filter(Boolean);

          // Image objects may also carry their own color ID. Reject any image
          // explicitly tagged for a different color.
          return rawPaths.filter((item) => {
            if (!item || typeof item !== 'object') return true;
            const imageColorId = item.color_id ?? item.colorId;
            const imageColorName = item.color_name ?? item.colorName ?? item.color;
            if (selectedColorName && imageColorName) {
              return normalizeOptionName(imageColorName) === normalizeOptionName(selectedColorName);
            }
            return imageColorId == null || sameOptionId(imageColorId, selectedColorId);
          }).map((item) => typeof item === 'string'
            ? item
            : item.image_path ?? item.image_url ?? item.url ?? item.path ?? '')
            .map(resolveMediaUrl).filter(Boolean);
        })
        .map((url) => {
          const parsed = new URL(url, window.location.origin);
          return [`${parsed.origin}${parsed.pathname}`.toLowerCase(), url];
        }))].map(([, url]) => url)
    : [];

  // Default gallery is used only before a color is selected. Once a color is
  // selected, the gallery is replaced exclusively with that color's images.
  useEffect(() => {
    let active = true;

    if (selectedColorId) {
      // The dedicated CRM color gallery is the source of truth. The public
      // storefront endpoint must expose these rows for the selected color;
      // variant rows alone may contain only one image per size combination.
      const loadSelectedColorGallery = async () => {
        try {
          const colorGalleryPath = `/api/stores/${encodeURIComponent(storeSlug)}/products/${encodeURIComponent(product.slug)}/colors/${encodeURIComponent(selectedColorId)}/images`;
          const response = await fetch(apiUrl(colorGalleryPath), {
            headers: { Accept: 'application/json' },
          });
          if (response.ok) {
            const payload = await response.json();
            const rows = Array.isArray(payload) ? payload
              : payload?.images ?? payload?.color_images ?? payload?.items ?? payload?.data ?? [];
            const paths = (Array.isArray(rows) ? rows : []).map((item) => {
              if (typeof item === 'string') return item;
              return item?.image_path ?? item?.image_url ?? item?.url ?? item?.path ?? '';
            }).filter(Boolean).map(resolveMediaUrl);
            const unique = [...new Map(paths.map((url) => {
              const parsed = new URL(url, window.location.origin);
              return [`${parsed.origin}${parsed.pathname}`.toLowerCase(), url];
            })).values()];
            if (active && unique.length) {
              setGalleryImages(unique);
              setSelectedImage(unique[0]);
              return;
            }
          }
        } catch (error) {
          console.warn('Could not load dedicated color gallery; using variant image data:', error);
        }
        if (active) {
          setGalleryImages(selectedColorImages);
          setSelectedImage(selectedColorImages[0] || '');
        }
      };
      loadSelectedColorGallery();
      return () => { active = false; };
    }

    const variantPhotos = variants.flatMap((variant) => {
      const paths = Array.isArray(variant.image_paths) && variant.image_paths.length
        ? variant.image_paths
        : [variant.image_path].filter(Boolean);
      return paths.map(resolveMediaUrl).filter(Boolean);
    });
    const uniqueVariantPhotos = [...new Map(variantPhotos.map((url) => {
      const parsed = new URL(url, window.location.origin);
      return [`${parsed.origin}${parsed.pathname}`.toLowerCase(), url];
    })).values()];

    if (uniqueVariantPhotos.length) {
      setGalleryImages(uniqueVariantPhotos);
      setSelectedImage(uniqueVariantPhotos[0]);
      return () => { active = false; };
    }

    getProductGallery(product.slug)
      .then((images) => {
        if (!active) return;
        const candidates = (images || []).filter((image) => typeof image === 'string' && image.trim());
        const fallbackImages = (candidates.length ? candidates : [product.image])
          .map(resolveMediaUrl)
          .filter(Boolean);
        const unique = [...new Map(fallbackImages.map((url) => {
          const parsed = new URL(url, window.location.origin);
          return [`${parsed.origin}${parsed.pathname}`.toLowerCase(), url];
        })).values()];
        setGalleryImages(unique);
        setSelectedImage(unique[0] || '');
      })
      .catch((error) => {
        console.error('Failed to load product gallery:', error);
        if (active) {
          const fallback = [resolveMediaUrl(product.image)].filter(Boolean);
          setGalleryImages(fallback);
          setSelectedImage(fallback[0] || '');
        }
      });

    return () => { active = false; };
  }, [variants, product.slug, product.image, mediaBase, apiBase, selectedColorId, selectedColorImages.join('|'), storeSlug]);

  useEffect(() => {
    if (sessionToken) {
      getAddresses()
        .then((data) => {
          setAddresses(data);
          const defaultAddr = data.find((a) => a.isDefault);
          if (defaultAddr) {
            setSelectedAddress(defaultAddr);
            setCheckoutAddress(defaultAddr);
          } else if (data.length > 0) {
            setSelectedAddress(data[0]);
            setCheckoutAddress(data[0]);
          }
        })
        .catch(() => setAddresses([]));
    }
  }, [sessionToken, setCheckoutAddress]);

  const handleSelectAddress = async (addr) => {
    try {
      await setDefaultAddress(addr.id);
      setSelectedAddress(addr);
      setShowAddressModal(false);
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: a.id === addr.id }))
      );
      setCheckoutAddress(addr); 
    } catch (error) {
      console.error('❌ Failed to select address:', error);
      alert('Failed to update address. Please try again.');
    }
  };

  const handleWishlistToggle = () => {
    if (!session && !wished) {
      open('login');
      return;
    }
    toggleWishlist(product.id);
  };

  const pickerRef = useRef(null);
  const closeButtonRef = useRef(null);

  const category = getCategory(product.categorySlug);
  const stock = hasVariants && selectedVariant ? variantStock : stockOf(product);
  const variantMustBeSelected = hasVariants && !selectedVariant;
  const outOfStock = hasVariants ? (selectedVariant ? variantStock === 0 : false) : stock === 0;
  const lowStock = stock > 0 && stock < 3;

  const needsDesign = (product.designs || []).length > 0;
  const wished = isWishlisted(product.id);
  const atMax = isAtMax(product.id, needsDesign ? designId : null);
  const others = getOtherProducts(product);

  const description = product.description || '';
  const hasHtml = /<\/?[a-z][\s\S]*>/i.test(description);
  const safeDescription = sanitizeDescriptionHtml(description);
  const whatsappNumber = String(BRAND.whatsapp || BRAND.phone || '').replace(/\D/g, '');
  const whatsappMessage = `Hi ${BRAND.name || 'Vihana Vastra'}, I am interested in ${product.name}. Please share more details.`;
  const whatsappUrl = whatsappNumber
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`
    : `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;

  const currentImageIndex = Math.max(
    0,
    galleryImages.indexOf(selectedImage)
  );

  const showImage = (index) => {
    if (!galleryImages.length) return;
    const nextIndex =
      (index + galleryImages.length) % galleryImages.length;
    setSelectedImage(galleryImages[nextIndex]);
  };

  const showPrevious = () => showImage(currentImageIndex - 1);
  const showNext = () => showImage(currentImageIndex + 1);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showImage(currentImageIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showImage(currentImageIndex + 1);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxOpen, currentImageIndex, galleryImages]);

  const add = async () => {
    if (outOfStock || atMax || variantMustBeSelected) return;

    setCartError('');
    // Third argument carries the chosen variant ID. The cart hook/API must accept
    // and persist this value for variant-level stock and order tracking.
    const result = await addToCart(product.id, designId, selectedVariant?.variant_id ?? selectedVariant?.id ?? null, 1);
    
    if (result?.reason === 'design-required') {
      setDesignError(true);
      pickerRef.current?.querySelector('input')?.focus();
      return;
    }

    if (result?.reason === 'login-required') {
      open('login');
      return;
    }

    if (result?.ok) {
      trackMetaEvent('AddToCart', {
        content_ids: [String(product.id)],
        content_type: 'product',
        content_name: product.name || 'Product',
        value: Number(displayPrice) || 0,
        currency: 'INR',
        contents: [{
          id: String(product.id),
          quantity: 1,
          item_price: Number(displayPrice) || 0,
        }],
      });
      return;
    }

    if (result?.reason !== 'login-required' && result?.reason !== 'design-required') {
      setCartError(result?.message || 'Could not add this item to your cart.');
    }
  };

  return (
    <div className="container">
      <section className="section product-page">
        <div className="product-page-layout">
          <div className="product-page-visual-column">
          <div className="product-page-gallery product-page-gallery--side-thumbs">
            <div className="product-page-media">
              <button
                type="button"
                className="product-main-image-trigger"
                onClick={() => setLightboxOpen(true)}
                aria-label={`Enlarge ${product.name} images`}
              >
                <SafeImage
                  src={selectedImage || resolveMediaUrl(product.image)}
                  alt={product.name}
                  label={product.name}
                  className="product-img"
                  loading="eager"
                />
                <span className="product-image-zoom-hint">
                  Click to enlarge
                </span>
              </button>

              <button
                type="button"
                className={`product-image-wishlist${wished ? ' is-on' : ''}`}
                onClick={handleWishlistToggle}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wished}
              >
                <HeartIcon size={21} fill={wished ? 'currentColor' : 'none'} />
              </button>

              {product.tag && !outOfStock && (
                <span className="product-badge">{product.tag}</span>
              )}

              {outOfStock && (
                <span className="product-page-stock-badge" role="status">
                  OUT OF STOCK
                </span>
              )}

              {lowStock && (
                <span className="product-page-stock-badge product-page-stock-badge--low" role="status">
                  Only {stock} left
                </span>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div
                className="product-gallery-thumbnails"
                aria-label="Product images"
              >
                {galleryImages.map((src, index) => (
                  <button
                    type="button"
                    key={src}
                    className={`product-gallery-thumbnail${
                      selectedImage === src ? ' is-selected' : ''
                    }`}
                    onClick={() => setSelectedImage(src)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === src}
                  >
                    <SafeImage
                      src={src}
                      alt={`${product.name} image ${index + 1}`}
                      label={product.name}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          </div>

          <div className="product-page-info">
            <div className="product-page-head">
              {category && <p className="product-cat">{category.name}</p>}

              <h1 className="product-page-title">{product.name}</h1>

              <p className="product-page-price">
                {formatPrice(displayPrice)}
                {product.compareAtPrice && (
                  <s>{formatPrice(product.compareAtPrice)}</s>
                )}
              </p>
            </div>

            {variantLoading && <p className="product-page-desc" role="status">Loading available options…</p>}
            {variantError && <p className="field-error" role="alert">{variantError}</p>}
            {hasVariants && (
              <section className="product-variant-picker" aria-label="Choose product options">
                {variantOptions.colors.length > 0 && (
                  <fieldset className="product-variant-fieldset">
                    <legend>Color</legend>
                    <div className="product-variant-options">
                      {variantOptions.colors.map((color) => (
                        <button key={color.color_id} type="button" className={`variant-choice${selectedColorId === String(color.color_id) ? ' is-selected' : ''}`}
                          onClick={() => { setSelectedColorId(String(color.color_id)); setSelectedSizeId(''); setSelectedFabricId(''); }}
                          aria-pressed={selectedColorId === String(color.color_id)}>
                          {color.color_name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {variantOptions.sizes.length > 0 && (
                  <fieldset className="product-variant-fieldset">
                    <legend>Size</legend>
                    <div className="product-variant-options">
                      {variantOptions.sizes.map((size) => (
                        <button key={size.size_id} type="button" className={`variant-choice variant-choice--size${selectedSizeId === String(size.size_id) ? ' is-selected' : ''}`}
                          onClick={() => { setSelectedSizeId(String(size.size_id)); setSelectedFabricId(''); }}
                          aria-pressed={selectedSizeId === String(size.size_id)}>
                          {size.size_name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {variantOptions.fabrics.length > 0 && (
                  <fieldset className="product-variant-fieldset">
                    <legend>Fabric</legend>
                    <div className="product-variant-options">
                      {variantOptions.fabrics.map((fabric) => (
                        <button key={fabric.fabric_id} type="button" className={`variant-choice${selectedFabricId === String(fabric.fabric_id) ? ' is-selected' : ''}`}
                          onClick={() => setSelectedFabricId(String(fabric.fabric_id))}
                          aria-pressed={selectedFabricId === String(fabric.fabric_id)}>
                          {fabric.fabric_name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
                {variantMustBeSelected && (
                  <p className="field-error product-variant-hint" role="status">
                    Please select {[
                      variantOptions.colors.length ? 'a color' : '',
                      variantOptions.sizes.length ? 'a size' : '',
                      variantOptions.fabrics.length ? 'a fabric' : '',
                    ].filter(Boolean).join(' and ')}.
                  </p>
                )}
                {selectedVariant && (
                  <p className="product-page-stock-note" role="status">
                    {variantStock > 0 ? `${variantStock} available` : 'This combination is out of stock'}
                    {selectedVariant.sku ? ` · SKU: ${selectedVariant.sku}` : ''}
                  </p>
                )}
              </section>
            )}

            {lowStock && (
              <p className="product-page-stock-note" role="status">
                Only {stock} left in stock
              </p>
            )}
            {outOfStock && (
              <p className="product-page-stock-note product-page-stock-note--out" role="status">
                This product is currently out of stock.
              </p>
            )}

            <div className="delivery-box">
              {sessionToken ? (
                <div className="delivery-box-inner">
                  <div className="delivery-icon">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#171717" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                      <circle cx="12" cy="10" r="3"></circle>
                    </svg>
                  </div>
                  <div className="delivery-info">
                    <span className="delivery-label">Deliver to:</span>
                    <span className="delivery-address">
                      {selectedAddress ? (
                        <>
                          <strong>{selectedAddress.name}</strong> {selectedAddress.addressLine}, {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                        </>
                      ) : (
                        'No address saved.'
                      )}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddressModal(true)}
                    className="delivery-change-btn"
                  >
                    {selectedAddress ? 'Change' : 'Add'} <span style={{ fontSize: '16px' }}>›</span>
                  </button>
                </div>
              ) : (
                <p className="delivery-text">
                  <button
                    type="button"
                    onClick={() => open('login')}
                    className="delivery-change"
                    style={{ background: 'none', border: 'none', padding: 0, textDecoration: 'underline', cursor: 'pointer', font: 'inherit', color: 'var(--burgundy)' }}
                  >
                    Login
                  </button>{' '}
                  to see delivery options
                </p>
              )}
            </div>



            {description.trim() && (
              <div className={`product-description-wrap${descriptionExpanded ? ' is-expanded' : ''}`}>
                {hasHtml ? (
                  <div
                    className="product-page-desc product-rich-description product-description-content"
                    dangerouslySetInnerHTML={{ __html: safeDescription }}
                  />
                ) : (
                  <p className="product-page-desc product-description-content">{description}</p>
                )}
                <button
                  type="button"
                  className="product-description-more"
                  onClick={() => setDescriptionExpanded((value) => !value)}
                  aria-expanded={descriptionExpanded}
                >
                  {descriptionExpanded ? 'Less' : 'More'}
                </button>
              </div>
            )}

            {needsDesign && (
              <fieldset
                className="design-picker"
                ref={pickerRef}
                aria-describedby={designError ? 'design-error' : undefined}
              >
                <legend>Choose a design</legend>

                <div className="design-options">
                  {product.designs.map((design) => (
                    <label
                      key={design.id}
                      className={`design-option ${
                        designId === design.id ? 'is-selected' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="design"
                        value={design.id}
                        checked={designId === design.id}
                        onChange={() => {
                          setDesignId(design.id);
                          setDesignError(false);
                        }}
                      />
                      <span>{design.label}</span>
                    </label>
                  ))}
                </div>

                {designError && (
                  <p className="field-error" id="design-error" role="alert">
                    Select a design to add this item to your cart.
                  </p>
                )}
              </fieldset>
            )}

            <div className="product-page-actions product-page-actions--purchase">
              <button
                type="button"
                className={`btn product-page-add${outOfStock ? ' product-page-add--out-of-stock' : ''}`}
                onClick={add}
                disabled={outOfStock || atMax || variantMustBeSelected || variantLoading}
                aria-disabled={outOfStock || atMax || variantMustBeSelected || variantLoading}
              >
                {outOfStock
                  ? 'Out of Stock'
                  : atMax
                    ? 'Maximum in cart'
                    : 'Add to Cart'}
              </button>

              <a
                className="btn product-page-whatsapp"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Enquire about ${product.name} on WhatsApp`}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.6 0 .3 5.3.3 11.8c0 2.1.6 4.1 1.6 5.9L.2 24l6.5-1.7a11.8 11.8 0 0 0 5.4 1.3h.1c6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6-3.5-8.3ZM12.2 21.6h-.1c-1.7 0-3.4-.5-4.9-1.3l-.4-.2-3.9 1 1-3.8-.3-.4a9.7 9.7 0 0 1-1.5-5.1c0-5.4 4.4-9.8 9.9-9.8 2.6 0 5.1 1 7 2.9a9.8 9.8 0 0 1 2.9 7c0 5.4-4.4 9.7-9.7 9.7Zm5.4-7.3c-.3-.1-1.6-.8-1.9-.9-.2-.1-.4-.1-.6.1-.2.3-.7.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.4-2.2-1.3-.8-.7-1.3-1.6-1.5-1.9-.2-.3 0-.4.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5-.1-.1-.6-1.5-.9-2-.2-.5-.5-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.3 3.9.6.3 1.1.4 1.5.6.6.2 1.2.2 1.7.1.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.1.2-1.3-.1-.1-.3-.2-.6-.3Z" />
                </svg>
                WhatsApp
              </a>
            </div>
            {cartError && <p className="field-error" role="alert">{cartError}</p>}

            {!outOfStock && atMax && (
              <p className="qty-note">
                You can order up to {maxQty} of this item at a time.
              </p>
            )}
          </div>
        </div>
      </section>

      {lightboxOpen && galleryImages.length > 0 && (
        <div
          className="product-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image gallery`}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setLightboxOpen(false);
            }
          }}
        >
          <button
            ref={closeButtonRef}
            type="button"
            className="product-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close slideshow"
          >
            ×
          </button>

          <div className="product-lightbox-content">
            <p className="product-lightbox-title">{product.name}</p>

            <div className="product-lightbox-stage">
              {galleryImages.length > 1 && (
                <button
                  type="button"
                  className="product-lightbox-arrow product-lightbox-prev"
                  onClick={showPrevious}
                  aria-label="Previous image"
                >
                  ‹
                </button>
              )}

              <SafeImage
                key={selectedImage}
                src={selectedImage}
                alt={`${product.name}, image ${currentImageIndex + 1}`}
                label={product.name}
                className="product-lightbox-image"
              />

              {galleryImages.length > 1 && (
                <button
                  type="button"
                  className="product-lightbox-arrow product-lightbox-next"
                  onClick={showNext}
                  aria-label="Next image"
                >
                  ›
                </button>
              )}
            </div>

            <p className="product-lightbox-counter">
              {currentImageIndex + 1} / {galleryImages.length}
            </p>

            {galleryImages.length > 1 && (
              <div
                className="product-lightbox-thumbnails"
                aria-label="Choose an image"
              >
                {galleryImages.map((src, index) => (
                  <button
                    type="button"
                    key={src}
                    className={`product-lightbox-thumbnail${
                      selectedImage === src ? ' is-selected' : ''
                    }`}
                    onClick={() => setSelectedImage(src)}
                    aria-label={`Show image ${index + 1}`}
                    aria-pressed={selectedImage === src}
                  >
                    <SafeImage
                      src={src}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      label={product.name}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Added Address Modal with Add New Address Button */}
      {showAddressModal && (
        <div className="address-modal-overlay" onClick={() => setShowAddressModal(false)}>
          <div className="address-modal-content" onClick={(e) => e.stopPropagation()}>
            <h3 className="address-modal-title">Select Delivery Address</h3>
            {addresses.length === 0 ? (
              <div className="address-modal-empty">
                <p>No addresses saved.</p>
              </div>
            ) : (
              <ul className="address-modal-list">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className={`address-modal-item ${selectedAddress?.id === addr.id ? 'selected' : ''}`}
                    onClick={() => handleSelectAddress(addr)}
                  >
                    <div className="address-modal-radio">
                      <input type="radio" checked={selectedAddress?.id === addr.id} readOnly />
                    </div>
                    <div className="address-modal-details">
                      <strong>{addr.name}</strong> {addr.isDefault && <span className="default-tag">Default</span>}
                      <p>{addr.addressLine}, {addr.city}, {addr.state} - {addr.pincode}</p>
                      <small>{addr.phone}</small>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            
            {/* New Add Address Button added here */}
            <Link 
              to="/account/addresses" 
              className="btn btn--ghost" 
              style={{ width: '100%', marginBottom: '10px', display: 'flex', justifyContent: 'center' }}
            >
              + Add New Address
            </Link>

            <button
              type="button"
              className="btn btn--ghost address-modal-close"
              onClick={() => setShowAddressModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      <ReviewsSection product={product} />
      <RecommendedProducts products={others} />
    </div>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);

  useDocumentTitle(product ? product.name : 'Product not found');

  if (!product) {
    return <NotFound message="We couldn't find that product." />;
  }

  return <ProductDetails key={product.slug} product={product} />;
}
