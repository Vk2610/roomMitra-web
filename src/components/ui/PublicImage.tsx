import React from 'react';
import { getCloudinaryUrl, type CloudinaryVariant } from '../../lib/cloudinary';

export interface PublicImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string | null;
  variant?: CloudinaryVariant;
}

export function PublicImage({ src, variant = 'card', alt = '', ...rest }: PublicImageProps) {
  const transformed = getCloudinaryUrl(src, variant);
  if (!transformed) return null;
  return <img src={transformed} alt={alt} {...rest} />;
}
