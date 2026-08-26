import React from 'react';
import { ProjectData } from '../types';
import { CURRENCIES } from '../data/currencies';
import { formatCurrency, calculateFinancialKPIs } from '../utils/calculator';
import {
  TrendingUp,
  ArrowRight,
  Sparkles,
  Tag,
  ShoppingBag,
  Percent,
  Calculator,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface WizardStep3Props {
  data: ProjectData;
  onChange: (updates: Partial<ProjectData>) => void;
  onPrev: () => void;
  onCalculate: () => void;
}

export const WizardStep3: React.FC<WizardStep3Props> = ({ data, onChange, onPrev, onCalculate }) => {
  const currencySymbol = CURRENCIES[data.currency]?.symbol || data.currency;
  const kpis = calculateFinancialKPIs(data);

  const price = data.sellingPricePerUnit || 0;
  const unitVarCost = data.variableCostPerUnit || 0;
  const unitContribution = price - unitVarCost;
  const unitMarginPct = price > 0 ? (unitContribution / price) * 100 : 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="wizard-step-3">
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-xl">
        
        {/* Step Header */}
        <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">الإيرادات والتوقعات المالية</h2>
            <p className="text-xs sm:text-sm text-slate-400">
              حدد سعر بيع القطعة/الخدمة للمستهلك والمبيعات الشهرية المستهدفة لتقدير التدفقات النقدية.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

          {/* Left Inputs (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              
              {/* Selling Price Per Unit */}
              <div className="space-y-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-200">
                  سعر بيع القطعة / الخدمة <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="input-selling-price"
                    min="0.1"
                    step="1"
                    value={data.sellingPricePerUnit || ''}
                    onChange={(e) => onChange({ sellingPricePerUnit: Math.max(0, Number(e.target.value)) })}
                    placeholder="0"
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700 text-white font-bold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 font-mono transition-all"
                  />
                  <span className="absolute left-3 top-3.5 text-xs font-semibold text-slate-400">
                    {currencySymbol}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  سعر البيع النهائي للمستهلك شاملاً هامش الربح
                </p>
              </div>

              {/* Expected Monthly Sales Volume */}
              <div className="space-y-2">
                <label className="block text-xs sm:text-sm font-semibold text-slate-200">
                  المبيعات الشهرية المتوقعة <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="input-monthly-units"
                    min="1"
                    step="10"
                    value={data.expectedMonthlySalesUnits || ''}
                    onChange={(e) => onChange({ expectedMonthlySalesUnits: Math.max(0, Number(e.target.value)) })}
                    placeholder="0"
                    className="w-full pl-16 pr-4 py-3 rounded-xl bg-slate-950/90 border border-slate-700 text-white font-bold text-base focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 font-mono transition-all"
                  />
                  <span className="absolute left-3 top-3.5 text-xs font-semibold text-slate-400">
                    قطعة/طلب
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  عدد الوحدات أو العملاء المتوقعين شهرياً
                </p>
              </div>

            </div>

            {/* Growth Rate Selection */}
            <div className="space-y-2 bg-slate-950/40 p-4 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between">
                <label className="text-xs sm:text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Percent className="w-4 h-4 text-cyan-400" />
                  <span>معدل النمو الشهري المتوقع في المبيعات:</span>
                </label>
                <span className="text-sm font-bold text-cyan-400 font-mono">
                  {data.monthlyGrowthRate}% شهرياً
                </span>
              </div>

              <input
                type="range"
                min="0"
                max="25"
                step="1"
                value={data.monthlyGrowthRate}
                onChange={(e) => onChange({ monthlyGrowthRate: Number(e.target.value) })}
                className="w-full accent-cyan-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
              />

              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                <span>0% (ثابت بدون نمو)</span>
                <span>5% (نمو واقعي معتدل)</span>
                <span>15%+ (نمو متسارع)</span>
              </div>
            </div>

            {/* Tax / VAT Options */}
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-950/40 border border-slate-800">
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-slate-400" />
                <span className="text-xs text-slate-300 font-medium">نسبة ضريبة القيمة المضافة (VAT):</span>
              </div>
              <div className="flex items-center gap-1.5">
                {[0, 5, 15].map((tax) => (
                  <button
                    key={tax}
                    type="button"
                    onClick={() => onChange({ taxRatePercent: tax })}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                      data.taxRatePercent === tax
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tax === 0 ? 'بدون ضريبة' : `${tax}%`}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Right Live Unit Economics Mini-Card (5 Cols) */}
          <div className="lg:col-span-5 bg-gradient-to-b from-slate-950 to-slate-900 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-emerald-400" />
                  <span>اقتصاديات القطعة الواحدة (Unit Economics)</span>
                </span>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                  unitContribution > 0 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                }`}>
                  {unitContribution > 0 ? 'ربحية إيجابية' : 'خسارة بالقطعة'}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">سعر البيع:</span>
                  <span className="font-bold text-white font-mono">{formatCurrency(price, currencySymbol)}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-800">
                  <span className="text-slate-400">التكلفة المتغيرة (المباشرة):</span>
                  <span className="font-bold text-rose-400 font-mono">-{formatCurrency(unitVarCost, currencySymbol)}</span>
                </div>
                <div className="flex justify-between items-center py-2 bg-emerald-500/10 px-3 rounded-xl border border-emerald-500/20">
                  <span className="font-bold text-emerald-300">هامش المساهمة للقطعة:</span>
                  <span className="font-extrabold text-emerald-400 text-sm font-mono">
                    {formatCurrency(unitContribution, currencySymbol)}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 text-slate-400">
                  <span>نسبة هامش مساهمة القطعة:</span>
                  <span className="font-bold text-slate-200 font-mono">{unitMarginPct.toFixed(1)}%</span>
                </div>
              </div>

              {unitContribution <= 0 && (
                <div className="mt-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <p>تنبيه: سعر البيع أقل من أو يساوي التكلفة المتغيرة! لن يتمكن المشروع من تغطية تكاليفه الثابتة مطلقاً بهذا السعر.</p>
                </div>
              )}
            </div>

            {/* Quick Summary Box */}
            <div className="mt-4 pt-3 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-400">الإيراد الشهري التقديري:</span>
                <span className="font-bold text-emerald-400 font-mono">
                  {formatCurrency(kpis.monthlyRevenue, currencySymbol)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">صافي الربح الشهري المتوقع:</span>
                <span className={`font-bold font-mono ${kpis.monthlyNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {formatCurrency(kpis.monthlyNetProfit, currencySymbol)}
                </span>
              </div>
            </div>

          </div>

        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            id="step3-prev-btn"
            onClick={onPrev}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-all active:scale-95"
          >
            <ArrowRight className="w-4 h-4" />
            <span>السابق: التكاليف والتجهيزات</span>
          </button>

          <button
            id="step3-calculate-btn"
            onClick={onCalculate}
            className="flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-sm sm:text-base shadow-xl shadow-emerald-500/25 transition-all duration-150 active:scale-95 animate-pulse"
          >
            <Sparkles className="w-5 h-5 text-slate-950" />
            <span>عرض نتائج دراسة الجدوى والتحليل المالي</span>
          </button>
        </div>

      </div>
    </div>
  );
};
