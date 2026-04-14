/** Ключевые слова в category (поиск подстроки, регистр не важен для латиницы; кириллица в нижнем регистре). */
const CATEGORY_KEYWORDS = [
  'обувь',
  'shoes',
  'кроссовки',
  'сумка',
  'сумки',
  'bags',
  'аксессуары',
  'accessories',
  'glasses',
  'очки',
] as const;

/**
 * Показывать кнопку «🔄 360°» для категорий из списка, либо при tag Tripo3D / 3D.
 */
export function shouldShow360Button(category: string | undefined, tag: string | undefined): boolean {
  const t = String(tag ?? '').trim();
  if (t === 'Tripo3D' || t === '3D') return true;
  const c = String(category ?? '').toLowerCase();
  return CATEGORY_KEYWORDS.some((kw) => c.includes(kw.toLowerCase()));
}
