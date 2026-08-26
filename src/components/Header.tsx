import React, { useState } from 'react';
import { Logo } from './Logo';
import { CURRENCIES } from '../data/currencies';
import { CurrencyCode, PresetTemplate, ProjectData, ProjectScenario } from '../types';
import { PRESET_TEMPLATES } from '../data/presets';
import {
  Sparkles,
  FileDown,
  RotateCcw,
  Layers,
  Check,
  Printer,
  ChevronDown,
  ArrowRightLeft,
  Copy,
  FileSpreadsheet,
  FileUp
} from 'lucide-react';

interface HeaderProps {
  currentCurrency: CurrencyCode;
  onSelectCurrency: (curr: CurrencyCode) => void;
  onApplyPreset: (preset: PresetTemplate) => void;
  onReset: () => void;
  onExportPDF: () => void;
  onPrint: () => void;
  onOpenExportImport?: () => void;
  projectData: ProjectData;
  scenarios?: ProjectScenario[];
  activeScenarioId?: string | null;
  onOpenScenarioComparison?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentCurrency,
  onSelectCurrency,
  onApplyPreset,
  onReset,
  onExportPDF,
  onPrint,
  onOpenExportImport,
  projectData,
  scenarios = [],
  activeScenarioId,
  onOpenScenarioComparison,
}) => {
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-slate-950/85 border-b border-slate-800/80 shadow-lg shadow-black/20 no-print" id="main-header">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-3 sm:gap-4">
        
        {/* Left Side: Brand Logo */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Logo size="md" />
        </div>

        {/* Right Side: Quick Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          
          {/* Scenario Comparison Button */}
          {onOpenScenarioComparison && (
            <button
              id="header-scenarios-btn"
              onClick={onOpenScenarioComparison}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-cyan-950/50 hover:bg-cyan-900/50 border border-cyan-800/60 text-cyan-300 text-xs sm:text-sm font-semibold transition-all duration-150 active:scale-95 shadow-sm"
              title="مقارنة السيناريوهات وحفظ نسخ من المشروع"
            >
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
              <span className="hidden md:inline">السيناريوهات</span>
              {scenarios.length > 0 && (
                <span className="bg-cyan-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  {scenarios.length}
                </span>
              )}
            </button>
          )}

          {/* Preset Templates Selector */}
          <div className="relative">
            <button
              id="presets-dropdown-btn"
              onClick={() => {
                setShowPresetsMenu(!showPresetsMenu);
                setShowCurrencyMenu(false);
              }}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-xs sm:text-sm font-medium transition-all duration-150 active:scale-95 shadow-sm"
              title="تعبئة بيانات بنماذج جاهزة لمشاريع حقيقية"
            >
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">نماذج جاهزة</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPresetsMenu && (
              <div 
                className="absolute left-0 sm:right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                id="presets-dropdown-panel"
              >
                <div className="px-3 py-2 border-b border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">نماذج دراسات جدوى جاهزة</span>
                  <span className="text-[10px] text-emerald-400 font-mono">اضغط للتجربة</span>
                </div>
                <div className="py-1 max-h-72 overflow-y-auto space-y-1">
                  {PRESET_TEMPLATES.map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => {
                        onApplyPreset(preset);
                        setShowPresetsMenu(false);
                      }}
                      className="w-full text-right px-3 py-2.5 rounded-xl hover:bg-slate-800/80 transition-colors flex items-start gap-3 group"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 group-hover:bg-emerald-500/20">
                        <Layers className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-semibold text-slate-200 truncate group-hover:text-emerald-300">
                            {preset.name}
                          </span>
                          <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-full border border-slate-700">
                            {preset.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          {preset.data.name}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Currency Selector */}
          <div className="relative">
            <button
              id="currency-selector-btn"
              onClick={() => {
                setShowCurrencyMenu(!showCurrencyMenu);
                setShowPresetsMenu(false);
              }}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/60 text-slate-200 text-xs sm:text-sm font-medium transition-all active:scale-95 shadow-sm"
              title="تغيير عملة الحسابات"
            >
              <span className="text-sm">{CURRENCIES[currentCurrency]?.flag}</span>
              <span className="font-semibold text-emerald-400">{CURRENCIES[currentCurrency]?.symbol}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showCurrencyMenu && (
              <div 
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                id="currency-dropdown-panel"
              >
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-800">
                  اختر عملة الحسابات
                </div>
                <div className="py-1 max-h-60 overflow-y-auto space-y-0.5">
                  {(Object.keys(CURRENCIES) as CurrencyCode[]).map((cCode) => {
                    const c = CURRENCIES[cCode];
                    const isSelected = cCode === currentCurrency;
                    return (
                      <button
                        key={cCode}
                        onClick={() => {
                          onSelectCurrency(cCode);
                          setShowCurrencyMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors ${
                          isSelected ? 'bg-emerald-500/15 text-emerald-300 font-bold' : 'text-slate-300 hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{c.flag}</span>
                          <span>{c.nameAr}</span>
                        </div>
                        <span className="text-slate-400 font-mono text-[11px]">{c.symbol}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Import / Export JSON & CSV Modal Trigger */}
          {onOpenExportImport && (
            <button
              id="header-export-import-btn"
              onClick={onOpenExportImport}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-emerald-950/40 hover:text-emerald-300 hover:border-emerald-800/60 border border-slate-700/60 text-slate-200 text-xs sm:text-sm font-medium transition-all active:scale-95 shadow-sm"
              title="تصدير بيانات المشروع بالكامل بصيغ CSV / JSON أو استيراد نسخة سابقة"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
              <span className="hidden lg:inline">تصدير / استيراد (CSV/JSON)</span>
              <span className="lg:hidden">CSV/JSON</span>
            </button>
          )}

          {/* Reset button */}
          <button
            id="reset-calculator-btn"
            onClick={onReset}
            className="p-2 sm:px-2.5 sm:py-2 rounded-xl bg-slate-900/60 hover:bg-rose-950/40 hover:text-rose-300 hover:border-rose-800/60 border border-slate-800 text-slate-400 text-xs sm:text-sm font-medium transition-all active:scale-95 flex items-center gap-1.5"
            title="إعادة ضبط وتفريغ الحقول"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="hidden xl:inline">إعادة ضبط</span>
          </button>

          {/* Print / PDF Buttons */}
          <div className="flex items-center gap-1.5">
            <button
              id="print-report-btn"
              onClick={onPrint}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-slate-300 text-xs sm:text-sm font-medium transition-all active:scale-95 flex items-center gap-1.5"
              title="طباعة التقرير فوراً"
            >
              <Printer className="w-4 h-4 text-cyan-400" />
              <span className="hidden lg:inline">طباعة</span>
            </button>

            <button
              id="export-pdf-header-btn"
              onClick={onExportPDF}
              className="flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-emerald-950/60 transition-all duration-150 active:scale-95 border border-emerald-400/30"
              title="تصدير دراسة الجدوى كملف PDF"
            >
              <FileDown className="w-4 h-4" />
              <span className="hidden sm:inline">تحميل PDF</span>
              <span className="sm:hidden">PDF</span>
            </button>
          </div>

        </div>

      </div>
    </header>
  );
};
