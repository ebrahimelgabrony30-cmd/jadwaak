import React from 'react';
import { FinancialKPIs, MonthProjection, ProjectData, ProjectScenario } from '../types';
import { CURRENCIES } from '../data/currencies';
import { formatCurrency, formatNumber, generateStrategicInsights, calculateFinancialKPIs } from '../utils/calculator';
import { Logo } from './Logo';

interface PrintableReportProps {
  data: ProjectData;
  kpis: FinancialKPIs;
  projections: MonthProjection[];
  scenarios?: ProjectScenario[];
}

export const PrintableReport: React.FC<PrintableReportProps> = ({
  data,
  kpis,
  projections,
  scenarios = [],
}) => {
  const currencySymbol = CURRENCIES[data.currency]?.symbol || data.currency;
  const insights = generateStrategicInsights(data, kpis);
  const reportDate = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      id="printable-feasibility-report"
      className="hidden print:block bg-white text-slate-900 p-8 sm:p-12 max-w-4xl mx-auto font-sans print:m-0 print:p-6 print:max-w-none print:w-full"
      dir="rtl"
      style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
    >
      {/* Header with Official Jadwak Branding & Meta */}
      <div className="flex items-center justify-between border-b-2 border-slate-900 pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-black text-2xl shadow-sm">
            ج
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">جَدْوَاك - JADWAK</h1>
            <p className="text-xs text-slate-600 font-medium">تقرير دراسة الجدوى والتحليل المالي الاستراتيجي</p>
          </div>
        </div>

        <div className="text-left font-mono text-xs text-slate-600 space-y-0.5">
          <div>التاريخ: <span className="font-bold text-slate-900 font-sans">{reportDate}</span></div>
          <div>الرقم المرجعي: <span className="font-bold text-slate-900">JDW-{Math.floor(100000 + Math.random() * 900000)}</span></div>
          <div className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded inline-block">نسخة معتمدة</div>
        </div>
      </div>

      {/* Project Executive Summary Header */}
      <div className="bg-slate-50 border border-slate-300 rounded-2xl p-5 mb-6">
        <div className="flex justify-between items-start mb-2">
          <div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
              {data.industry || 'مشروع تجاري'}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-2">{data.name || 'مشروع استثماري جديد'}</h2>
            <div className="text-xs text-slate-600 mt-1">
              إعداد: <span className="font-bold text-slate-900">{data.ownerName || 'المؤسس'}</span> • العملة: <span className="font-bold text-slate-900">{CURRENCIES[data.currency]?.nameAr} ({data.currency})</span>
            </div>
          </div>

          <div className="text-center bg-white border border-slate-300 p-3.5 rounded-xl shadow-sm min-w-[120px]">
            <div className="text-[11px] text-slate-500 font-bold">مؤشر الجدوى والجاذبية</div>
            <div className="text-2xl font-black text-emerald-700 font-mono leading-none my-1">
              {kpis.feasibilityScore}<span className="text-xs text-slate-400">/100</span>
            </div>
            <div className="text-[10px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full">{kpis.feasibilityStatus}</div>
          </div>
        </div>

        {data.description && (
          <p className="text-xs text-slate-700 leading-relaxed pt-2.5 mt-2 border-t border-slate-200">
            {data.description}
          </p>
        )}
      </div>

      {/* 4 Core Financial Summary Cards */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/70">
          <div className="text-[11px] text-slate-500 font-bold">نقطة التعادل الشهرية</div>
          <div className="text-lg font-black text-slate-900 font-mono mt-1">
            {formatNumber(kpis.breakEvenUnits)} <span className="text-xs font-normal">قطعة</span>
          </div>
          <div className="text-[10px] text-slate-700 font-mono font-semibold">
            {formatCurrency(kpis.breakEvenRevenue, currencySymbol)}
          </div>
        </div>

        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/70">
          <div className="text-[11px] text-slate-500 font-bold">صافي الربح الشهري</div>
          <div className="text-lg font-black text-emerald-700 font-mono mt-1">
            {formatCurrency(kpis.monthlyNetProfit, currencySymbol)}
          </div>
          <div className="text-[10px] text-slate-700 font-mono font-semibold">
            السنوي: {formatCurrency(kpis.annualNetProfit, currencySymbol)}
          </div>
        </div>

        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/70">
          <div className="text-[11px] text-slate-500 font-bold">هامش صافي الربح</div>
          <div className="text-lg font-black text-slate-900 font-mono mt-1">
            {kpis.netProfitMargin.toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-700 font-mono font-semibold">
            المساهمة: {kpis.contributionMarginRatio.toFixed(1)}%
          </div>
        </div>

        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50/70">
          <div className="text-[11px] text-slate-500 font-bold">فترة استرداد رأس المال</div>
          <div className="text-lg font-black text-slate-900 font-mono mt-1">
            {kpis.paybackPeriodMonths < 900 ? `${kpis.paybackPeriodMonths} شهر` : '---'}
          </div>
          <div className="text-[10px] text-slate-700 font-mono font-semibold">
            ROI السنوي: {kpis.annualROI.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Section 1: Cost & Pricing Structure */}
      <div className="mb-6">
        <h3 className="text-xs font-black text-slate-900 border-b-2 border-slate-800 pb-1 mb-3 uppercase tracking-wider">
          1. هيكل التكاليف والاستثمار واقتصاديات القطعة
        </h3>

        <div className="grid grid-cols-3 gap-3 text-xs">
          
          {/* CAPEX List */}
          <div className="border border-slate-300 rounded-xl p-3 bg-white">
            <div className="font-bold text-slate-900 mb-2 flex justify-between border-b border-slate-200 pb-1">
              <span>التكاليف التأسيسية (CAPEX)</span>
              <span className="font-mono text-emerald-800 font-bold">{formatCurrency(data.initialInvestment, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-700">
              {data.capexItems && data.capexItems.length > 0 ? (
                data.capexItems.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.name}</span>
                    <span className="font-mono">{formatCurrency(item.amount, '')}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between">
                  <span>إجمالي التجهيزات والأصول:</span>
                  <span className="font-mono">{formatCurrency(data.initialInvestment, '')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Fixed Costs */}
          <div className="border border-slate-300 rounded-xl p-3 bg-white">
            <div className="font-bold text-slate-900 mb-2 flex justify-between border-b border-slate-200 pb-1">
              <span>التكاليف الثابتة شهرياً</span>
              <span className="font-mono text-emerald-800 font-bold">{formatCurrency(data.monthlyFixedCost, currencySymbol)}</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-700">
              {data.fixedCostItems && data.fixedCostItems.length > 0 ? (
                data.fixedCostItems.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.name}</span>
                    <span className="font-mono">{formatCurrency(item.amount, '')}</span>
                  </div>
                ))
              ) : (
                <div className="flex justify-between">
                  <span>إجمالي المصاريف الثابتة:</span>
                  <span className="font-mono">{formatCurrency(data.monthlyFixedCost, '')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Unit Economics */}
          <div className="border border-slate-300 rounded-xl p-3 bg-white">
            <div className="font-bold text-slate-900 mb-2 flex justify-between border-b border-slate-200 pb-1">
              <span>اقتصاديات القطعة</span>
              <span className="font-mono text-emerald-800 font-bold">هامش {kpis.contributionMarginRatio.toFixed(0)}%</span>
            </div>
            <div className="space-y-1 text-[11px] text-slate-700">
              <div className="flex justify-between">
                <span>سعر بيع الوحدة:</span>
                <span className="font-mono font-bold text-slate-900">{formatCurrency(data.sellingPricePerUnit, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>التكلفة المتغيرة للوحدة:</span>
                <span className="font-mono">{formatCurrency(data.variableCostPerUnit, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>ربح القطعة (المساهمة):</span>
                <span className="font-mono font-bold text-emerald-700">{formatCurrency(kpis.unitContributionMargin, currencySymbol)}</span>
              </div>
              <div className="flex justify-between">
                <span>المبيعات المستهدفة:</span>
                <span className="font-mono font-bold text-slate-900">{data.expectedMonthlySalesUnits} وحدة</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Section 2: 12-Month Projections Table */}
      <div className="mb-6">
        <h3 className="text-xs font-black text-slate-900 border-b-2 border-slate-800 pb-1 mb-3 uppercase tracking-wider">
          2. جدول التوقعات المالية والتدفقات النقدية (12 شهراً)
        </h3>

        <table className="w-full text-right text-[11px] border-collapse border border-slate-300">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold">
              <th className="p-1.5 border border-slate-300">الشهر</th>
              <th className="p-1.5 border border-slate-300">المبيعات (وحدة)</th>
              <th className="p-1.5 border border-slate-300">الإيرادات ({currencySymbol})</th>
              <th className="p-1.5 border border-slate-300">التكاليف الثابتة</th>
              <th className="p-1.5 border border-slate-300">التكاليف المتغيرة</th>
              <th className="p-1.5 border border-slate-300">التكاليف الكلية</th>
              <th className="p-1.5 border border-slate-300">صافي الربح</th>
              <th className="p-1.5 border border-slate-300">التدفق التراكمي</th>
            </tr>
          </thead>
          <tbody className="font-mono">
            {projections.map((p) => (
              <tr key={p.month} className="border-b border-slate-200">
                <td className="p-1.5 border border-slate-200 font-sans font-semibold">{p.monthName}</td>
                <td className="p-1.5 border border-slate-200">{p.salesUnits.toLocaleString('ar-EG')}</td>
                <td className="p-1.5 border border-slate-200 font-semibold">{p.revenue.toLocaleString('ar-EG')}</td>
                <td className="p-1.5 border border-slate-200 text-slate-600">{p.fixedCost.toLocaleString('ar-EG')}</td>
                <td className="p-1.5 border border-slate-200 text-slate-600">{p.variableCost.toLocaleString('ar-EG')}</td>
                <td className="p-1.5 border border-slate-200 text-slate-700">{p.totalCost.toLocaleString('ar-EG')}</td>
                <td className={`p-1.5 border border-slate-200 font-bold ${p.netProfit >= 0 ? 'text-emerald-800' : 'text-rose-700'}`}>
                  {p.netProfit.toLocaleString('ar-EG')}
                </td>
                <td className={`p-1.5 border border-slate-200 font-bold ${p.cumulativeCashFlow >= 0 ? 'text-emerald-800' : 'text-slate-700'}`}>
                  {p.cumulativeCashFlow.toLocaleString('ar-EG')}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="bg-slate-100 font-bold border-t-2 border-slate-400 font-mono text-slate-900">
              <td className="p-1.5 border border-slate-300 font-sans">الإجمالي</td>
              <td className="p-1.5 border border-slate-300">
                {projections.reduce((sum, p) => sum + p.salesUnits, 0).toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300 font-bold text-emerald-900">
                {kpis.annualRevenue.toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300">
                {(data.monthlyFixedCost * 12).toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300">
                {(kpis.annualTotalCost - data.monthlyFixedCost * 12).toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300">
                {kpis.annualTotalCost.toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300 text-emerald-800">
                {kpis.annualNetProfit.toLocaleString('ar-EG')}
              </td>
              <td className="p-1.5 border border-slate-300 text-emerald-800">
                {projections[11]?.cumulativeCashFlow.toLocaleString('ar-EG')}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Section 3: Scenario Comparison (If user saved multiple scenarios) */}
      {scenarios.length > 1 && (
        <div className="mb-6">
          <h3 className="text-xs font-black text-slate-900 border-b-2 border-slate-800 pb-1 mb-3 uppercase tracking-wider">
            3. جدول مقارنة السيناريوهات والبدائل المعتمدة
          </h3>

          <table className="w-full text-right text-[11px] border-collapse border border-slate-300">
            <thead>
              <tr className="bg-slate-100 text-slate-800 font-bold">
                <th className="p-1.5 border border-slate-300">السيناريو</th>
                <th className="p-1.5 border border-slate-300">مؤشر الجدوى</th>
                <th className="p-1.5 border border-slate-300">صافي الربح الشهري</th>
                <th className="p-1.5 border border-slate-300">نقطة التعادل</th>
                <th className="p-1.5 border border-slate-300">هامش الربح</th>
                <th className="p-1.5 border border-slate-300">فترة الاسترداد</th>
              </tr>
            </thead>
            <tbody>
              {scenarios.map((sc) => {
                const scKPIs = calculateFinancialKPIs(sc.data);
                return (
                  <tr key={sc.id} className="border-b border-slate-200">
                    <td className="p-1.5 border border-slate-200 font-bold">{sc.name} ({sc.tag})</td>
                    <td className="p-1.5 border border-slate-200 font-mono font-bold text-emerald-800">{scKPIs.feasibilityScore}/100</td>
                    <td className="p-1.5 border border-slate-200 font-mono font-bold text-emerald-800">{formatCurrency(scKPIs.monthlyNetProfit, currencySymbol)}</td>
                    <td className="p-1.5 border border-slate-200 font-mono">{formatNumber(scKPIs.breakEvenUnits)} وحدة</td>
                    <td className="p-1.5 border border-slate-200 font-mono">{scKPIs.netProfitMargin.toFixed(1)}%</td>
                    <td className="p-1.5 border border-slate-200 font-mono">{scKPIs.paybackPeriodMonths < 900 ? `${scKPIs.paybackPeriodMonths} شهر` : '---'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Section 4: Strategic Recommendations */}
      <div className="mb-6">
        <h3 className="text-xs font-black text-slate-900 border-b-2 border-slate-800 pb-1 mb-2 uppercase tracking-wider">
          {scenarios.length > 1 ? '4' : '3'}. التوصيات الاستراتيجية وإدارة المخاطر
        </h3>

        <div className="space-y-1.5 text-[11px] text-slate-700">
          {insights.slice(0, 3).map((item, idx) => (
            <div key={idx} className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-200">
              <span className="font-bold text-emerald-900 flex-shrink-0">• {item.title}:</span>
              <span>{item.description}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer & Signature Line */}
      <div className="pt-4 border-t-2 border-slate-900 flex justify-between items-end text-xs text-slate-600">
        <div>
          <div className="text-[10px] text-slate-500 max-w-sm leading-relaxed">
            * هذا التقرير تم إعداده آلياً عبر منصة جدواك (JADWAK) بناءً على المدخلات المالية والافتراضات التقديرية المقدمة من رائد الأعمال.
          </div>
        </div>

        <div className="text-center">
          <div className="text-xs font-bold text-slate-900 mb-6">اعتماد وتوقيع المؤسس / المستثمر</div>
          <div className="w-48 border-b-2 border-slate-900 mx-auto" />
        </div>
      </div>

    </div>
  );
};
