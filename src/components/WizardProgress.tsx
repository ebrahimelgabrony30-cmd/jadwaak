import React from 'react';
import { Check, Building2, Coins, TrendingUp } from 'lucide-react';

interface WizardProgressProps {
  currentStep: number;
  onSelectStep: (step: number) => void;
}

export const WizardProgress: React.FC<WizardProgressProps> = ({ currentStep, onSelectStep }) => {
  const steps = [
    {
      id: 1,
      title: 'معلومات المشروع',
      subtitle: 'الاسم والمجال والعملة',
      icon: Building2,
    },
    {
      id: 2,
      title: 'التكاليف والتجهيزات',
      subtitle: 'التأسيس، الثابتة، والمتغيرة',
      icon: Coins,
    },
    {
      id: 3,
      title: 'الإيرادات والتوقعات',
      subtitle: 'التسعير، المبيعات، والنمو',
      icon: TrendingUp,
    },
  ];

  return (
    <div className="w-full no-print" id="wizard-progress-container">
      {/* Visual step badges */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 max-w-3xl mx-auto">
        {steps.map((step) => {
          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;
          const StepIcon = step.icon;

          return (
            <button
              key={step.id}
              onClick={() => onSelectStep(step.id)}
              className={`relative flex flex-col items-center sm:items-start p-3 sm:p-4 rounded-2xl border transition-all text-right duration-200 text-xs sm:text-sm ${
                isActive
                  ? 'bg-gradient-to-b from-emerald-950/70 to-slate-900 border-emerald-500/80 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/30'
                  : isCompleted
                  ? 'bg-slate-900/60 border-slate-700/60 text-slate-300 hover:border-slate-600'
                  : 'bg-slate-950/50 border-slate-800/60 text-slate-500 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2.5 w-full">
                <div
                  className={`w-7 h-7 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition-transform flex-shrink-0 ${
                    isActive
                      ? 'bg-emerald-500 text-slate-950 scale-105'
                      : isCompleted
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                </div>

                <div className="hidden sm:block min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-wider text-slate-400">
                      الخطوة {step.id}
                    </span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                    )}
                  </div>
                  <div className={`font-bold text-xs sm:text-sm truncate ${isActive ? 'text-white' : 'text-slate-300'}`}>
                    {step.title}
                  </div>
                </div>
              </div>

              {/* Mobile text */}
              <div className="sm:hidden mt-1.5 text-center w-full">
                <span className={`font-bold text-[11px] block truncate ${isActive ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {step.title}
                </span>
              </div>

              {/* Step indicator bar underneath */}
              <div
                className={`absolute -bottom-[1px] right-4 left-4 h-0.5 rounded-full transition-all duration-300 ${
                  isActive ? 'bg-emerald-400' : 'bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
