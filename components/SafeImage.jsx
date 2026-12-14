
import { useEffect, useState } from 'react';
import { CRM } from '../config';

// Correct image URL before loading
function resolveImageUrl(src) {
  if (!src || typeof src !== 'string') return '';
  const value = src.trim();
  if (/^(data:|blob:)/i.test(value)) return value;

  const mediaBase = String(CRM.mediaUrl || import.meta.env.VITE_MEDIA_BASE || 'https://image.nuerix.in')
    .trim().replace(/\/+$/, '');

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (url.hostname !== 'image.nuerix.in') return value;
      let path = url.pathname.replace(/^\/image\//i, '/');
      path = path.replace(/^\/images\/products\//i, '/images/Vihana/products/');
      path = path.replace(/^\/products\//i, '/images/Vihana/products/');
      path = path.replace(/^\/images\/categories\//i, '/images/Vihana/categories/');
      url.pathname = path;
      url.protocol = 'https:';
      return url.toString();
    } catch {
      return value;
    }
  }

  let path = value.replace(/\\/g, '/').replace(/^\/+/, '');
  path = path.replace(/^image\//i, '');
  if (path.startsWith('images/Vihana/')) return `${mediaBase}/${path}`;
  if (path.startsWith('images/products/')) path = path.replace(/^images\/products\//i, 'images/Vihana/products/');
  else if (path.startsWith('images/categories/')) path = path.replace(/^images\/categories\//i, 'images/Vihana/categories/');
  else if (path.startsWith('products/')) path = `images/Vihana/${path}`;
  else if (path.startsWith('categories/')) path = `images/Vihana/${path}`;
  else if (!path.startsWith('images/')) path = `images/Vihana/${path}`;
  return `${mediaBase}/${path}`;
}

// Image with graceful fallback
export default function SafeImage({
  src,
  fallbackSrc,
  alt,
  label,
  className = '',
  ...rest
}) {
  const [failed, setFailed] = useState(false);

  const [imageSrc, setImageSrc] = useState(
    resolveImageUrl(src)
  );

  const [usingFallback, setUsingFallback] = useState(false);

  useEffect(() => {
    setImageSrc(resolveImageUrl(src));
    setFailed(false);
    setUsingFallback(false);
  }, [src]);

  const handleError = () => {
    if (!usingFallback && fallbackSrc) {
      const correctedFallback = resolveImageUrl(fallbackSrc);

      if (correctedFallback && correctedFallback !== imageSrc) {
        setImageSrc(correctedFallback);
        setUsingFallback(true);
        return;
      }
    }

    setFailed(true);
  };

  if (failed || !imageSrc) {
    return (
      <div
        className={`safe-image-fallback ${className}`}
        role="img"
        aria-label={alt}
      >
        <span>
          {(label || alt || 'P').trim().charAt(0)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      onError={handleError}
      {...rest}
    />
  );
}
