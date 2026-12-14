
// Vihana Vastra storefront configuration.
// Public storefront calls are restricted by the backend to Vihana tenant 55.

export const BRAND = {
  name: 'Vihana Vastra',
  tagline: ['Elegance', 'In Every Drape'],
  email: 'info@vihana.com',
  currency: 'INR',
  phone: '9962114405',
  whatsapp: '9962114405',
  instagramUrl: 'https://www.instagram.com/vihana761029?knvt=emhlaG40M2x6NWhk',
  instagramHandle: '',
  description:
    'A celebration of timeless Indian sarees, graceful drapes and the beauty of tradition.',
};

export const UPI = {
  id: (import.meta.env.VITE_UPI_ID || '').trim(),
  payee: (import.meta.env.VITE_UPI_PAYEE || 'Vihana Vastra').trim(),
  qrImage: (import.meta.env.VITE_UPI_QR_IMAGE || '').trim(),
  utrLength: 12,
};

export const CRM = {
  tenantId: 55,
  apiUrl: (import.meta.env.VITE_CRM_API_URL || '/api/stores/vihana')
    .trim()
    .replace(/\/+$/, ''),
  mediaUrl: (import.meta.env.VITE_MEDIA_BASE || '')
    .trim()
    .replace(/\/+$/, ''),
};

export const GOOGLE_CLIENT_ID = '';

export const EXCLUDED_CATEGORY_SLUGS = [];
export const HIDDEN_TAGS = [];
export const CART = { maxQtyPerLine: 10 };

export const NAV_LINKS = [
  { key: 'home', label: 'Home', to: '/' },
  { key: 'shop', label: 'Shop', to: '/shop' },
  { key: 'about', label: 'About Us', to: '/about' },
  { key: 'contact', label: 'Contact Us', to: '/contact' },
];

export const FOOTER_CARE_LINKS = [
  { label: 'Help & Support', to: '/contact' },
  { label: 'Privacy Policy', to: '/privacy' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Shipping Policy', to: '/shipping-policy' },
];

// ------------------------------------
// WHATSAPP MESSAGE CONFIGURATION
// ------------------------------------

const getWhatsAppNumber = () => BRAND.whatsapp.replace(/\D/g, '');

const createWhatsAppUrl = (message) => {
  return `https://wa.me/${getWhatsAppNumber()}?text=${encodeURIComponent(message)}`;
};

// General WhatsApp message - Footer

export const getWhatsAppUrl = () => {
  const message = `Hi ${BRAND.name}! 👋

I'm interested in exploring your beautiful collection. Could you please share more details about your products and available designs?

Thank you! 😊`;

  return createWhatsAppUrl(message);
};

// Product-specific WhatsApp message

export const getProductWhatsAppUrl = (product) => {
  const productName =
    product?.name || product?.title || 'this product';

  const productPrice =
    product?.price ?? product?.selling_price ?? product?.sale_price;

  const productSlug = product?.slug;

  const productLink = productSlug
    ? `https://vihanavastra.com/product/${productSlug}`
    : 'https://vihanavastra.com/shop';

  const formattedPrice =
    productPrice !== undefined && productPrice !== null
      ? `₹${Number(productPrice).toLocaleString('en-IN')}`
      : 'Please share the price';

  const message = `Hi ${BRAND.name}! 👋

I'm interested in this product:

Product: ${productName}
Price: ${formattedPrice}

Product Link: ${productLink}

Could you please share more details about this product and its availability?

Thank you! 😊`;

  return createWhatsAppUrl(message);
};
