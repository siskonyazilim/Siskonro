'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import PropTypes from 'prop-types';
import imageDimensions from '../../data/image-dimensions.json';

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function normalizeLocalImageSrc(value) {
  if (typeof value !== 'string' || !value.startsWith('/')) {
    return value;
  }

  try {
    const url = new URL(value, 'http://localhost');
    const normalizedPathname = url.pathname
      .split('/')
      .map((segment, index) => {
        if (index === 0) {
          return '';
        }
        const decoded = safeDecode(segment);
        return encodeURIComponent(decoded.normalize('NFC'));
      })
      .join('/');

    return `${normalizedPathname}${url.search}${url.hash}`;
  } catch {
    return value;
  }
}

// Çoğu sayfada width/height tahminle (ör. 1920x1080) yazılıyor; görselin gerçek oranı farklıysa tarayıcı
// yanlış yükseklikte yer ayırıyor ve görsel yüklenince sayfa kayıyordu. Görsel tabloda varsa genişlik
// korunur, yükseklik gerçek orana göre hesaplanır. Yüklendikten sonraki görünüm değişmez.
// Tablo: node scripts/generate-image-dimensions.mjs
function resolveReservedHeight(normalizedSrc, width, height) {
  if (!width || !height || typeof normalizedSrc !== 'string' || !normalizedSrc.startsWith('/')) {
    return height;
  }
  const key = safeDecode(normalizedSrc.split(/[?#]/)[0]).replace(/^\//, '').normalize('NFC');
  const real = imageDimensions[key];
  if (!real) {
    return height;
  }
  return Math.max(1, Math.round((width * real[1]) / real[0]));
}

export default function SmartImage({
  src,
  alt,
  className,
  style,
  sizes,
  quality = 75,
  priority,
  loading,
  fill,
  width,
  height,
  fallbackLabel,
  unoptimized,
  fetchPriority,
}) {
  const [hasError, setHasError] = useState(false);
  const [nativeFallbackFailed, setNativeFallbackFailed] = useState(false);
  const [blurDataURL, setBlurDataURL] = useState(undefined);

  const normalizedSrc = src ? normalizeLocalImageSrc(src) : null;

  // Load blur data on client side
  useEffect(() => {
    if (!src || priority) return;

    async function loadBlurData() {
      try {
        const response = await fetch('/blur-data.json');
        if (response.ok) {
          const data = await response.json();
          const rawSrc = src.replace(/^\//, '').replaceAll('\\', '/');
          const normalizedKey = safeDecode(normalizedSrc).replace(/^\//, '').replaceAll('\\', '/');
          const blurValue =
            data[rawSrc]
            || data[`assets/${rawSrc}`]
            || data[normalizedKey]
            || data[`assets/${normalizedKey}`];
          if (blurValue) {
            setBlurDataURL(blurValue);
          }
        }
      } catch (error) {
        // Silently fail - blur placeholder is optional
        console.debug('Could not load blur data:', error);
      }
    }

    loadBlurData();
  }, [src, normalizedSrc, priority]);

  let fallbackSizes = '(max-width: 480px) 100vw, (max-width: 768px) 96vw, 90vw';
  if (fill) {
    fallbackSizes = '(max-width: 480px) 100vw, (max-width: 768px) 96vw, (max-width: 1280px) 80vw, 70vw';
  } else if (width) {
    fallbackSizes = `(max-width: 480px) ${Math.min(width, 460)}px, (max-width: 768px) ${Math.min(width, 720)}px, ${width}px`;
  }

  const resolvedSizes = sizes || fallbackSizes;
  const resolvedLoading = priority ? 'eager' : (loading || 'lazy');

  // src yoksa veya hata durumunda fallback
  if (!src || !normalizedSrc) {
    const fallbackClasses = fill
      ? 'absolute inset-0 image-fallback'
      : 'w-full h-full image-fallback';
    return (
      <div className={fallbackClasses} role="img" aria-label={alt}>
        <span className="image-fallback-badge">{fallbackLabel || alt}</span>
      </div>
    );
  }

  if (hasError && !nativeFallbackFailed) {
    const fallbackSrc = safeDecode(normalizedSrc);
    const fallbackClasses = fill
      ? `absolute inset-0 w-full h-full object-cover ${className || ''}`
      : className;

    return (
      <img
        src={fallbackSrc}
        alt={alt}
        className={fallbackClasses}
        style={style}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        loading={resolvedLoading}
        decoding="async"
        onError={() => setNativeFallbackFailed(true)}
      />
    );
  }

  if (hasError) {
    const fallbackClasses = fill
      ? 'absolute inset-0 image-fallback'
      : 'w-full h-full image-fallback';

    return (
      <div className={fallbackClasses} role="img" aria-label={alt}>
        <span className="image-fallback-badge">{fallbackLabel || alt}</span>
      </div>
    );
  }

  // Proxy URL'leri, explicit unoptimized veya external https → next/image optimize etmemeli
  const isExternalUrl = normalizedSrc.startsWith('http://') || normalizedSrc.startsWith('https://');
  const isUnoptimized = unoptimized || normalizedSrc?.startsWith('/api/media') || isExternalUrl;

  // next/image her zaman width/height veya fill gerektirir.
  // Boyut verilmemiş görsel (harici veya yerel) → native <img> kullan, crash önle. → native <img> kullan, crash önle.
  const hasDimensions = fill || (width && height);
  const reservedHeight = fill ? height : resolveReservedHeight(normalizedSrc, width, height);
  if (!hasDimensions) {
    return (
      <img
        src={normalizedSrc}
        alt={alt}
        className={`img-dimmed ${className || ''}`}
        style={style}
        loading={resolvedLoading}
        decoding="async"
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <Image
      src={normalizedSrc}
      alt={alt}
      fill={fill}
      width={width}
      height={reservedHeight}
      className={`img-dimmed ${className || ''}`}
      style={style}
      sizes={resolvedSizes}
      quality={quality}
      priority={priority}
      fetchPriority={fetchPriority}
      loading={resolvedLoading}
      placeholder={blurDataURL ? 'blur' : 'empty'}
      blurDataURL={blurDataURL}
      unoptimized={isUnoptimized}
      onError={() => setHasError(true)}
    />
  );
}

SmartImage.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
  style: PropTypes.object,
  sizes: PropTypes.string,
  quality: PropTypes.number,
  priority: PropTypes.bool,
  loading: PropTypes.oneOf(['eager', 'lazy']),
  fill: PropTypes.bool,
  width: PropTypes.number,
  height: PropTypes.number,
  fallbackLabel: PropTypes.string,
  unoptimized: PropTypes.bool,
  fetchPriority: PropTypes.oneOf(['high', 'low', 'auto']),
};

SmartImage.defaultProps = {
  className: '',
  style: undefined,
  sizes: undefined,
  quality: undefined,
  priority: false,
  loading: undefined,
  fill: false,
  width: undefined,
  height: undefined,
  fallbackLabel: '',
};
