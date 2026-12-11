export const ORDER_PLATFORMS = [
  {
    id: 'Swiggy',
    label: 'Swiggy',
    shortLabel: 'Swiggy',
    accentHex: '#FC8019',
    activeCardClass:
      'bg-gradient-to-br from-[#FC8019] to-[#E86A08] text-white border-[#E86A08] shadow-[0_6px_16px_rgba(252,128,25,0.35)] ring-2 ring-[#FC8019]/25',
    inactiveCardClass:
      'bg-[#fffaf5] hover:bg-orange-50/90 text-bk-charcoal border-orange-200/80 hover:border-[#FC8019]',
    pillClass:
      'bg-orange-50 text-[#C25400] border-orange-200/90 shadow-[0_1px_4px_rgba(252,128,25,0.12)]',
    filterActiveClass:
      'bg-gradient-to-r from-[#FC8019] to-[#EA6C0A] text-white border-[#E86A08] shadow-[0_5px_14px_rgba(252,128,25,0.3)]',
    rowAccentClass: 'border-l-[3px] border-l-[#FC8019]',
  },
  {
    id: 'Zomato',
    label: 'Zomato',
    shortLabel: 'Zomato',
    accentHex: '#E23744',
    activeCardClass:
      'bg-gradient-to-br from-[#E23744] to-[#C81E2B] text-white border-[#C81E2B] shadow-[0_6px_16px_rgba(226,55,68,0.35)] ring-2 ring-[#E23744]/25',
    inactiveCardClass:
      'bg-[#fff8f8] hover:bg-rose-50/90 text-bk-charcoal border-rose-200/80 hover:border-[#E23744]',
    pillClass:
      'bg-rose-50 text-[#BE1B27] border-rose-200/90 shadow-[0_1px_4px_rgba(226,55,68,0.12)]',
    filterActiveClass:
      'bg-gradient-to-r from-[#E23744] to-[#C81E2B] text-white border-[#C81E2B] shadow-[0_5px_14px_rgba(226,55,68,0.3)]',
    rowAccentClass: 'border-l-[3px] border-l-[#E23744]',
  },
  {
    id: 'Azu Mart',
    label: 'Azu Mart',
    shortLabel: 'Azu Mart',
    accentHex: '#0284C7',
    activeCardClass:
      'bg-gradient-to-br from-[#0284C7] to-[#0891B2] text-white border-[#0284C7] shadow-[0_6px_16px_rgba(2,132,199,0.35)] ring-2 ring-[#0284C7]/25',
    inactiveCardClass:
      'bg-[#f5fbff] hover:bg-sky-50/90 text-bk-charcoal border-sky-200/80 hover:border-[#0284C7]',
    pillClass:
      'bg-sky-50 text-[#0369A1] border-sky-200/90 shadow-[0_1px_4px_rgba(2,132,199,0.12)]',
    filterActiveClass:
      'bg-gradient-to-r from-[#0284C7] to-[#0891B2] text-white border-[#0284C7] shadow-[0_5px_14px_rgba(2,132,199,0.3)]',
    rowAccentClass: 'border-l-[3px] border-l-[#0284C7]',
  },
  {
    id: 'Zaaros',
    label: 'Zaaros',
    shortLabel: 'Zaaros',
    accentHex: '#7C3AED',
    activeCardClass:
      'bg-gradient-to-br from-[#7C3AED] to-[#5B21B6] text-white border-[#6D28D9] shadow-[0_6px_16px_rgba(124,58,237,0.35)] ring-2 ring-[#7C3AED]/25',
    inactiveCardClass:
      'bg-[#faf7ff] hover:bg-violet-50/90 text-bk-charcoal border-violet-200/80 hover:border-[#7C3AED]',
    pillClass:
      'bg-violet-50 text-[#6D28D9] border-violet-200/90 shadow-[0_1px_4px_rgba(124,58,237,0.12)]',
    filterActiveClass:
      'bg-gradient-to-r from-[#7C3AED] to-[#5B21B6] text-white border-[#6D28D9] shadow-[0_5px_14px_rgba(124,58,237,0.3)]',
    rowAccentClass: 'border-l-[3px] border-l-[#7C3AED]',
  },
];

export function normalizeOrderPlatform(rawPlatform) {
  if (!rawPlatform || typeof rawPlatform !== 'string') return 'Direct';
  const cleaned = rawPlatform.trim().toLowerCase().replace(/\s+/g, '');
  if (cleaned === 'swiggy') return 'Swiggy';
  if (cleaned === 'zomato') return 'Zomato';
  if (cleaned === 'azumart') return 'Azu Mart';
  if (cleaned === 'zaaros') return 'Zaaros';
  return 'Direct';
}

export function getPlatformConfig(rawPlatform) {
  const normalized = normalizeOrderPlatform(rawPlatform);
  return ORDER_PLATFORMS.find((p) => p.id === normalized) || null;
}

