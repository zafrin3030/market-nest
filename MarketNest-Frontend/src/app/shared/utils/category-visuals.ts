import type { IconName } from '../components/icon/icon.component';

export interface CategoryVisual {
  gradient: string;
  accentGlow: string;
  softWash: string;
  blobColor: string;
  iconBg: string;
  iconColor: string;
  softSurface: string;
  icon: IconName;
  initial: string;
}

const PASTEL_WASHES: {
  softWash: string;
  blobColor: string;
  iconBg: string;
  iconColor: string;
  gradient: string;
  accentGlow: string;
  softSurface: string;
}[] = [
  {
    softWash: 'linear-gradient(140deg, #FBF2E6 0%, #F5E5D0 100%)',
    blobColor: 'rgba(255, 177, 98, 0.34)',
    iconBg: 'rgba(255, 255, 255, 0.86)',
    iconColor: '#1B2632',
    gradient: 'linear-gradient(135deg, #1B2632 0%, #2C3B4D 58%, #3F5269 100%)',
    accentGlow: 'radial-gradient(circle at 82% 18%, rgba(255,177,98,0.28) 0%, rgba(255,177,98,0) 62%)',
    softSurface: 'linear-gradient(145deg, #FAF5EE 0%, #EFE6D8 100%)',
  },
  {
    softWash: 'linear-gradient(140deg, #F4F0E8 0%, #E7ECE3 100%)',
    blobColor: 'rgba(130, 165, 128, 0.25)',
    iconBg: 'rgba(255, 255, 255, 0.88)',
    iconColor: '#1B2632',
    gradient: 'linear-gradient(135deg, #241F21 0%, #6B3626 62%, #A35139 100%)',
    accentGlow: 'radial-gradient(circle at 78% 20%, rgba(255,177,98,0.32) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #F6F5F0 0%, #E6EAE0 100%)',
  },
  {
    softWash: 'linear-gradient(140deg, #F7ECE6 0%, #F3DCD0 100%)',
    blobColor: 'rgba(227, 146, 118, 0.28)',
    iconBg: 'rgba(255, 255, 255, 0.88)',
    iconColor: '#8C442F',
    gradient: 'linear-gradient(135deg, #18232E 0%, #29414F 60%, #3E5B68 100%)',
    accentGlow: 'radial-gradient(circle at 20% 18%, rgba(238,233,223,0.18) 0%, rgba(238,233,223,0) 58%)',
    softSurface: 'linear-gradient(145deg, #F9F2EC 0%, #F0DFD3 100%)',
  },
  {
    softWash: 'linear-gradient(140deg, #EEF0F3 0%, #DEE3E8 100%)',
    blobColor: 'rgba(44, 59, 77, 0.14)',
    iconBg: 'rgba(255, 255, 255, 0.88)',
    iconColor: '#1B2632',
    gradient: 'linear-gradient(135deg, #2A2520 0%, #4A3D31 58%, #735B44 100%)',
    accentGlow: 'radial-gradient(circle at 82% 24%, rgba(255,177,98,0.30) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #F2F3F5 0%, #E4E7EB 100%)',
  },
  {
    softWash: 'linear-gradient(140deg, #F5EFE7 0%, #EADEC8 100%)',
    blobColor: 'rgba(218, 165, 96, 0.24)',
    iconBg: 'rgba(255, 255, 255, 0.88)',
    iconColor: '#1B2632',
    gradient: 'linear-gradient(135deg, #1D2532 0%, #323D54 62%, #525368 100%)',
    accentGlow: 'radial-gradient(circle at 80% 18%, rgba(238,233,223,0.22) 0%, rgba(238,233,223,0) 62%)',
    softSurface: 'linear-gradient(145deg, #F8F3EC 0%, #EDE2D2 100%)',
  },
  {
    softWash: 'linear-gradient(140deg, #EDF1EE 0%, #DCE5DE 100%)',
    blobColor: 'rgba(90, 128, 112, 0.20)',
    iconBg: 'rgba(255, 255, 255, 0.88)',
    iconColor: '#1F3A32',
    gradient: 'linear-gradient(135deg, #1F2B28 0%, #2F453E 62%, #486157 100%)',
    accentGlow: 'radial-gradient(circle at 75% 22%, rgba(255,177,98,0.22) 0%, rgba(255,177,98,0) 60%)',
    softSurface: 'linear-gradient(145deg, #F1F4F1 0%, #E0E7E1 100%)',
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
  const idx = hashKey(`${slug || name}:${seed}`) % PASTEL_WASHES.length;
  const palette = PASTEL_WASHES[idx];
  const trimmed = name.trim();
  return {
    ...palette,
    icon: pickCategoryIcon(`${name} ${slug}`),
    initial: trimmed ? trimmed.charAt(0).toUpperCase() : 'M',
  };
}

export function getCategorySubtitle(name: string, slug: string, lang: 'en' | 'bn'): string {
  const s = `${name} ${slug}`.toLowerCase();
  if (lang === 'bn') {
    if (/(mobile|phone|smartphone)/.test(s)) return 'সর্বশেষ স্মার্টফোন ও দৈনন্দিন ডিভাইস';
    if (/(laptop|computer|desktop|pc)/.test(s)) return 'কাজ ও পড়াশোনার জন্য নির্ভরযোগ্য ল্যাপটপ';
    if (/(audio|headphone|speaker|earbud)/.test(s)) return 'হেডফোন, ইয়ারবাড ও সাউন্ড গিয়ার';
    if (/(fridge|refrigerator|appliance)/.test(s)) return 'ঘরের স্মার্ট ও প্রয়োজনীয় ইলেকট্রনিক্স';
    if (/(electron|gadget|tech|device)/.test(s)) return 'গ্যাজেট, অডিও ও স্মার্ট ডিভাইস';
    if (/(book|stationery|literature)/.test(s)) return 'গল্প, নন-ফিকশন ও স্টেশনারি সমাহার';
    if (/(cloth|fashion|apparel|shirt|dress)/.test(s)) return 'পোশাক, জুতা ও আধুনিক এক্সেসরিজ';
    if (/(grocer|food|fresh|pantry)/.test(s)) return 'টাটকা নিত্যপণ্য ও ঘরের বাজার';
    if (/(home|living|furnit|decor)/.test(s)) return 'আসবাব, ডেকোর ও আরামদায়ক হোম এসেনশিয়াল';
    if (/(beauty|skin|cosmet|fragrance)/.test(s)) return 'স্কিনকেয়ার ও দৈনন্দিন যত্নের পণ্য';
    if (/(sport|fit|gym|outdoor)/.test(s)) return 'ফিটনেস গিয়ার ও স্পোর্টস এসেনশিয়াল';
    if (/(pharm|health|med|vitamin)/.test(s)) return 'স্বাস্থ্যসেবা ও বিশ্বস্ত ওয়েলনেস পণ্য';
    return 'যাচাইকৃত শপের নির্বাচিত সংগ্রহ দেখুন';
  }
  if (/(mobile|phone|smartphone)/.test(s)) return 'Latest smartphones & everyday devices.';
  if (/(laptop|computer|desktop|pc)/.test(s)) return 'Reliable laptops & desktop essentials.';
  if (/(audio|headphone|speaker|earbud)/.test(s)) return 'Headphones, earbuds & clean sound.';
  if (/(fridge|refrigerator|appliance)/.test(s)) return 'Everyday appliances built to last.';
  if (/(electron|gadget|tech|device)/.test(s)) return 'Gadgets, audio & smart devices for modern life.';
  if (/(book|stationery|literature)/.test(s)) return 'Fiction, non-fiction & stationery picks.';
  if (/(cloth|fashion|apparel|shirt|dress)/.test(s)) return 'Clothing, footwear & seasonal staples.';
  if (/(grocer|food|fresh|pantry)/.test(s)) return 'Fresh produce & pantry staples, daily.';
  if (/(home|living|furnit|decor)/.test(s)) return 'Furniture, décor & essentials for calm spaces.';
  if (/(beauty|skin|cosmet|fragrance)/.test(s)) return 'Skincare, self-care & everyday glow.';
  if (/(sport|fit|gym|outdoor)/.test(s)) return 'Activewear, gear & fitness essentials.';
  if (/(pharm|health|med|vitamin)/.test(s)) return 'Health, wellness & trusted everyday care.';
  return 'Explore curated picks from verified shops.';
}

export function getShopVisual(name: string, seed = 0): { gradient: string; accentGlow: string; initials: string } {
  const idx = hashKey(`${name}:${seed}`) % PASTEL_WASHES.length;
  const palette = PASTEL_WASHES[idx];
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
