
import { useEffect, useState } from 'react';

// Correct image URL before loading
function resolveImageUrl(src) {
  if (!src || typeof src !== 'string') return '';

  const value = src.trim();

  if (/^(data:|blob:)/i.test(value)) {
    return value;
  }

  try {
    // Handle absolute URLs
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value);

      if (url.hostname === 'image.nuerix.in') {
        // Remove incorrect extra /image prefix
        url.pathname = url.pathname.replace(
          /^\/image\/images\//,
          '/images/'
        );

        // Ensure HTTPS
        url.protocol = 'https:';

        return url.toString();
      }

      return value;
    }

    // Handle relative URLs
    let clean = value.replace(/^\/+/, '');

    clean = clean.replace(/^image\/images\//, 'images/');

    return `https://image.nuerix.in/${clean}`;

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
