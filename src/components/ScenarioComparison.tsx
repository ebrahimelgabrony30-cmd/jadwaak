import React, { useState } from 'react';
import { ProjectData, ProjectScenario, FinancialKPIs } from '../types';
import { calculateFinancialKPIs, formatCurrency, formatNumber } from '../utils/calculator';
import { CURRENCIES } from '../data/currencies';
import {
  Copy,
  Plus,
  Trash2,
  CheckCircle2,
  TrendingUp,
  TrendingDown,
  ArrowRightLeft,
  Sparkles,
  Layers,
  Award,
  Clock,
  Target,
  DollarSign,
  Percent,
  Edit3,
  Check,
  X,
  Zap,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface ScenarioComparisonProps {
  currentProject: ProjectData;
  scenarios: ProjectScenario[];
  activeScenarioId: string | null;
  onSaveCurrentAsScenario: (name: string, tag: ProjectScenario['tag'], description?: string) => void;
  onLoadScenario: (scenario: ProjectScenario) => void;
  onDeleteScenario: (scenarioId: string) => void;
  onUpdateScenarioName: (scenarioId: string, newName: string) => void;
  onQuickGenerateScenario: (type: 'optimistic' | 'pessimistic' | 'cost_cutting') => void;
}

export const ScenarioComparison: React.FC<ScenarioComparisonProps> = ({
  currentProject,
  scenarios,
  activeScenarioId,
  onSaveCurrentAsScenario,
  onLoadScenario,
  onDeleteScenario,
  onUpdateScenarioName,
  onQuickGenerateScenario,
}) => {
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [newScenarioName, setNewScenarioName] = useState('');
  const [newScenarioTag, setNewScenarioTag] = useState<ProjectScenario['tag']>('مخصص');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [baselineId, setBaselineId] = useState<string>(scenarios[0]?.id || 'current');

  const currencySymbol = CURRENCIES[currentProject.currency]?.symbol || currentProject.currency;

  // Calculate KPIs for all scenarios + current project
  const calculatedScenarios = React.useMemo(() => {
    return scenarios.map((sc) => {
      const kpis = calculateFinancialKPIs(sc.data);
      return {
        ...sc,
        kpis,
      };
    });
  }, [scenarios]);

  // Current active project KPIs
  const currentKPIs = React.useMemo(() => calculateFinancialKPIs(currentProject), [currentProject]);

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newScenarioName.trim()) return;
    onSaveCurrentAsScenario(newScenarioName.trim(), newScenarioTag);
    setNewScenarioName('');
    setShowSaveModal(false);
  };

  const handleStartRename = (sc: ProjectScenario) => {
    setEditingId(sc.id);
    setEditNameValue(sc.name);
  };

  const handleSaveRename = (id: string) => {
    if (editNameValue.trim()) {
      onUpdateScenarioName(id, editNameValue.trim());
    }
    setEditingId(null);
  };

  // Find baseline data for delta comparison
  const baselineScenario = calculatedScenarios.find((s) => s.id === baselineId) || {
    id: 'current',
    name: 'المشروع الحالي',
    tag: 'أساسي' as const,
    data: currentProject,
    kpis: currentKPIs,
  };

  const getDelta = (val: number, baseVal: number, isHigherBetter: boolean = true) => {
    if (baseVal === 0) return { diff: 0, percent: 0, isBetter: true };
    const diff = val - baseVal;
    const percent = (diff / Math.abs(baseVal)) * 100;
    const isBetter = isHigherBetter ? diff > 0 : diff < 0;
    return { diff, percent, isBetter };
  };

  return (
    <div className="space-y-8" id="scenario-comparison-root">
      
      {/* Header & Quick Action Buttons */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-6 backdrop-blur-md shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-bold text-cyan-400 bg-cyan-950/70 px-2.5 py-0.5 rounded-full border border-cyan-800/50 flex items-center gap-1">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                أداة محاكاة ومقارنة السيناريوهات
              </span>
              <span className="text-xs text-slate-400">({scenarios.length} سيناريو محفوظ)</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              مقارنة السيناريوهات (التفاؤل والتحفظ ونموذج التكلفة)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl">
              احفظ عدة نسخ من مشروعك مع تعديل الافتراضات (مثل رفع الأسعار أو انخفاض المبيعات) وقارن بينها لاتخاذ القرار الاستثماري الأنسب.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Save Current Button */}
            <button
              id="save-current-scenario-btn"
              onClick={() => {
                setNewScenarioName(`نسخة ${currentProject.name || 'المشروع'} (${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })})`);
                setShowSaveModal(true);
              }}
              className="px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
            >
              <Copy className="w-4 h-4" />
              <span>حفظ المشروع الحالي كنسخة</span>
            </button>
          </div>
        </div>

        {/* 1-Click Scenario Generators */}
        <div className="mt-5 pt-1">
          <div className="text-xs font-bold text-slate-300 mb-3 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>توليد سيناريوهات سريعة بنقرة واحدة:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => onQuickGenerateScenario('optimistic')}
              className="p-3.5 rounded-2xl bg-slate-950/70 hover:bg-emerald-950/40 border border-slate-800 hover:border-emerald-500/50 text-right transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-emerald-400 group-hover:text-emerald-300">السيناريو المتفائل (Optimistic)</span>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/20">+25% مبيعات</span>
              </div>
              <p className="text-[11px] text-slate-400">
                زيادة المبيعات بنسبة 25% ورفع سعر الوحدة 10% مع نمو شهري 8%.
              </p>
            </button>

            <button
              onClick={() => onQuickGenerateScenario('pessimistic')}
              className="p-3.5 rounded-2xl bg-slate-950/70 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500/50 text-right transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-rose-400 group-hover:text-rose-300">السيناريو المتحفظ (Conservative)</span>
                <span className="text-[10px] bg-rose-500/10 text-rose-300 px-2 py-0.5 rounded-full border border-rose-500/20">-20% مبيعات</span>
              </div>
              <p className="text-[11px] text-slate-400">
                انخفاض المبيعات بنسبة 20% وارتفاع التكاليف المتغيرة 15% لاختبار أسوأ الظروف.
              </p>
            </button>

            <button
              onClick={() => onQuickGenerateScenario('cost_cutting')}
              className="p-3.5 rounded-2xl bg-slate-950/70 hover:bg-cyan-950/40 border border-slate-800 hover:border-cyan-500/50 text-right transition-all group"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-cyan-400 group-hover:text-cyan-300">سيناريو ترشيد النفقات (Lean)</span>
                <span className="text-[10px] bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-500/20">-25% تكاليف</span>
              </div>
              <p className="text-[11px] text-slate-400">
                تخفيض التكاليف الثابتة والتأسيسية بنسبة 25% مع الحفاظ على نفس أسعار البيع.
              </p>
            </button>
          </div>
        </div>

      </div>

      {/* Saved Scenarios Strip */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span>النسخ المحفوظة للمشروع</span>
          </h3>
          <span className="text-xs text-slate-400">
            اضغط على "تفعيل" لتحميل أي نسخة مباشرة إلى الحاسبة
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map((sc) => {
            const scKPIs = calculateFinancialKPIs(sc.data);
            const isActive = activeScenarioId === sc.id;

            return (
              <div
                key={sc.id}
                className={`rounded-2xl p-4 border transition-all relative ${
                  isActive
                    ? 'bg-slate-900 border-emerald-500/80 shadow-lg shadow-emerald-500/10 ring-1 ring-emerald-500/40'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    {editingId === sc.id ? (
                      <div className="flex items-center gap-1">
                        <input
                          type="text"
                          value={editNameValue}
                          onChange={(e) => setEditNameValue(e.target.value)}
                          className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white w-full focus:outline-none focus:border-emerald-500"
                          autoFocus
                        />
                        <button
                          onClick={() => handleSaveRename(sc.id)}
                          className="p-1 rounded bg-emerald-500 text-slate-950 hover:bg-emerald-400"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <h4 className="font-bold text-xs sm:text-sm text-white truncate">
                          {sc.name}
                        </h4>
                        <button
                          onClick={() => handleStartRename(sc)}
                          className="text-slate-500 hover:text-slate-300 p-0.5"
                          title="تعديل الاسم"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        sc.tag === 'متفائل'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : sc.tag === 'متحفظ'
                          ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                          : sc.tag === 'أساسي'
                          ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                          : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}>
                        {sc.tag}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {sc.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1">
                    {scenarios.length > 1 && (
                      <button
                        onClick={() => onDeleteScenario(sc.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
                        title="حذف هذا السيناريو"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Micro KPIs for card */}
                <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-slate-800/80 text-[11px]">
                  <div>
                    <span className="text-slate-500">الربح الشهري:</span>
                    <div className={`font-mono font-bold ${scKPIs.monthlyNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {formatCurrency(scKPIs.monthlyNetProfit, currencySymbol)}
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">نقطة التعادل:</span>
                    <div className="font-mono font-bold text-slate-200">
                      {formatNumber(scKPIs.breakEvenUnits)} وحدة
                    </div>
                  </div>
                </div>

                {/* Activation Button */}
                <div className="mt-3 pt-2">
                  {isActive ? (
                    <div className="w-full py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>السيناريو النشط حالياً</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => onLoadScenario(sc)}
                      className="w-full py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5 text-cyan-400" />
                      <span>تفعيل هذا السيناريو في الحاسبة</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* Side-by-Side Scenario Comparison Table Matrix */}
      <div className="bg-slate-900/85 border border-slate-800 rounded-3xl p-5 sm:p-7 backdrop-blur-md shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span>جدول المقارنة المباشرة وفوارق الأداء المالي</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              مقارنة تفصيلية بين السيناريوهات المعتمدة لحساب العائد وفترة الاسترداد ونقاط التعادل.
            </p>
          </div>

          {/* Baseline selector for Deltas */}
          <div className="flex items-center gap-2 bg-slate-950 p-2 rounded-2xl border border-slate-800 text-xs">
            <span className="text-slate-400 text-[11px] font-semibold">سيناريو الأساس (Baseline):</span>
            <select
              value={baselineId}
              onChange={(e) => setBaselineId(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1 text-slate-200 text-xs font-bold focus:outline-none focus:border-emerald-500"
            >
              {calculatedScenarios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.tag})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Matrix Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 shadow-inner">
          <table className="w-full text-right text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                <th className="p-3.5 font-bold text-white min-w-[180px] sticky right-0 bg-slate-950 z-10 border-l border-slate-800">
                  المؤشر المالي
                </th>
                {calculatedScenarios.map((sc) => (
                  <th key={sc.id} className="p-3.5 font-bold min-w-[170px] text-center border-l border-slate-800/80">
                    <div className="font-extrabold text-slate-100">{sc.name}</div>
                    <div className="text-[10px] text-slate-400 font-normal mt-0.5">
                      {sc.id === baselineId ? '(الأساس)' : `مقارنة بالأساس`}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-mono">
              
              {/* 1. Feasibility Score */}
              <tr className="hover:bg-slate-850/40">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  مؤشر الجدوى والجاذبية
                </td>
                {calculatedScenarios.map((sc) => {
                  const delta = getDelta(sc.kpis.feasibilityScore, baselineScenario.kpis.feasibilityScore, true);
                  const isBase = sc.id === baselineId;
                  return (
                    <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60">
                      <div className="flex items-center justify-center gap-1.5">
                        <span className={`text-base font-black ${sc.kpis.feasibilityColor}`}>
                          {sc.kpis.feasibilityScore}/100
                        </span>
                        {!isBase && delta.diff !== 0 && (
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                            delta.isBetter ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
                          }`}>
                            {delta.diff > 0 ? `+${delta.diff}` : delta.diff}
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-sans text-slate-400 mt-0.5">{sc.kpis.feasibilityStatus}</div>
                    </td>
                  );
                })}
              </tr>

              {/* 2. Monthly Net Profit */}
              <tr className="hover:bg-slate-850/40 bg-slate-950/30">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  صافي الربح الشهري
                </td>
                {calculatedScenarios.map((sc) => {
                  const delta = getDelta(sc.kpis.monthlyNetProfit, baselineScenario.kpis.monthlyNetProfit, true);
                  const isBase = sc.id === baselineId;
                  return (
                    <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60">
                      <div className={`text-sm font-bold ${sc.kpis.monthlyNetProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatCurrency(sc.kpis.monthlyNetProfit, currencySymbol)}
                      </div>
                      {!isBase && delta.percent !== 0 && (
                        <div className={`text-[10px] font-bold flex items-center justify-center gap-1 mt-0.5 ${
                          delta.isBetter ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {delta.isBetter ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                          <span>{delta.percent > 0 ? `+${delta.percent.toFixed(1)}%` : `${delta.percent.toFixed(1)}%`}</span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 3. Annual Net Profit */}
              <tr className="hover:bg-slate-850/40">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  صافي الربح السنوي المتوقع
                </td>
                {calculatedScenarios.map((sc) => (
                  <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60">
                    <div className="text-xs font-bold text-slate-100">
                      {formatCurrency(sc.kpis.annualNetProfit, currencySymbol)}
                    </div>
                  </td>
                ))}
              </tr>

              {/* 4. Break-Even Units */}
              <tr className="hover:bg-slate-850/40 bg-slate-950/30">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  نقطة التعادل (وحدة/شهر)
                </td>
                {calculatedScenarios.map((sc) => {
                  const delta = getDelta(sc.kpis.breakEvenUnits, baselineScenario.kpis.breakEvenUnits, false);
                  const isBase = sc.id === baselineId;
                  return (
                    <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60">
                      <div className="text-xs font-bold text-white">
                        {formatNumber(sc.kpis.breakEvenUnits)} وحدة
                      </div>
                      {!isBase && delta.diff !== 0 && (
                        <div className={`text-[10px] font-bold mt-0.5 ${delta.isBetter ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {delta.diff > 0 ? `+${Math.round(delta.diff)} وحدة` : `${Math.round(delta.diff)} وحدة`}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>

              {/* 5. Net Profit Margin */}
              <tr className="hover:bg-slate-850/40">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  هامش صافي الربح (%)
                </td>
                {calculatedScenarios.map((sc) => (
                  <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60 font-bold">
                    <span className={sc.kpis.netProfitMargin >= 20 ? 'text-emerald-400' : sc.kpis.netProfitMargin > 0 ? 'text-teal-300' : 'text-rose-400'}>
                      {sc.kpis.netProfitMargin.toFixed(1)}%
                    </span>
                  </td>
                ))}
              </tr>

              {/* 6. Payback Period */}
              <tr className="hover:bg-slate-850/40 bg-slate-950/30">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  فترة استرداد رأس المال
                </td>
                {calculatedScenarios.map((sc) => (
                  <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60 font-bold text-slate-200">
                    {sc.kpis.paybackPeriodMonths < 900 ? `${sc.kpis.paybackPeriodMonths} شهر` : 'غير ممكن'}
                  </td>
                ))}
              </tr>

              {/* 7. Annual ROI */}
              <tr className="hover:bg-slate-850/40">
                <td className="p-3.5 font-sans font-bold text-slate-200 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  العائد على الاستثمار السنوي (ROI)
                </td>
                {calculatedScenarios.map((sc) => (
                  <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60 font-bold text-purple-300">
                    {sc.kpis.annualROI.toFixed(1)}%
                  </td>
                ))}
              </tr>

              {/* 8. Key Inputs Summary */}
              <tr className="hover:bg-slate-850/40 bg-slate-950/50">
                <td className="p-3.5 font-sans font-bold text-slate-400 sticky right-0 bg-slate-900 z-10 border-l border-slate-800">
                  الافتراضات الأساسية
                </td>
                {calculatedScenarios.map((sc) => (
                  <td key={sc.id} className="p-3.5 text-center border-l border-slate-800/60 text-[11px] text-slate-400 font-sans">
                    <div>سعر الوحدة: <span className="font-mono font-bold text-slate-200">{formatCurrency(sc.data.sellingPricePerUnit, '')}</span></div>
                    <div>المبيعات: <span className="font-mono font-bold text-slate-200">{sc.data.expectedMonthlySalesUnits}</span> وحدة</div>
                    <div>التكاليف الثابتة: <span className="font-mono">{formatCurrency(sc.data.monthlyFixedCost, '')}</span></div>
                  </td>
                ))}
              </tr>

            </tbody>
          </table>
        </div>

      </div>

      {/* Save Scenario Modal Dialog */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <Copy className="w-5 h-5 text-emerald-400" />
                <span>حفظ نسخة من المشروع الحالي</span>
              </h3>
              <button
                onClick={() => setShowSaveModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  اسم السيناريو أو النسخة:
                </label>
                <input
                  type="text"
                  value={newScenarioName}
                  onChange={(e) => setNewScenarioName(e.target.value)}
                  placeholder="مثال: سيناريو مبيعات موسم الصيف"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1">
                  تصنيف السيناريو:
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['أساسي', 'متفائل', 'متحفظ', 'مخصص'] as ProjectScenario['tag'][]).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setNewScenarioTag(tag)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        newScenarioTag === tag
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <div className="flex justify-between">
                  <span>صافي الربح الحالي:</span>
                  <span className="font-mono font-bold text-emerald-400">{formatCurrency(currentKPIs.monthlyNetProfit, currencySymbol)}</span>
                </div>
                <div className="flex justify-between">
                  <span>المبيعات الشهرية:</span>
                  <span className="font-mono text-slate-200">{currentProject.expectedMonthlySalesUnits} وحدة</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSaveModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg shadow-emerald-500/25"
                >
                  حفظ في قائمة السيناريوهات
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
