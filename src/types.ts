export type CurrencyCode = 'SAR' | 'AED' | 'EGP' | 'USD' | 'KWD' | 'QAR' | 'BHD' | 'OMR' | 'JOD' | 'MAD' | 'DZD' | 'TND';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  nameAr: string;
  flag: string;
}

export interface ProjectData {
  name: string;
  industry: string;
  currency: CurrencyCode;
  description: string;
  ownerName: string;
  
  // Step 2: Costs & Setup
  initialInvestment: number; // التكاليف التأسيسية
  capexItems: { id: string; name: string; amount: number }[];
  
  monthlyFixedCost: number; // التكاليف الثابتة الشهرية
  fixedCostItems: { id: string; name: string; amount: number }[];
  
  variableCostPerUnit: number; // التكلفة المتغيرة للوحدة
  variableCostItems: { id: string; name: string; amount: number }[];
  
  // Step 3: Revenues & Projections
  sellingPricePerUnit: number; // سعر البيع للوحدة
  expectedMonthlySalesUnits: number; // المبيعات المتوقعة شهرياً
  monthlyGrowthRate: number; // معدل النمو الشهري بالـ % (e.g. 3% to 10%)
  taxRatePercent: number; // نسبة الضريبة إن وجدت (e.g. 15% VAT or 0%)
}

export interface MonthProjection {
  month: number;
  monthName: string;
  salesUnits: number;
  revenue: number;
  fixedCost: number;
  variableCost: number;
  totalCost: number;
  netProfit: number;
  cumulativeCashFlow: number;
  isBreakEvenReached: boolean;
}

export interface FinancialKPIs {
  // Break-even
  breakEvenUnits: number; // نقطة التعادل بالوحدات
  breakEvenRevenue: number; // نقطة التعادل بالعملة
  breakEvenCapacityPercent: number; // نسبة المبيعات المطلوبة للتعادل
  
  // Profitability
  monthlyRevenue: number;
  monthlyTotalCost: number;
  monthlyGrossProfit: number;
  monthlyNetProfit: number;
  annualRevenue: number;
  annualTotalCost: number;
  annualNetProfit: number;
  
  // Margins
  unitContributionMargin: number; // هامش المساهمة للوحدة
  contributionMarginRatio: number; // نسبة هامش المساهمة %
  netProfitMargin: number; // نسبة صافي الربح %
  
  // Return & Payback
  paybackPeriodMonths: number; // مدة استرداد رأس المال بالشهور
  annualROI: number; // العائد على الاستثمار السنوي %
  
  // Viability Score
  feasibilityScore: number; // 0 - 100
  feasibilityStatus: 'ممتازة' | 'جيدة ومجدية' | 'متوسطة المخاطر' | 'عالية المخاطر / غير مجدية';
  feasibilityColor: string;
}

export interface StrategicInsight {
  type: 'strength' | 'warning' | 'opportunity' | 'action';
  title: string;
  description: string;
  category: 'التسعير' | 'التكاليف' | 'التسويق والمبيعات' | 'إدارة السيولة';
}

export interface PresetTemplate {
  id: string;
  name: string;
  icon: string;
  category: string;
  badge: string;
  data: ProjectData;
}

export interface ProjectScenario {
  id: string;
  name: string;
  tag: 'أساسي' | 'متفائل' | 'متحفظ' | 'مخصص';
  createdAt: string;
  description?: string;
  data: ProjectData;
}
