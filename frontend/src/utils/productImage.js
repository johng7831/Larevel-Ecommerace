const BASE_IMAGE_URL = 'http://localhost:8000/upload/products';
export const PLACEHOLDER_IMAGE = 'https://placehold.co/300x300?text=No+Image';

const isHttpUrl = (value) => /^https?:\/\//i.test(value || '');

const normalizeFilename = (value) => {
  if (!value) return '';
  return value.replace(`${BASE_IMAGE_URL}/`, '').replace(/\\/g, '/');
};

const buildFilename = (raw, useThumb) => {
  if (!raw) return '';

  const filename = normalizeFilename(raw);

  if (useThumb) {
    // Ensure we use the thumb_ variant for listing views
    return filename.startsWith('thumb_') ? filename : `thumb_${filename}`;
  }

  // Ensure we drop any thumb_ prefix for full-size requests
  return filename.replace(/^thumb_/, '');
};

/**
 * Safely derive a product image URL from API payloads.
 * Handles fields: image_url, image, images[0].image, thumbnail.
 * Falls back to a placeholder when nothing usable is found.
 */
export const getProductImageUrl = (product, { useThumb = true, placeholder = PLACEHOLDER_IMAGE } = {}) => {
  if (!product) return placeholder;

  const raw =
    product.image_url ||
    product.image ||
    product.thumbnail ||
    (Array.isArray(product.images) && product.images.length > 0 ? product.images[0].image : '');

  if (!raw) return placeholder;
  if (isHttpUrl(raw)) return raw;

  const filename = buildFilename(raw, useThumb);
  if (!filename) return placeholder;

  return `${BASE_IMAGE_URL}/${filename}`;
};

export default getProductImageUrl;
