const EXTERNAL_URL_PATTERN = /^(?:https?:|data:|blob:|\/\/)/i;

/**
 * Resolves a public asset path against Vite's configured `BASE_URL` so assets
 * work cleanly at both root (`/`) and subpath deployments (e.g. `/agy/`).
 */
export function resolveAssetUrl(
  assetPath: string,
  baseUrl: string = import.meta.env.BASE_URL || '/',
): string {
  if (EXTERNAL_URL_PATTERN.test(assetPath)) {
    return assetPath;
  }

  const cleanPath = assetPath.replace(/^(?:\.\/|\/)+/, '');
  const trimmedBase = baseUrl.trim();

  if (trimmedBase === '.' || trimmedBase === './') {
    return `./${cleanPath}`;
  }

  const normalizedBase =
    trimmedBase === '' ? '/' : trimmedBase.endsWith('/') ? trimmedBase : `${trimmedBase}/`;

  return `${normalizedBase}${cleanPath}`;
}
