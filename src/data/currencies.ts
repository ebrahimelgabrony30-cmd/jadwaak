import { CurrencyCode, CurrencyInfo } from '../types';

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  SAR: { code: 'SAR', symbol: 'ر.س', nameAr: 'ريال سعودي', flag: '🇸🇦' },
  AED: { code: 'AED', symbol: 'د.إ', nameAr: 'درهم إماراتي', flag: '🇦🇪' },
  EGP: { code: 'EGP', symbol: 'ج.م', nameAr: 'جنيه مصري', flag: '🇪🇬' },
  USD: { code: 'USD', symbol: '$', nameAr: 'دولار أمريكي', flag: '🇺🇸' },
  KWD: { code: 'KWD', symbol: 'د.ك', nameAr: 'دينار كويتي', flag: '🇰🇼' },
  QAR: { code: 'QAR', symbol: 'ر.ق', nameAr: 'ريال قطري', flag: '🇶🇦' },
  BHD: { code: 'BHD', symbol: 'د.ب', nameAr: 'دينار بحريني', flag: '🇧🇭' },
  OMR: { code: 'OMR', symbol: 'ر.ع', nameAr: 'ريال عماني', flag: '🇴🇲' },
  JOD: { code: 'JOD', symbol: 'د.أ', nameAr: 'دينار أردني', flag: '🇯🇴' },
  MAD: { code: 'MAD', symbol: 'د.م', nameAr: 'درهم مغربي', flag: '🇲🇦' },
  DZD: { code: 'DZD', symbol: 'د.ج', nameAr: 'دينار جزائري', flag: '🇩🇿' },
  TND: { code: 'TND', symbol: 'د.ت', nameAr: 'دينار تونسي', flag: '🇹🇳' },
};

export const INDUSTRIES = [
  'المطاعم والكافيهات',
  'التجارة الإلكترونية والتجزئة',
  'الخدمات والاستشارات المهنية',
  'المشاريع التقنية والتطبيقات (SaaS)',
  'الصناعة الخفيفة والمشاغل',
  'المخابز والحلويات',
  'الصحة والجمال واللياقة',
  'التعليم والتدريب',
  'العقارات والمقاولات',
  'أخرى',
];
