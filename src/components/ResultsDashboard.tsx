import React, { useState } from 'react';
import { FinancialKPIs, ProjectData, ProjectScenario } from '../types';
import { CURRENCIES } from '../data/currencies';
import { formatCurrency, formatNumber } from '../utils/calculator';
import {
  Target,
  DollarSign,
  PieChart,
  Clock,
  TrendingUp,
  Percent,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Award,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Layers,
  ArrowRightLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  BarChart2,
  SlidersHorizontal,
  Wallet,
  Activity,
  Briefcase
} from 'lucide-react';

interface ResultsDashboardProps {
  data: ProjectData;
  kpis: FinancialKPIs;
  scenarios?: ProjectScenario[];
  activeScenarioId?: string | null;
  onSelectScenario?: (sc: ProjectScenario) => void;
  onOpenScenarioComparison?: () => void;
  onEditSection: (step: number) => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  data,
  kpis,
  scenarios = [],
  activeScenarioId,
  onSelectScenario,
  onOpenScenarioComparison,
  onEditSection,
}) => {
  const currencySymbol = CURRENCIES[data.currency]?.symbol || data.currency;

  const isProfitable = kpis.monthlyNetProfit > 0;
  const breakEvenSafety = 100 - Math.min(100, Math.max(0, kpis.breakEvenCapacityPercent));
  
  // Cost breakdown calculations
  const totalMonthlyCost = kpis.monthlyTotalCost;
  const fixedCostPercentage = totalMonthlyCost > 0 ? (data.monthlyFixedCost / totalMonthlyCost) * 100 : 0;
  const variableCostPercentage = totalMonthlyCost > 0 ? ((data.variableCostPerUnit * data.expectedMonthlySalesUnits) / totalMonthlyCost) * 100 : 0;

  return (
    <div className="space-y-6" id="results-kpi-dashboard">
      
      {/* Top Banner: Feasibility Health Score & Executive Summary */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
        
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          
          <div className="space-y-2 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 border border-slate-700 text-slate-300">
                {data.industry || 'مشروع تجاري'}
              </span>
              <span className="text-xs text-slate-400">ملخص دراسة الجدوى المالية الشاملة</span>

              {/* Active Scenario Pill */}
              {scenarios.length > 0 && (
                <button
                  onClick={onOpenScenarioComparison}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25 transition-colors flex items-center gap-1"
                  title="فتح أداة مقارنة السيناريوهات"
                >
                  <ArrowRightLeft className="w-3 h-3" />
                  <span>السيناريو: {scenarios.find(s => s.id === activeScenarioId)?.name || 'الأساسي'}</span>
                </button>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>{data.name || 'مشروعك الجديد'}</span>
              <span className="text-xs font-mono font-normal text-slate-400 border border-slate-700/60 px-2 py-0.5 rounded-md">
                {data.ownerName ? `المؤسس: ${data.ownerName}` : 'دراسة معتمدة'}
              </span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {data.description || 'حساب دقيق لكافة مؤشرات الجدوى الاقتصادية، وتحديد نقطة التعادل، وتقدير التدفقات النقدية وهوامش الأرباح لـ 12 شهراً.'}
            </p>
          </div>

          {/* Feasibility Score Card */}
          <div className="w-full lg:w-auto flex-shrink-0 bg-slate-950/80 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex items-center gap-4 shadow-lg">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-800"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className={kpis.feasibilityScore >= 70 ? 'text-emerald-400' : kpis.feasibilityScore >= 50 ? 'text-amber-400' : 'text-rose-400'}
                  strokeDasharray={`${kpis.feasibilityScore}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base sm:text-xl font-black text-white font-mono leading-none">
                  {kpis.feasibilityScore}
                </span>
                <span className="text-[9px] text-slate-400 font-sans">من 100</span>
              </div>
            </div>

            <div>
              <div className="text-[11px] text-slate-400 font-semibold">مؤشر الجدوى والجاذبية</div>
              <div className={`text-base font-extrabold ${kpis.feasibilityColor} flex items-center gap-1`}>
                <Award className="w-4 h-4" />
                <span>{kpis.feasibilityStatus}</span>
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5 max-w-[170px]">
                {kpis.feasibilityScore >= 70
                  ? 'مؤشرات ربحية ممتازة وأمان تشغيلي قوي'
                  : kpis.feasibilityScore >= 50
                  ? 'مجدٍ مع الحاجة لضبط وترشيد التكاليف'
                  : 'يتطلب مراجعة التسعير أو خفض النفقات'}
              </div>
            </div>

          </div>

        </div>

        {/* Quick Scenario Switcher Strip inside header if multiple scenarios exist */}
        {scenarios.length > 1 && onSelectScenario && (
          <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs">
            <span className="text-slate-400 flex items-center gap-1.5 font-bold">
              <Layers className="w-3.5 h-3.5 text-emerald-400" />
              <span>التبديل السريع بين السيناريوهات:</span>
            </span>
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {scenarios.map((sc) => (
                <button
                  key={sc.id}
                  onClick={() => onSelectScenario(sc)}
                  className={`px-3 py-1 rounded-xl font-bold transition-all text-[11px] ${
                    activeScenarioId === sc.id
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {sc.name} ({sc.tag})
                </button>
              ))}
              <button
                onClick={onOpenScenarioComparison}
                className="px-2.5 py-1 rounded-xl bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 font-bold text-[11px] border border-cyan-500/30"
              >
                مقارنة شاملة →
              </button>
            </div>
          </div>
        )}

      </div>

      {/* 4 Core Financial KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

        {/* 1. Break-even Point */}
        <div className="bg-slate-900/85 border border-slate-800 hover:border-emerald-500/50 rounded-3xl p-5 backdrop-blur-md shadow-xl transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Target className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                Break-Even
              </span>
            </div>

            <h3 className="text-xs font-bold text-slate-400 mb-1">نقطة التعادل الشهرية</h3>
            
            <div className="flex items-baseline gap-1.5 mb-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                {isFinite(kpis.breakEvenUnits) ? formatNumber(kpis.breakEvenUnits) : 'غير ممكن'}
              </span>
              <span className="text-xs font-bold text-slate-400">قطعة / شهر</span>
            </div>

            <div className="text-xs font-semibold text-emerald-400 font-mono mb-3">
              أو ما يعادل {formatCurrency(kpis.breakEvenRevenue, currencySymbol)}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              عدد الوحدات المطلوبة شهرياً لتغطية كافة التكاليف الثابتة والمتغيرة دون ربح أو خسارة.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800">
            <div className="flex justify-between text-[11px] mb-1">
              <span className="text-slate-400">نسبة المبيعات المطلوبة للتعادل:</span>
              <span className={`font-bold font-mono ${kpis.breakEvenCapacityPercent <= 60 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {isFinite(kpis.breakEvenCapacityPercent) ? `${kpis.breakEvenCapacityPercent.toFixed(0)}%` : '---'}
              </span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${kpis.breakEvenCapacityPercent <= 60 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(100, Math.max(0, kpis.breakEvenCapacityPercent))}%` }}
              />
            </div>
          </div>
        </div>

        {/* 2. Expected Net Profit (Monthly & Annual) */}
        <div className="bg-slate-900/85 border border-slate-800 hover:border-cyan-500/50 rounded-3xl p-5 backdrop-blur-md shadow-xl transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <DollarSign className="w-5 h-5" />
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                isProfitable ? 'bg-cyan-500/10 text-cyan-300 border border-cyan-500/20' : 'bg-rose-500/10 text-rose-300'
              }`}>
                {isProfitable ? 'ربح تشغيلي' : 'عجز مالي'}
              </span>
            </div>

            <h3 className="text-xs font-bold text-slate-400 mb-1">صافي الربح المتوقع</h3>

            <div className="flex items-baseline gap-1.5 mb-1">
              <span className={`text-2xl sm:text-3xl font-extrabold font-mono ${isProfitable ? 'text-cyan-400' : 'text-rose-400'}`}>
                {formatCurrency(kpis.monthlyNetProfit, '')}
              </span>
              <span className="text-xs font-bold text-slate-400">{currencySymbol} / شهر</span>
            </div>

            <div className="text-xs font-semibold text-slate-300 font-mono mb-3">
              السنوي: {formatCurrency(kpis.annualNetProfit, currencySymbol)}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              الأرباح الصافية المتوقعة شهرياً وسنوياً بعد خصم كافة التكاليف الثابتة ومصاريف الإنتاج.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">الإيراد الشهري الكلي:</span>
            <span className="font-bold text-slate-200 font-mono">
              {formatCurrency(kpis.monthlyRevenue, currencySymbol)}
            </span>
          </div>
        </div>

        {/* 3. Profit Margins */}
        <div className="bg-slate-900/85 border border-slate-800 hover:border-teal-500/50 rounded-3xl p-5 backdrop-blur-md shadow-xl transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Percent className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                Profit Margin
              </span>
            </div>

            <h3 className="text-xs font-bold text-slate-400 mb-1">هامش صافي الربح</h3>

            <div className="flex items-baseline gap-1.5 mb-1">
              <span className={`text-2xl sm:text-3xl font-extrabold font-mono ${kpis.netProfitMargin >= 20 ? 'text-emerald-400' : kpis.netProfitMargin > 0 ? 'text-teal-300' : 'text-rose-400'}`}>
                {kpis.netProfitMargin.toFixed(1)}%
              </span>
              <span className="text-xs font-bold text-slate-400">من الإيرادات</span>
            </div>

            <div className="text-xs font-semibold text-slate-300 font-mono mb-3">
              هامش المساهمة: {kpis.contributionMarginRatio.toFixed(1)}%
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              نسبة المتبقي كربح خالص بعد تغطية كافة النفقات التشغيلية والمصاريف المتغيرة.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">ربح القطعة الواحدة:</span>
            <span className="font-bold text-teal-400 font-mono">
              {formatCurrency(kpis.unitContributionMargin, currencySymbol)}
            </span>
          </div>
        </div>

        {/* 4. Payback Period & ROI */}
        <div className="bg-slate-900/85 border border-slate-800 hover:border-purple-500/50 rounded-3xl p-5 backdrop-blur-md shadow-xl transition-all flex flex-col justify-between group">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                Payback Period
              </span>
            </div>

            <h3 className="text-xs font-bold text-slate-400 mb-1">فترة استرداد رأس المال</h3>

            <div className="flex items-baseline gap-1.5 mb-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-white font-mono">
                {kpis.paybackPeriodMonths < 900 ? `${kpis.paybackPeriodMonths}` : 'غير محدد'}
              </span>
              <span className="text-xs font-bold text-slate-400">
                {kpis.paybackPeriodMonths < 900 ? 'شهراً' : ''}
              </span>
            </div>

            <div className="text-xs font-semibold text-purple-300 font-mono mb-3">
              العائد السنوي (ROI): {kpis.annualROI.toFixed(1)}%
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed">
              المدة الزمنية اللازمة لتغطية كافة تكاليف التأسيس والتجهيزات الأولية بالكامل من صافي التدفق.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">رأس المال التأسيسي:</span>
            <span className="font-bold text-slate-200 font-mono">
              {formatCurrency(data.initialInvestment, currencySymbol)}
            </span>
          </div>
        </div>

      </div>

      {/* Advanced Cost Structure & Operational Health Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        
        {/* 1. Monthly Cost Structure Breakdown */}
        <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-6 backdrop-blur-md shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <PieChart className="w-4 h-4 text-emerald-400" />
                <span>هيكل التكاليف الشهرية</span>
              </h3>
              <button
                onClick={() => onEditSection(2)}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                تعديل التكاليف ←
              </button>
            </div>

            {/* Total Monthly Spend */}
            <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800/80 mb-4">
              <div className="text-[11px] text-slate-400">إجمالي المصاريف التشغيلية شهرياً:</div>
              <div className="text-xl font-extrabold text-white font-mono mt-0.5">
                {formatCurrency(totalMonthlyCost, currencySymbol)}
              </div>
            </div>

            {/* Visual Progress Bar for Fixed vs Variable */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">التكاليف الثابتة ({fixedCostPercentage.toFixed(0)}%)</span>
                <span className="text-teal-400">التكاليف المتغيرة ({variableCostPercentage.toFixed(0)}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden flex p-0.5 border border-slate-800">
                <div
                  className="h-full bg-slate-400 rounded-l-full transition-all duration-500"
                  style={{ width: `${fixedCostPercentage}%` }}
                  title="التكاليف الثابتة"
                />
                <div
                  className="h-full bg-teal-500 rounded-r-full transition-all duration-500"
                  style={{ width: `${variableCostPercentage}%` }}
                  title="التكاليف المتغيرة"
                />
              </div>
            </div>

            {/* Micro Breakdown Items */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between p-2 rounded-xl bg-slate-950/50 border border-slate-800/50">
                <span className="text-slate-400">التكاليف الثابتة (إيجار، رواتب، فواتير):</span>
                <span className="font-mono font-bold text-slate-200">{formatCurrency(data.monthlyFixedCost, currencySymbol)}</span>
              </div>
              <div className="flex justify-between p-2 rounded-xl bg-slate-950/50 border border-slate-800/50">
                <span className="text-slate-400">التكاليف المتغيرة الشهرية ({data.expectedMonthlySalesUnits} وحدة):</span>
                <span className="font-mono font-bold text-teal-400">{formatCurrency(data.variableCostPerUnit * data.expectedMonthlySalesUnits, currencySymbol)}</span>
              </div>
              <div className="flex justify-between p-2 rounded-xl bg-slate-950/50 border border-slate-800/50">
                <span className="text-slate-400">تكلفة التأسيس الأولية (CAPEX):</span>
                <span className="font-mono font-bold text-slate-200">{formatCurrency(data.initialInvestment, currencySymbol)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Unit Economics & Pricing Power */}
        <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-6 backdrop-blur-md shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-cyan-400" />
                <span>اقتصاديات القطعة الواحدة</span>
              </h3>
              <button
                onClick={() => onEditSection(3)}
                className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
              >
                تعديل التسعير ←
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800/80">
                <div className="text-[10px] text-slate-400">سعر البيع للوحدة</div>
                <div className="text-lg font-black text-white font-mono mt-0.5">
                  {formatCurrency(data.sellingPricePerUnit, currencySymbol)}
                </div>
              </div>
              <div className="bg-slate-950/70 p-3 rounded-2xl border border-slate-800/80">
                <div className="text-[10px] text-slate-400">التكلفة المتغيرة للوحدة</div>
                <div className="text-lg font-black text-rose-400 font-mono mt-0.5">
                  {formatCurrency(data.variableCostPerUnit, currencySymbol)}
                </div>
              </div>
            </div>

            {/* Profit per item visual */}
            <div className="bg-emerald-950/30 border border-emerald-500/30 p-3.5 rounded-2xl mb-4">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs font-bold text-emerald-300">هامش المساهمة (ربح الوحدة):</span>
                <span className="font-mono font-black text-emerald-400 text-sm">
                  {formatCurrency(kpis.unitContributionMargin, currencySymbol)}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                كل عملية بيع تحقق مساهمة صافية بنسبة <span className="text-emerald-400 font-bold font-mono">{kpis.contributionMarginRatio.toFixed(0)}%</span> لتغطية النفقات وتوليد الربح.
              </p>
            </div>

            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between text-[11px]">
                <span>المبيعات المستهدفة:</span>
                <span className="font-bold font-mono text-white">{data.expectedMonthlySalesUnits} وحدة / شهر</span>
              </div>
              <div className="flex justify-between text-[11px]">
                <span>معدل النمو الشهري المعتمد:</span>
                <span className="font-bold font-mono text-emerald-400">+{data.monthlyGrowthRate}% شهرياً</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Safety Margin & Risk Assessment */}
        <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-6 backdrop-blur-md shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400" />
                <span>هامش الأمان والمخاطر التشغيلية</span>
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                breakEvenSafety >= 40 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {breakEvenSafety >= 40 ? 'أمان عالي' : 'مخاطرة متوسطة'}
              </span>
            </div>

            {/* Safety Margin Gauge */}
            <div className="bg-slate-950/70 p-4 rounded-2xl border border-slate-800/80 mb-4 text-center">
              <div className="text-[11px] text-slate-400 mb-1">هامش الأمان من الخسارة (Safety Buffer)</div>
              <div className="text-2xl font-black text-purple-400 font-mono">
                {Math.max(0, breakEvenSafety).toFixed(1)}%
              </div>
              <p className="text-[10px] text-slate-400 mt-1">
                يمكن للمبيعات أن تنخفض بنسبة {Math.max(0, breakEvenSafety).toFixed(0)}% قبل أن يبدأ المشروع بتسجيل خسائر.
              </p>
            </div>

            {/* Key Assessment Checklist */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span className="text-slate-300">
                  {kpis.paybackPeriodMonths <= 18
                    ? `فترة استرداد سريعة (${kpis.paybackPeriodMonths} شهراً)`
                    : `فترة استرداد معتدلة (${kpis.paybackPeriodMonths} شهراً)`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span className="text-slate-300">
                  عائد سنوي متوقع بنسبة <span className="font-mono font-bold text-emerald-400">{kpis.annualROI.toFixed(1)}%</span> على الاستثمار
                </span>
              </div>
              <div className="flex items-center gap-2">
                {kpis.breakEvenCapacityPercent <= 60 ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                )}
                <span className="text-slate-300">
                  تحقيق التعادل يتطلب <span className="font-mono font-bold">{kpis.breakEvenCapacityPercent.toFixed(0)}%</span> فقط من المبيعات
                </span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
