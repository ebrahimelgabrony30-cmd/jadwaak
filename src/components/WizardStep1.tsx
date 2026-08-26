import React from 'react';
import { ProjectData, CurrencyCode } from '../types';
import { CURRENCIES, INDUSTRIES } from '../data/currencies';
import { Building2, User, FileText, ArrowLeft, Sparkles, Tag } from 'lucide-react';

interface WizardStep1Props {
  data: ProjectData;
  onChange: (updates: Partial<ProjectData>) => void;
  onNext: () => void;
}

export const WizardStep1: React.FC<WizardStep1Props> = ({ data, onChange, onNext }) => {
  return (
    <div className="space-y-6 animate-in fade-in duration-200" id="wizard-step-1">
      
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-xl">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-white">معلومات المشروع الأساسية</h2>
            <p className="text-xs sm:text-sm text-slate-400">حدد هوية المشروع ومجال نشاطه وعملة الحسابات المالية المعتمدة.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Project Name */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-slate-300">
              اسم المشروع <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                id="input-project-name"
                value={data.name}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder="مثال: كافيه أروما، متجر أناقة، منصة إنجاز..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all"
              />
              <Tag className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Owner / Founder Name */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-slate-300">
              صاحب المشروع / رائد الأعمال
            </label>
            <div className="relative">
              <input
                type="text"
                id="input-owner-name"
                value={data.ownerName}
                onChange={(e) => onChange({ ownerName: e.target.value })}
                placeholder="اسمك أو اسم المؤسس"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all"
              />
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* Industry / Category */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-slate-300">
              مجال ونشاط المشروع <span className="text-rose-400">*</span>
            </label>
            <select
              id="select-industry"
              value={data.industry}
              onChange={(e) => onChange({ industry: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all cursor-pointer"
            >
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind} className="bg-slate-900 text-white">
                  {ind}
                </option>
              ))}
            </select>
          </div>

          {/* Currency Selection */}
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-semibold text-slate-300">
              العملة المستخدمة في الحسابات <span className="text-rose-400">*</span>
            </label>
            <select
              id="select-currency"
              value={data.currency}
              onChange={(e) => onChange({ currency: e.target.value as CurrencyCode })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all cursor-pointer"
            >
              {(Object.keys(CURRENCIES) as CurrencyCode[]).map((cCode) => {
                const c = CURRENCIES[cCode];
                return (
                  <option key={cCode} value={cCode} className="bg-slate-900 text-white">
                    {c.flag} {c.nameAr} ({c.symbol})
                  </option>
                );
              })}
            </select>
          </div>

          {/* Project Summary */}
          <div className="space-y-2 md:col-span-2">
            <label className="block text-xs sm:text-sm font-semibold text-slate-300">
              نبذة مختصرة عن فكرة المشروع وميزته التنافسية
            </label>
            <div className="relative">
              <textarea
                id="textarea-description"
                rows={3}
                value={data.description}
                onChange={(e) => onChange({ description: e.target.value })}
                placeholder="اشرح باختصار ماذا يقدم المشروع، من هي الشريحة المستهدفة، وما هي نقطة القوة الرئيسية..."
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700/80 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 text-sm transition-all resize-none"
              />
              <FileText className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

        </div>

        {/* Quick Industry Chips */}
        <div className="mt-6 pt-4 border-t border-slate-800/80">
          <div className="flex items-center gap-2 mb-2 text-xs font-semibold text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>اختر نشاطك بنقرة سريعة:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {INDUSTRIES.slice(0, 6).map((ind) => (
              <button
                key={ind}
                type="button"
                onClick={() => onChange({ industry: ind })}
                className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
                  data.industry === ind
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                    : 'bg-slate-800/70 text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-slate-700/50'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-end">
          <button
            id="step1-next-btn"
            onClick={onNext}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all duration-150 active:scale-95"
          >
            <span>التالي: التكاليف والتجهيزات</span>
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
