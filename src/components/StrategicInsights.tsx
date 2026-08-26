import React from 'react';
import { FinancialKPIs, ProjectData, StrategicInsight } from '../types';
import { generateStrategicInsights } from '../utils/calculator';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Target,
  ArrowRight
} from 'lucide-react';

interface StrategicInsightsProps {
  data: ProjectData;
  kpis: FinancialKPIs;
}

export const StrategicInsights: React.FC<StrategicInsightsProps> = ({ data, kpis }) => {
  const insights = generateStrategicInsights(data, kpis);

  const getInsightIcon = (type: StrategicInsight['type']) => {
    switch (type) {
      case 'strength':
        return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-400" />;
      case 'opportunity':
        return <Lightbulb className="w-5 h-5 text-cyan-400" />;
      case 'action':
        return <Target className="w-5 h-5 text-purple-400" />;
    }
  };

  const getInsightBadgeStyle = (type: StrategicInsight['type']) => {
    switch (type) {
      case 'strength':
        return 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';
      case 'warning':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/20';
      case 'opportunity':
        return 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20';
      case 'action':
        return 'bg-purple-500/10 text-purple-300 border-purple-500/20';
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-md shadow-xl space-y-6" id="strategic-insights-section">
      
      <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
        <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-400 flex items-center justify-center">
          <Sparkles className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-base sm:text-lg text-white">التحليل الاستراتيجي وتوصيات الجدوى</h3>
          <p className="text-xs text-slate-400">
            رؤى ذكية لتقييم المخاطر وتعزيز هوامش الربح بناءً على معادلات مشروعك المالية.
          </p>
        </div>
      </div>

      {/* Insights Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {insights.map((insight, idx) => (
          <div
            key={idx}
            className="bg-slate-950/70 border border-slate-800/90 rounded-2xl p-4 sm:p-5 flex items-start gap-3.5 hover:border-slate-700 transition-all group"
          >
            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 flex-shrink-0 group-hover:scale-105 transition-transform">
              {getInsightIcon(insight.type)}
            </div>

            <div className="space-y-1.5 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="font-bold text-xs sm:text-sm text-slate-100">
                  {insight.title}
                </h4>
                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-semibold ${getInsightBadgeStyle(insight.type)}`}>
                  {insight.category}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {insight.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Strategic Rule of Thumb summary */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-950 to-teal-950/40 border border-emerald-800/30 flex items-center gap-3">
        <ShieldCheck className="w-6 h-6 text-emerald-400 flex-shrink-0" />
        <div className="text-xs text-slate-300">
          <span className="font-bold text-white block mb-0.5">القاعدة الذهبية لدراسات الجدوى:</span>
          احتفظ دائماً بسيولة تشغيلية تغطي 3 إلى 6 أشهر من التكاليف الثابتة، واحرص على ألا تتجاوز نقطة التعادل 60% من طاقتك البيعية القصوى في الأشهر الأولى.
        </div>
      </div>

    </div>
  );
};
