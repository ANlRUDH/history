/** Prefix root-relative public asset paths with Vite's configured BASE_URL. */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return path.startsWith('/') ? `${cleanBase}${path.slice(1)}` : `${cleanBase}${path}`;
}
