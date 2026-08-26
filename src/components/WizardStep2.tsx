import React, { useState } from 'react';
import { ProjectData } from '../types';
import { CURRENCIES } from '../data/currencies';
import { formatCurrency } from '../utils/calculator';
import {
  Coins,
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  HelpCircle,
  Building,
  DollarSign,
  Package,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface WizardStep2Props {
  data: ProjectData;
  onChange: (updates: Partial<ProjectData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep2: React.FC<WizardStep2Props> = ({ data, onChange, onNext, onPrev }) => {
  const [showCapexDetails, setShowCapexDetails] = useState(false);
  const [showFixedDetails, setShowFixedDetails] = useState(false);
  const [showVarDetails, setShowVarDetails] = useState(false);

  const currencySymbol = CURRENCIES[data.currency]?.symbol || data.currency;

  // CAPEX item helpers
  const handleAddCapexItem = () => {
    const newItem = { id: Date.now().toString(), name: 'بند تأسيسي جديد', amount: 5000 };
    const updated = [...data.capexItems, newItem];
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ capexItems: updated, initialInvestment: total });
  };

  const handleUpdateCapexItem = (id: string, name: string, amount: number) => {
    const updated = data.capexItems.map((item) => (item.id === id ? { ...item, name, amount } : item));
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ capexItems: updated, initialInvestment: total });
  };

  const handleDeleteCapexItem = (id: string) => {
    const updated = data.capexItems.filter((item) => item.id !== id);
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ capexItems: updated, initialInvestment: total });
  };

  // Fixed Costs item helpers
  const handleAddFixedItem = () => {
    const newItem = { id: Date.now().toString(), name: 'مصروف ثابت جديد', amount: 1000 };
    const updated = [...data.fixedCostItems, newItem];
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ fixedCostItems: updated, monthlyFixedCost: total });
  };

  const handleUpdateFixedItem = (id: string, name: string, amount: number) => {
    const updated = data.fixedCostItems.map((item) => (item.id === id ? { ...item, name, amount } : item));
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ fixedCostItems: updated, monthlyFixedCost: total });
  };

  const handleDeleteFixedItem = (id: string) => {
    const updated = data.fixedCostItems.filter((item) => item.id !== id);
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ fixedCostItems: updated, monthlyFixedCost: total });
  };

  // Variable Costs item helpers
  const handleAddVarItem = () => {
    const newItem = { id: Date.now().toString(), name: 'تكلفة متغيرة إضافية', amount: 5 };
    const updated = [...data.variableCostItems, newItem];
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ variableCostItems: updated, variableCostPerUnit: total });
  };

  const handleUpdateVarItem = (id: string, name: string, amount: number) => {
    const updated = data.variableCostItems.map((item) => (item.id === id ? { ...item, name, amount } : item));
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ variableCostItems: updated, variableCostPerUnit: total });
  };

  const handleDeleteVarItem = (id: string) => {
    const updated = data.variableCostItems.filter((item) => item.id !== id);
    const total = updated.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    onChange({ variableCostItems: updated, variableCostPerUnit: total });
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="wizard-step-2">
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-xl">
        
        {/* Step Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-white">التكاليف والتجهيزات</h2>
              <p className="text-xs sm:text-sm text-slate-400">
                قسّم تكاليف مشروعك إلى 3 ركائز أساسية بدقة لضمان حساب نقطة التعادل الصحيحة.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* 1. CAPEX - Initial Setup Investment */}
          <div className="bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                    <Building className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">التكاليف التأسيسية (مرة واحدة)</h3>
                    <span className="text-[11px] text-slate-400">CAPEX رأس المال الأولي</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                المصاريف التي تُدفع لمرة واحدة قبل إطلاق المشروع (الديكورات، الآلات، التراخيص، المخزون الأولي).
              </p>

              {/* Total Input */}
              <div className="space-y-1.5 mb-4">
                <label className="text-xs font-semibold text-slate-300">
                  إجمالي التكاليف التأسيسية ({currencySymbol})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="input-capex-total"
                    min="0"
                    step="500"
                    value={data.initialInvestment || ''}
                    onChange={(e) => onChange({ initialInvestment: Math.max(0, Number(e.target.value)) })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 transition-all font-mono"
                    placeholder="0"
                  />
                  <span className="absolute left-3 top-3.5 text-xs font-semibold text-slate-400">
                    {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Toggle sub-items breakdown */}
              <button
                type="button"
                onClick={() => setShowCapexDetails(!showCapexDetails)}
                className="w-full py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-between border border-slate-800 transition-colors"
              >
                <span>تفصيل بنود التأسيس ({data.capexItems?.length || 0})</span>
                {showCapexDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showCapexDetails && (
                <div className="mt-3 space-y-2 max-h-52 overflow-y-auto pr-1">
                  {data.capexItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-xs">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateCapexItem(item.id, e.target.value, item.amount)}
                        className="flex-1 bg-transparent text-slate-200 focus:outline-none border-b border-transparent focus:border-cyan-500 text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={item.amount}
                        onChange={(e) => handleUpdateCapexItem(item.id, item.name, Number(e.target.value))}
                        className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-xs text-cyan-300 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteCapexItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddCapexItem}
                    className="w-full py-1.5 border border-dashed border-slate-700 hover:border-cyan-500/50 rounded-lg text-slate-400 hover:text-cyan-300 text-xs flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة بند تأسيسي</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">المجموع الحالي:</span>
              <span className="font-bold text-cyan-400 font-mono">
                {formatCurrency(data.initialInvestment, currencySymbol)}
              </span>
            </div>
          </div>

          {/* 2. Monthly Fixed Overhead (OPEX) */}
          <div className="bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">التكاليف الثابتة شهرياً</h3>
                    <span className="text-[11px] text-slate-400">OPEX المصاريف الدورية</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                المصاريف الشهرية التي تُدفع بغض النظر عن حجم المبيعات (الإيجار، الرواتب، الفواتير، التسويق).
              </p>

              {/* Total Input */}
              <div className="space-y-1.5 mb-4">
                <label className="text-xs font-semibold text-slate-300">
                  إجمالي التكاليف الثابتة شهرياً ({currencySymbol})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="input-fixed-cost-total"
                    min="0"
                    step="100"
                    value={data.monthlyFixedCost || ''}
                    onChange={(e) => onChange({ monthlyFixedCost: Math.max(0, Number(e.target.value)) })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all font-mono"
                    placeholder="0"
                  />
                  <span className="absolute left-3 top-3.5 text-xs font-semibold text-slate-400">
                    {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Toggle sub-items breakdown */}
              <button
                type="button"
                onClick={() => setShowFixedDetails(!showFixedDetails)}
                className="w-full py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-between border border-slate-800 transition-colors"
              >
                <span>تفصيل المصاريف الثابتة ({data.fixedCostItems?.length || 0})</span>
                {showFixedDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showFixedDetails && (
                <div className="mt-3 space-y-2 max-h-52 overflow-y-auto pr-1">
                  {data.fixedCostItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-xs">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateFixedItem(item.id, e.target.value, item.amount)}
                        className="flex-1 bg-transparent text-slate-200 focus:outline-none border-b border-transparent focus:border-amber-500 text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={item.amount}
                        onChange={(e) => handleUpdateFixedItem(item.id, item.name, Number(e.target.value))}
                        className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-xs text-amber-300 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteFixedItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddFixedItem}
                    className="w-full py-1.5 border border-dashed border-slate-700 hover:border-amber-500/50 rounded-lg text-slate-400 hover:text-amber-300 text-xs flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة مصروف ثابت</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">المجموع الشهري:</span>
              <span className="font-bold text-amber-400 font-mono">
                {formatCurrency(data.monthlyFixedCost, currencySymbol)}
              </span>
            </div>
          </div>

          {/* 3. Variable Cost Per Unit (COGS) */}
          <div className="bg-slate-950/60 border border-slate-800 hover:border-slate-700/80 rounded-2xl p-5 transition-all flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">التكلفة المتغيرة للقطعة</h3>
                    <span className="text-[11px] text-slate-400">COGS تكلفة إنتاج الوحدة</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-400 mb-4">
                المصاريف المباشرة لإنتاج أو تقديم قطعة/خدمة واحدة (المواد الخام، التغليف، عمولة الدفع/التوصيل).
              </p>

              {/* Total Input */}
              <div className="space-y-1.5 mb-4">
                <label className="text-xs font-semibold text-slate-300">
                  التكلفة المتغيرة لكل قطعة ({currencySymbol})
                </label>
                <div className="relative">
                  <input
                    type="number"
                    id="input-variable-cost-total"
                    min="0"
                    step="0.5"
                    value={data.variableCostPerUnit || ''}
                    onChange={(e) => onChange({ variableCostPerUnit: Math.max(0, Number(e.target.value)) })}
                    className="w-full pl-12 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-bold text-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all font-mono"
                    placeholder="0"
                  />
                  <span className="absolute left-3 top-3.5 text-xs font-semibold text-slate-400">
                    {currencySymbol}
                  </span>
                </div>
              </div>

              {/* Toggle sub-items breakdown */}
              <button
                type="button"
                onClick={() => setShowVarDetails(!showVarDetails)}
                className="w-full py-2 px-3 rounded-lg bg-slate-900/90 hover:bg-slate-800 text-slate-300 text-xs font-semibold flex items-center justify-between border border-slate-800 transition-colors"
              >
                <span>تفصيل تكلفة القطعة ({data.variableCostItems?.length || 0})</span>
                {showVarDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showVarDetails && (
                <div className="mt-3 space-y-2 max-h-52 overflow-y-auto pr-1">
                  {data.variableCostItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-900/50 border border-slate-800 text-xs">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleUpdateVarItem(item.id, e.target.value, item.amount)}
                        className="flex-1 bg-transparent text-slate-200 focus:outline-none border-b border-transparent focus:border-purple-500 text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.amount}
                        onChange={(e) => handleUpdateVarItem(item.id, item.name, Number(e.target.value))}
                        className="w-20 bg-slate-950 border border-slate-700 rounded px-2 py-1 text-right text-xs text-purple-300 font-mono"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeleteVarItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={handleAddVarItem}
                    className="w-full py-1.5 border border-dashed border-slate-700 hover:border-purple-500/50 rounded-lg text-slate-400 hover:text-purple-300 text-xs flex items-center justify-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>إضافة مكون تكلفة للقطعة</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400">تكلفة القطعة:</span>
              <span className="font-bold text-purple-400 font-mono">
                {formatCurrency(data.variableCostPerUnit, currencySymbol)}
              </span>
            </div>
          </div>

        </div>

        {/* Navigation Buttons */}
        <div className="mt-8 flex items-center justify-between pt-4 border-t border-slate-800">
          <button
            id="step2-prev-btn"
            onClick={onPrev}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm transition-all active:scale-95"
          >
            <ArrowRight className="w-4 h-4" />
            <span>السابق: معلومات المشروع</span>
          </button>

          <button
            id="step2-next-btn"
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all duration-150 active:scale-95"
          >
            <span>التالي: الإيرادات والتوقعات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
