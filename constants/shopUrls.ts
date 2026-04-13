/**
 * Maps a shop handle like @uzshop to a browsable URL (Instagram profile).
 */
export function shopUrlFromBrand(brand: string): string {
  const handle = brand.replace(/^@/, '').trim();
  if (!handle) return 'https://example.com';
  return `https://www.instagram.com/${encodeURIComponent(handle)}/`;
}
