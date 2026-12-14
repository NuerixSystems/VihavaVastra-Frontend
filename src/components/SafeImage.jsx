
import { useEffect, useState } from 'react';

// Correct image URL before loading
function resolveImageUrl(src) {
  if (!src || typeof src !== 'string') return '';

  const value = src.trim();
  if (/^(data:|blob:)/i.test(value)) return value;

  const mediaBase = 'https://image.nuerix.in';
  const storeFolder = 'images/Vihana';

  try {
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value);
      if (url.hostname !== 'image.nuerix.in') return value;
      let pathname = url.pathname.replace(/^\/image\/images\//, '/images/');
      if (pathname.startsWith('/products/')) pathname = `/${storeFolder}${pathname}`;
      if (pathname.startsWith('/images/products/')) {
        pathname = pathname.replace('/images/products/', `/${storeFolder}/products/`);
      }
      url.protocol = 'https:';
      url.pathname = pathname;
      return url.toString();
    }

    let clean = value.replace(/^\/+/, '').replace(/^image\/images\//, 'images/');
    if (clean.startsWith('images/Vihana/')) return `${mediaBase}/${clean}`;
    if (clean.startsWith('images/products/')) clean = clean.replace('images/products/', 'images/Vihana/products/');
    else if (clean.startsWith('products/')) clean = `${storeFolder}/${clean}`;
    else if (clean.startsWith('images/')) return `${mediaBase}/${clean}`;
    else clean = `${storeFolder}/${clean}`;
    return `${mediaBase}/${clean}`;
  } catch (error) {
    console.warn('Image URL correction failed:', error);
    return value;
  }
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
