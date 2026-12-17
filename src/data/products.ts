import type { Product } from '../types/store';

export const ASIL_CONTACT = {
  phoneDisplay: '01055502873',
  whatsappUrl: 'https://wa.me/201055502873',
  tiktokUrl: 'https://www.tiktok.com/@asil740831?is_from_webapp=1&sender_device=pc',
  tiktokHandle: '@asil740831',
} as const;

export const COLOR_OPTIONS: Array<{
  id: 'all' | 'Black' | 'Beige' | 'Gray' | 'Burgundy';
  label: string;
  arabicLabel: string;
  hex?: string;
}> = [
  { id: 'all', label: 'All Shades', arabicLabel: 'كل الألوان' },
  { id: 'Black', label: 'Black', arabicLabel: 'أسود', hex: '#141414' },
  { id: 'Gray', label: 'Gray', arabicLabel: 'رمادي', hex: '#636569' },
  { id: 'Beige', label: 'Beige', arabicLabel: 'بيج', hex: '#DFD2BD' },
  { id: 'Burgundy', label: 'Burgundy', arabicLabel: 'نبيتي', hex: '#5D1621' },
];

export const EGYPT_GOVERNORATES = [
  'Cairo',
  'Giza',
  'Alexandria',
  'Dakahlia',
  'Sharqia',
  'Gharbia',
  'Qalyubia',
  'Red Sea',
  'Luxor',
  'Aswan',
  'Port Said',
  'Ismailia',
  'Suez',
  'Other Governorate',
] as const;

export const ASIL_PRODUCTS: Product[] = [
  {
    id: 'asil-signature-crewneck',
    slug: 'asil-signature-crewneck',
    name: 'ASIL Signature Crewneck',
    arabicName: 'سويت شيرت آصيل كرونيك',
    category: 'crewneck',
    categoryLabel: 'Crewneck Sweatshirts',
    fitLabel: 'Relaxed Drop-Shoulder',
    fabricWeight: '460 GSM Brushed Fleece',
    description:
      'Heavyweight structured cotton fleece finished with minimalist chest calligraphy in tonal embroidery. Built with wide ribbed cuffs and a clean architectural drape.',
    arabicDescription:
      'خامة قطن تقيل ٤٦٠ جرام بتفصيلة مريحة وشعار آصيل مطرز بدقة على الصدر.',
    price: 550,
    compareAtPrice: 600,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    featured: true,
    colors: [
      {
        name: 'Black',
        arabicName: 'أسود',
        hex: '#141414',
        logoHex: '#E6DCCA',
        imageUrl: '/assets/aistudio/___________________________________d1da8db7.png',
        isActualPhoto: true,
      },
      {
        name: 'Gray',
        arabicName: 'رمادي',
        hex: '#636569',
        logoHex: '#141414',
        imageUrl: '/assets/aistudio/__________________________29d15cd4.png',
        isActualPhoto: true,
      },
      {
        name: 'Beige',
        arabicName: 'بيج',
        hex: '#DFD2BD',
        logoHex: '#141414',
        imageUrl: '/assets/aistudio/___________________________cb456964.png',
        isActualPhoto: true,
      },
      {
        name: 'Burgundy',
        arabicName: 'نبيتي',
        hex: '#5D1621',
        logoHex: '#141414',
        imageUrl: '/assets/aistudio/___________________________b39cf47e.png',
        isActualPhoto: true,
      },
    ],
    details: [
      '460 GSM Egyptian combed cotton fleece',
      'Dropped shoulder silhouette with structured collar rib',
      'Chest Arabic wordmark "آصيل" in contrasting thread',
      'Pre-shrunk wash for enduring structure',
    ],
  },
];
