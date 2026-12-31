import type { IconName } from '../components/icon/icon.component';

export interface CategoryVisual {
  gradient: string;
  accentGlow: string;
  icon: IconName;
  initial: string;
  softSurface: string;
}

const PALETTE_GRADIENTS: { gradient: string; accentGlow: string; softSurface: string }[] = [
  {
    gradient: 'linear-gradient(135deg, #1B2632 0%, #2C3B4D 58%, #3F5269 100%)',
    accentGlow: 'radial-gradient(circle at 82% 18%, rgba(255,177,98,0.28) 0%, rgba(255,177,98,0) 62%)',
    softSurface: 'linear-gradient(145deg, #EEE9DF 0%, #E1D9C9 100%)',
  },
  {
    gradient: 'linear-gradient(135deg, #241F21 0%, #6B3626 62%, #A35139 100%)',
    accentGlow: 'radial-gradient(circle at 78% 20%, rgba(255,177,98,0.32) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #F3ECE2 0%, #E8DDD0 100%)',
  },
  {
    gradient: 'linear-gradient(135deg, #18232E 0%, #29414F 60%, #3E5B68 100%)',
    accentGlow: 'radial-gradient(circle at 20% 18%, rgba(238,233,223,0.18) 0%, rgba(238,233,223,0) 58%)',
    softSurface: 'linear-gradient(145deg, #E8ECEC 0%, #DCE1DF 100%)',
  },
  {
    gradient: 'linear-gradient(135deg, #2A2520 0%, #4A3D31 58%, #735B44 100%)',
    accentGlow: 'radial-gradient(circle at 82% 24%, rgba(255,177,98,0.30) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #EFEAE0 0%, #E2DACB 100%)',
  },
  {
    gradient: 'linear-gradient(135deg, #1D2532 0%, #323D54 62%, #525368 100%)',
    accentGlow: 'radial-gradient(circle at 80% 18%, rgba(238,233,223,0.22) 0%, rgba(238,233,223,0) 62%)',
    softSurface: 'linear-gradient(145deg, #ECEAE7 0%, #DDD9D2 100%)',
  },
  {
    gradient: 'linear-gradient(135deg, #1F2B28 0%, #2F453E 62%, #486157 100%)',
    accentGlow: 'radial-gradient(circle at 75% 22%, rgba(255,177,98,0.22) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #E9ECE6 0%, #D9DDD3 100%)',
  },
];

function hashKey(key: string): number {
  let h = 0;
  for (let i = 0; i < key.length; i++) {
    h = (h * 31 + key.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function pickCategoryIcon(nameOrSlug: string): IconName {
  const s = nameOrSlug.toLowerCase();
  if (/(mobile|phone|smartphone|tablet)/.test(s)) return 'smartphone';
  if (/(laptop|computer|desktop|pc|monitor|tv|screen|fridge|refrigerator|appliance)/.test(s))
    return 'monitor';
  if (/(audio|headphone|speaker|sound|earbud|mic)/.test(s)) return 'headphones';
  if (/(electron|gadget|tech|cpu|camera|chip|smart|device)/.test(s)) return 'cpu';
  if (/(book|stationery|novel|comic|read|edu|literature|paper)/.test(s)) return 'book-open';
  if (/(cloth|fashion|apparel|shirt|dress|shoe|wear|leather|bag|watch|jewel)/.test(s))
    return 'shirt';
  if (/(grocer|food|fresh|organic|pantry|bakery|dairy|fruit|veg|snack|drink|tea|coffee)/.test(s))
    return 'shopping-basket';
  if (/(home|living|furnit|decor|kitchen|light|lamp|bed|sofa)/.test(s)) return 'home';
  if (/(beauty|skin|cosmet|fragrance|perfume|makeup|care)/.test(s)) return 'sparkles';
  if (/(sport|fit|gym|outdoor|run|bike|athlet)/.test(s)) return 'dumbbell';
  if (/(pharm|health|med|vitamin|well|clinic|supplement)/.test(s)) return 'heart-pulse';
  return 'tag';
}

export function getCategoryVisual(name: string, slug = '', seed = 0): CategoryVisual {
  const idx = hashKey(`${slug || name}:${seed}`) % PALETTE_GRADIENTS.length;
  const palette = PALETTE_GRADIENTS[idx];
  const trimmed = name.trim();
  return {
    gradient: palette.gradient,
    accentGlow: palette.accentGlow,
    softSurface: palette.softSurface,
    icon: pickCategoryIcon(`${name} ${slug}`),
    initial: trimmed ? trimmed.charAt(0).toUpperCase() : 'M',
  };
}

export function getShopVisual(name: string, seed = 0): { gradient: string; accentGlow: string; initials: string } {
  const idx = hashKey(`${name}:${seed}`) % PALETTE_GRADIENTS.length;
  const palette = PALETTE_GRADIENTS[idx];
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase()
      : (parts[0]?.slice(0, 2) || 'MN').toUpperCase();
  return {
    gradient: palette.gradient,
    accentGlow: palette.accentGlow,
    initials,
  };
}
