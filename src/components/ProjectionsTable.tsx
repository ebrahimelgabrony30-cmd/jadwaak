import React, { useState, useRef, useEffect } from 'react';
import { MonthProjection, ProjectData, FinancialKPIs } from '../types';
import { formatCurrency, formatNumber } from '../utils/calculator';
import { exportProjectionsToCSV, exportProjectToCSV } from '../utils/exportImport';
import {
  FileDown,
  Pin,
  PinOff,
  ChevronLeft,
  ChevronRight,
  Download,
  Info,
  Layers,
  ArrowLeftRight,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  Sparkles,
  FileSpreadsheet
} from 'lucide-react';

interface ProjectionsTableProps {
  projections: MonthProjection[];
  projectData: ProjectData;
  kpis: FinancialKPIs;
  onExportPDF: () => void;
}

export const ProjectionsTable: React.FC<ProjectionsTableProps> = ({
  projections,
  projectData,
  kpis,
  onExportPDF,
}) => {
  const [freezeFirstColumn, setFreezeFirstColumn] = useState<boolean>(true);
  const [quarterFilter, setQuarterFilter] = useState<'all' | 'q1' | 'q2' | 'q3' | 'q4' | 'h1' | 'h2'>('all');
  const [canScrollLeft, setCanScrollLeft] = useState<boolean>(false);
  const [canScrollRight, setCanScrollRight] = useState<boolean>(false);
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);
  const tableContainerRef = useRef<HTMLDivElement>(null);

  // Filter projections based on selected quarter/half
  const filteredProjections = projections.filter((p) => {
    if (quarterFilter === 'all') return true;
    if (quarterFilter === 'q1') return p.month >= 1 && p.month <= 3;
    if (quarterFilter === 'q2') return p.month >= 4 && p.month <= 6;
    if (quarterFilter === 'q3') return p.month >= 7 && p.month <= 9;
    if (quarterFilter === 'q4') return p.month >= 10 && p.month <= 12;
    if (quarterFilter === 'h1') return p.month >= 1 && p.month <= 6;
    if (quarterFilter === 'h2') return p.month >= 7 && p.month <= 12;
    return true;
  });

  // Calculate totals for currently filtered items
  const totalSalesUnits = filteredProjections.reduce((sum, p) => sum + p.salesUnits, 0);
  const totalRevenue = filteredProjections.reduce((sum, p) => sum + p.revenue, 0);
  const totalFixedCost = filteredProjections.reduce((sum, p) => sum + p.fixedCost, 0);
  const totalVariableCost = filteredProjections.reduce((sum, p) => sum + p.variableCost, 0);
  const totalCost = filteredProjections.reduce((sum, p) => sum + p.totalCost, 0);
  const totalNetProfit = filteredProjections.reduce((sum, p) => sum + p.netProfit, 0);
  const lastCumulativeCash = filteredProjections.length > 0
    ? filteredProjections[filteredProjections.length - 1].cumulativeCashFlow
    : 0;

  // Check scroll positions for shadow indicators
  const checkScroll = () => {
    const el = tableContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    // In RTL browsers, scrollLeft can be negative or positive depending on implementation
    const isScrollable = scrollWidth > clientWidth;
    setCanScrollLeft(isScrollable && Math.abs(scrollLeft) < (scrollWidth - clientWidth - 5));
    setCanScrollRight(isScrollable && Math.abs(scrollLeft) > 5);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [filteredProjections]);

  const handleScroll = () => {
    if (!hasScrolled) setHasScrolled(true);
    checkScroll();
  };

  const scrollTable = (direction: 'left' | 'right') => {
    const el = tableContainerRef.current;
    if (!el) return;
    const amount = direction === 'left' ? -260 : 260;
    el.scrollBy({ left: amount, behavior: 'smooth' });
  };

  // Export to CSV Function
  const handleExportCSV = () => {
    exportProjectionsToCSV(projectData, projections);
  };

  const handleExportFullCSV = () => {
    exportProjectToCSV(projectData, kpis, projections);
  };

  return (
    <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-4 sm:p-6 backdrop-blur-md shadow-2xl relative">
      
      {/* Table Header & Controls Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5 pb-5 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-black text-lg sm:text-xl text-white tracking-tight flex items-center gap-2">
              <span>جدول التوقعات المالية الشهرية والتدفق التراكمي</span>
            </h3>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-800/50">
              12 شهراً
            </span>
          </div>
          <p className="text-xs text-slate-400">
            مبني على مبيعات مبدئية <span className="text-slate-200 font-bold font-mono">{projectData.expectedMonthlySalesUnits.toLocaleString('ar-EG')}</span> وحدة، ونمو شهري متوقع <span className="text-emerald-400 font-bold font-mono">{projectData.monthlyGrowthRate}%</span>.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2">
          
          {/* Toggle Freeze First Column Button */}
          <button
            id="toggle-freeze-column-btn"
            onClick={() => setFreezeFirstColumn(!freezeFirstColumn)}
            title={freezeFirstColumn ? 'إلغاء تثبيت عمود الشهر' : 'تثبيت عمود الشهر لتسهيل القراءة'}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
              freezeFirstColumn
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-sm'
                : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
            }`}
          >
            {freezeFirstColumn ? (
              <>
                <Pin className="w-3.5 h-3.5 text-emerald-400 rotate-45" />
                <span>تجميد العمود الأول: مفعل</span>
              </>
            ) : (
              <>
                <PinOff className="w-3.5 h-3.5 text-slate-400" />
                <span>تجميد العمود الأول: معطل</span>
              </>
            )}
          </button>

          {/* Export CSV */}
          <button
            id="export-csv-btn"
            onClick={handleExportCSV}
            title="تصدير جدول الـ 12 شهراً كملف CSV متوافق مع إكسل"
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 border border-slate-700/60 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">تصدير CSV (12 شهر)</span>
            <span className="sm:hidden">CSV</span>
          </button>

          {/* Export Full CSV */}
          <button
            id="export-full-csv-btn"
            onClick={handleExportFullCSV}
            title="تصدير دراسة الجدوى الشاملة بجميع الأقسام والمؤشرات كملف CSV"
            className="px-3 py-2 rounded-xl bg-teal-950/60 hover:bg-teal-900/60 text-teal-300 border border-teal-800/60 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden md:inline">التقرير الشامل CSV</span>
          </button>

          {/* Export PDF */}
          <button
            id="export-pdf-table-btn"
            onClick={onExportPDF}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>تقرير PDF</span>
          </button>
        </div>
      </div>

      {/* Filter and Period Selection Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 text-xs">
        
        {/* Period Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <span className="text-slate-400 text-[11px] font-semibold ml-1 flex items-center gap-1">
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            الفترة:
          </span>
          {[
            { id: 'all', label: 'كامل العام (12 شهراً)' },
            { id: 'q1', label: 'الربع 1' },
            { id: 'q2', label: 'الربع 2' },
            { id: 'q3', label: 'الربع 3' },
            { id: 'q4', label: 'الربع 4' },
            { id: 'h1', label: 'النصف الأول' },
            { id: 'h2', label: 'النصف الثاني' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setQuarterFilter(item.id as any)}
              className={`px-2.5 py-1.5 rounded-lg font-bold text-[11px] whitespace-nowrap transition-all ${
                quarterFilter === item.id
                  ? 'bg-slate-700 text-emerald-400 shadow-sm border border-slate-600'
                  : 'bg-slate-800/50 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Scroll Nav Buttons for Mobile & Desktop */}
        <div className="flex items-center justify-between sm:justify-end gap-2 text-slate-400">
          <div className="text-[11px] flex items-center gap-1 text-slate-400 sm:hidden">
            <ArrowLeftRight className="w-3 h-3 text-cyan-400 animate-pulse" />
            <span>مرر أفقياً للاطلاع على باقي البيانات</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => scrollTable('right')}
              title="تمرير لليمين"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => scrollTable('left')}
              title="تمرير لليسار"
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* Main Table Container with Smooth Horizontal Scroll & Sticky First Column */}
      <div className="relative rounded-2xl border border-slate-800/90 overflow-hidden shadow-inner bg-slate-950/60">
        
        {/* Left / Right Fade Gradients to indicate scrollable content on touch devices */}
        <div
          className={`absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-950 to-transparent pointer-events-none z-20 transition-opacity duration-200 ${
            canScrollLeft ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <div
          ref={tableContainerRef}
          onScroll={handleScroll}
          className="overflow-x-auto scroll-smooth overscroll-x-contain focus:outline-none"
          tabIndex={0}
          aria-label="جدول التوقعات المالية الشهرية"
        >
          <table className="w-full text-right text-xs border-collapse min-w-[760px]">
            
            {/* Table Head */}
            <thead>
              <tr className="bg-slate-900/95 text-slate-300 border-b border-slate-800">
                
                {/* 1. Month Name Column (Sticky when frozen) */}
                <th
                  className={`p-3.5 font-bold tracking-tight text-white transition-all ${
                    freezeFirstColumn
                      ? 'sticky right-0 z-30 bg-slate-900 shadow-[-4px_0_12px_rgba(0,0,0,0.6)] border-l border-slate-700/80 min-w-[130px]'
                      : 'min-w-[110px]'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span>الشهر</span>
                    {freezeFirstColumn && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" title="عمود مجمد" />
                    )}
                  </div>
                </th>

                <th className="p-3.5 font-bold min-w-[100px]">المبيعات (وحدة)</th>
                <th className="p-3.5 font-bold min-w-[120px]">الإيرادات ({projectData.currency})</th>
                <th className="p-3.5 font-bold min-w-[110px]">التكاليف الثابتة</th>
                <th className="p-3.5 font-bold min-w-[110px]">التكاليف المتغيرة</th>
                <th className="p-3.5 font-bold min-w-[110px]">التكاليف الكلية</th>
                <th className="p-3.5 font-bold min-w-[125px]">صافي الربح</th>
                <th className="p-3.5 font-bold min-w-[140px]">التدفق التراكمي</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-800/60 font-mono">
              {filteredProjections.map((p, idx) => {
                const isBreakEvenMonth = p.netProfit >= 0 && (idx === 0 || filteredProjections[idx - 1]?.netProfit < 0);
                const isCapitalRecovered = p.cumulativeCashFlow >= 0 && (idx === 0 || filteredProjections[idx - 1]?.cumulativeCashFlow < 0);

                return (
                  <tr
                    key={p.month}
                    className={`transition-colors group ${
                      idx % 2 === 0 ? 'bg-slate-900/30' : 'bg-slate-950/40'
                    } hover:bg-slate-800/50`}
                  >
                    
                    {/* Month Cell - Sticky First Column */}
                    <td
                      className={`p-3.5 font-sans font-bold text-slate-100 transition-all ${
                        freezeFirstColumn
                          ? `sticky right-0 z-20 shadow-[-4px_0_12px_rgba(0,0,0,0.6)] border-l border-slate-700/80 ${
                              idx % 2 === 0 ? 'bg-slate-900' : 'bg-slate-950'
                            } group-hover:bg-slate-800`
                          : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-md bg-slate-800 text-[10px] font-mono text-slate-300 flex items-center justify-center font-bold">
                            {p.month}
                          </span>
                          <span className="text-xs">{p.monthName}</span>
                        </div>
                        {isCapitalRecovered && (
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30" title="نقطة استرداد رأس المال">
                            استرداد
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Sales Units */}
                    <td className="p-3.5 text-slate-300">
                      {p.salesUnits.toLocaleString('ar-EG')}
                    </td>

                    {/* Revenue */}
                    <td className="p-3.5 text-white font-bold">
                      {formatCurrency(p.revenue, '')}
                    </td>

                    {/* Fixed Costs */}
                    <td className="p-3.5 text-slate-400">
                      {formatCurrency(p.fixedCost, '')}
                    </td>

                    {/* Variable Costs */}
                    <td className="p-3.5 text-slate-400">
                      {formatCurrency(p.variableCost, '')}
                    </td>

                    {/* Total Costs */}
                    <td className="p-3.5 text-rose-400/90">
                      {formatCurrency(p.totalCost, '')}
                    </td>

                    {/* Net Profit */}
                    <td className="p-3.5 font-bold">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg ${
                          p.netProfit >= 0
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {p.netProfit >= 0 ? (
                          <TrendingUp className="w-3 h-3 text-emerald-400 flex-shrink-0" />
                        ) : (
                          <TrendingDown className="w-3 h-3 text-rose-400 flex-shrink-0" />
                        )}
                        <span>{formatCurrency(p.netProfit, '')}</span>
                      </span>
                    </td>

                    {/* Cumulative Cash Flow */}
                    <td className="p-3.5 font-bold">
                      <span
                        className={`font-mono ${
                          p.cumulativeCashFlow >= 0 ? 'text-cyan-400' : 'text-slate-400'
                        }`}
                      >
                        {formatCurrency(p.cumulativeCashFlow, '')}
                      </span>
                    </td>

                  </tr>
                );
              })}
            </tbody>

            {/* Table Foot - Totals & Summaries */}
            <tfoot>
              <tr className="bg-slate-950 text-slate-200 font-bold border-t-2 border-slate-700 font-mono">
                
                {/* Sticky Footer Total Label */}
                <td
                  className={`p-3.5 font-sans font-black text-white text-xs ${
                    freezeFirstColumn
                      ? 'sticky right-0 z-20 bg-slate-950 shadow-[-4px_0_12px_rgba(0,0,0,0.6)] border-l border-slate-700/80'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{quarterFilter === 'all' ? 'الإجمالي السنوي' : 'إجمالي الفترة'}</span>
                  </div>
                </td>

                <td className="p-3.5 text-slate-200">
                  {totalSalesUnits.toLocaleString('ar-EG')}
                </td>

                <td className="p-3.5 text-emerald-400 text-sm">
                  {formatCurrency(totalRevenue, '')}
                </td>

                <td className="p-3.5 text-slate-400">
                  {formatCurrency(totalFixedCost, '')}
                </td>

                <td className="p-3.5 text-slate-400">
                  {formatCurrency(totalVariableCost, '')}
                </td>

                <td className="p-3.5 text-rose-400">
                  {formatCurrency(totalCost, '')}
                </td>

                <td className="p-3.5 text-emerald-400 text-sm">
                  {formatCurrency(totalNetProfit, '')}
                </td>

                <td className="p-3.5 text-cyan-400 text-sm">
                  {formatCurrency(lastCumulativeCash, '')}
                </td>

              </tr>
            </tfoot>

          </table>
        </div>

      </div>

      {/* Helpful Legend & Explanation Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
            <span>صافي أرباح تشغيلية إيجابية</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-rose-400 inline-block" />
            <span>أشهر الاستثمار / عجز مرحلي</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-cyan-400 inline-block" />
            <span>فائض نقدي متراكم (السيولة)</span>
          </div>
        </div>

        <div className="text-slate-500 font-mono text-[10px]">
          * المبالغ مقدرة بـ: <span className="text-slate-300 font-bold">{projectData.currency}</span>
        </div>
      </div>

    </div>
  );
};
