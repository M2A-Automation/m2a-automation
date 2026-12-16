import { useEffect, useState, type ImgHTMLAttributes } from 'react';

export interface SafeImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  src: string;
  fallbackSrc: string;
  alt: string;
}

/**
 * Image avec chargement différé par défaut et repli sécurisé contre les boucles d'erreur.
 */
const SafeImage = ({
  src,
  fallbackSrc,
  alt,
  loading = 'lazy',
  decoding = 'async',
  ...rest
}: SafeImageProps) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const resolvedSrc = hasError || !src ? fallbackSrc : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={decoding}
      onError={hasError ? undefined : () => setHasError(true)}
      data-fallback-applied={hasError ? 'true' : undefined}
      {...rest}
    />
  );
};

export default SafeImage;
