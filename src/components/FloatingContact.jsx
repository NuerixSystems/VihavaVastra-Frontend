import { useLocation } from 'react-router-dom';

import { BRAND, getWhatsAppUrl } from '../config';
import { InstagramIcon, WhatsAppIcon } from './Icons';

import './FloatingContact.css';

// WhatsApp + Instagram buttons pinned to the bottom-right of every page.
export default function FloatingContact() {
  const { pathname } = useLocation();
  const onProduct = pathname.startsWith('/product/');
  const hasWhatsApp = Boolean(BRAND.whatsapp);
  const hasInstagram = Boolean(BRAND.instagramUrl);

  if (!hasWhatsApp && !hasInstagram) return null;

  return (
    <div className={`float-contact${onProduct ? ' float-contact--product' : ''}`}>
      {hasInstagram && (
        <a
          href={BRAND.instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="float-contact__btn float-contact__btn--instagram"
          aria-label="Vihana Vastra on Instagram"
        >
          <InstagramIcon size={24} />
        </a>
      )}
      {hasWhatsApp && (
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="float-contact__btn float-contact__btn--whatsapp"
          aria-label="Chat with Vihana Vastra on WhatsApp"
        >
          <WhatsAppIcon size={26} />
        </a>
      )}
    </div>
  );
}
