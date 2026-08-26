import React, { useState } from 'react';
import { ProjectData } from '../types';
import { CURRENCIES } from '../data/currencies';
import { formatCurrency } from '../utils/calculator';
import { Sliders, TrendingUp, ShieldAlert, Sparkles, RefreshCw } from 'lucide-react';

interface SensitivityAnalysisProps {
  data: ProjectData;
}

export const SensitivityAnalysis: React.FC<SensitivityAnalysisProps> = ({ data }) => {
  const [priceDelta, setPriceDelta] = useState<number>(0); // % change
  const [volumeDelta, setVolumeDelta] = useState<number>(0); // % change

  const currencySymbol = CURRENCIES[data.currency]?.symbol || data.currency;

  const basePrice = data.sellingPricePerUnit || 0;
  const baseVolume = data.expectedMonthlySalesUnits || 0;
  const fixedCost = data.monthlyFixedCost || 0;
  const varCost = data.variableCostPerUnit || 0;

  // Compute scenario helper
  const computeScenario = (pMultiplier: number, vMultiplier: number, costMultiplier: number = 1) => {
    const sPrice = basePrice * pMultiplier;
    const sVolume = Math.round(baseVolume * vMultiplier);
    const sVarCost = varCost * costMultiplier;
    const sFixed = fixedCost;

    const unitContrib = Math.max(0, sPrice - sVarCost);
    const beUnits = unitContrib > 0 ? Math.ceil(sFixed / unitContrib) : Infinity;
    const rev = sVolume * sPrice;
    const totalCost = sFixed + sVolume * sVarCost;
    const netProfit = rev - totalCost;
    const margin = rev > 0 ? (netProfit / rev) * 100 : 0;

    return {
      price: sPrice,
      volume: sVolume,
      revenue: rev,
      totalCost,
      netProfit,
      margin,
      breakEvenUnits: beUnits,
    };
  };

  // 3 Preset Scenarios
  const conservative = computeScenario(0.9, 0.8, 1.05); // -10% price, -20% volume, +5% cost
  const baseCase = computeScenario(1, 1, 1);
  const optimistic = computeScenario(1.1, 1.25, 0.95); // +10% price, +25% volume, -5% cost

  // Dynamic Custom slider scenario
  const customScenario = computeScenario(1 + priceDelta / 100, 1 + volumeDelta / 100);

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-md shadow-xl space-y-6" id="sensitivity-analysis-section">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg text-white">تحليل الحساسية وسيناريوهات "ماذا لو؟"</h3>
            <p className="text-xs text-slate-400">اختبر مرونة مشروعك وأرباحه تحت ظروف السوق المختلفة والتقلبات.</p>
          </div>
        </div>

        <button
          onClick={() => {
            setPriceDelta(0);
            setVolumeDelta(0);
          }}
          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 self-end sm:self-auto py-1 px-2.5 rounded-lg bg-slate-950 border border-slate-800"
        >
          <RefreshCw className="w-3 h-3" />
          <span>إعادة ضبط السيناريو</span>
        </button>
      </div>

      {/* 3 Comparative Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* Conservative */}
        <div className="bg-slate-950/70 border border-amber-900/40 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>السيناريو المتحفظ (-20% مبيعات)</span>
            </span>
            <span className="text-[10px] bg-amber-950/80 text-amber-300 px-2 py-0.5 rounded-full border border-amber-800/60">
              ظروف صعبة
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>المبيعات المتوقعة:</span>
              <span className="font-mono text-slate-200 font-bold">{conservative.volume.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>الإيراد الشهري:</span>
              <span className="font-mono text-slate-200">{formatCurrency(conservative.revenue, currencySymbol)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>نقطة التعادل:</span>
              <span className="font-mono text-amber-300 font-bold">{conservative.breakEvenUnits.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="font-bold text-slate-300">صافي الربح:</span>
              <span className={`font-extrabold font-mono text-sm ${conservative.netProfit >= 0 ? 'text-amber-400' : 'text-rose-400'}`}>
                {formatCurrency(conservative.netProfit, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

        {/* Base Case */}
        <div className="bg-slate-950/90 border-2 border-emerald-500/60 rounded-2xl p-4 space-y-3 shadow-lg shadow-emerald-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>السيناريو الواقعي (الحالي)</span>
            </span>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40 font-bold">
              الأساس المعتمد
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>المبيعات المتوقعة:</span>
              <span className="font-mono text-white font-bold">{baseCase.volume.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>الإيراد الشهري:</span>
              <span className="font-mono text-slate-200">{formatCurrency(baseCase.revenue, currencySymbol)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>نقطة التعادل:</span>
              <span className="font-mono text-emerald-400 font-bold">{baseCase.breakEvenUnits.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="font-bold text-emerald-300">صافي الربح:</span>
              <span className={`font-extrabold font-mono text-sm ${baseCase.netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {formatCurrency(baseCase.netProfit, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

        {/* Optimistic */}
        <div className="bg-slate-950/70 border border-cyan-900/40 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>السيناريو المتفائل (+25% مبيعات)</span>
            </span>
            <span className="text-[10px] bg-cyan-950/80 text-cyan-300 px-2 py-0.5 rounded-full border border-cyan-800/60">
              نمو وتوسع
            </span>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>المبيعات المتوقعة:</span>
              <span className="font-mono text-slate-200 font-bold">{optimistic.volume.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>الإيراد الشهري:</span>
              <span className="font-mono text-slate-200">{formatCurrency(optimistic.revenue, currencySymbol)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>نقطة التعادل:</span>
              <span className="font-mono text-cyan-300 font-bold">{optimistic.breakEvenUnits.toLocaleString('ar-EG')} وحدة</span>
            </div>
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center">
              <span className="font-bold text-slate-300">صافي الربح:</span>
              <span className={`font-extrabold font-mono text-sm ${optimistic.netProfit >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                {formatCurrency(optimistic.netProfit, currencySymbol)}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Interactive Custom Sliders */}
      <div className="bg-slate-950/60 p-4 sm:p-5 rounded-2xl border border-slate-800 space-y-4">
        <div className="text-xs font-bold text-slate-300">
          محاكي التغيير المخصص الفوري (Dynamic What-If Simulator)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          
          {/* Price Delta Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">تغيير سعر البيع:</span>
              <span className={`font-mono font-bold ${priceDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {priceDelta > 0 ? `+${priceDelta}%` : `${priceDelta}%`} ({formatCurrency(customScenario.price, currencySymbol)})
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="50"
              step="5"
              value={priceDelta}
              onChange={(e) => setPriceDelta(Number(e.target.value))}
              className="w-full accent-emerald-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

          {/* Volume Delta Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">تغيير حجم المبيعات:</span>
              <span className={`font-mono font-bold ${volumeDelta >= 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                {volumeDelta > 0 ? `+${volumeDelta}%` : `${volumeDelta}%`} ({customScenario.volume.toLocaleString('ar-EG')} وحدة)
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="100"
              step="5"
              value={volumeDelta}
              onChange={(e) => setVolumeDelta(Number(e.target.value))}
              className="w-full accent-cyan-500 h-2 bg-slate-800 rounded-lg cursor-pointer"
            />
          </div>

        </div>

        {/* Dynamic Simulator Output Ribbon */}
        <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4">
            <div>
              <span className="text-slate-400 block text-[11px]">الإيراد الشهري بالسيناريو:</span>
              <span className="font-bold text-white font-mono">{formatCurrency(customScenario.revenue, currencySymbol)}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">هامش الربح:</span>
              <span className="font-bold text-teal-400 font-mono">{customScenario.margin.toFixed(1)}%</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-300 font-bold">الربح الشهري الناتج:</span>
            <span className={`text-base font-extrabold font-mono px-3 py-1 rounded-xl bg-slate-900 border ${
              customScenario.netProfit >= 0 ? 'text-emerald-400 border-emerald-500/30' : 'text-rose-400 border-rose-500/30'
            }`}>
              {formatCurrency(customScenario.netProfit, currencySymbol)}
            </span>
          </div>
        </div>

      </div>

    </div>
  );
};
