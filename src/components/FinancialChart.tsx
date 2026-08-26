import React, { useEffect, useRef, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  LineController,
  BarController,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { MonthProjection } from '../types';
import { CURRENCIES } from '../data/currencies';
import { CurrencyCode } from '../types';
import { BarChart3, LineChart, TrendingUp, Info } from 'lucide-react';

// Register Chart.js modules and controllers
ChartJS.register(
  LineController,
  BarController,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface FinancialChartProps {
  projections: MonthProjection[];
  currency: CurrencyCode;
  breakEvenUnits: number;
}

export const FinancialChart: React.FC<FinancialChartProps> = ({
  projections,
  currency,
  breakEvenUnits,
}) => {
  const chartRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstance = useRef<ChartJS | null>(null);
  const [chartType, setChartType] = useState<'line' | 'bar'>('line');
  const [viewMode, setViewMode] = useState<'monthly' | 'cumulative'>('monthly');

  const currencySymbol = CURRENCIES[currency]?.symbol || currency;

  useEffect(() => {
    if (!chartRef.current) return;

    // Destroy existing instance before recreation
    if (chartInstance.current) {
      chartInstance.current.destroy();
      chartInstance.current = null;
    }

    // Double check canvas association via ChartJS.getChart
    const existingChart = ChartJS.getChart(chartRef.current);
    if (existingChart) {
      existingChart.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const labels = projections.map((p) => p.monthName);
    const revenues = projections.map((p) => p.revenue);
    const totalCosts = projections.map((p) => p.totalCost);
    const netProfits = projections.map((p) => p.netProfit);
    const cumulativeCash = projections.map((p) => p.cumulativeCashFlow);

    let datasets: any[] = [];

    if (viewMode === 'monthly') {
      if (chartType === 'line') {
        datasets = [
          {
            label: `الإيرادات (${currencySymbol})`,
            data: revenues,
            borderColor: '#10b981', // Emerald
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointBackgroundColor: '#10b981',
            pointRadius: 4,
            pointHoverRadius: 6,
          },
          {
            label: `التكاليف الإجمالية (${currencySymbol})`,
            data: totalCosts,
            borderColor: '#f43f5e', // Rose
            backgroundColor: 'rgba(244, 63, 94, 0.05)',
            borderDash: [5, 5],
            fill: false,
            tension: 0.35,
            borderWidth: 2,
            pointBackgroundColor: '#f43f5e',
            pointRadius: 3,
          },
          {
            label: `صافي الأرباح (${currencySymbol})`,
            data: netProfits,
            borderColor: '#06b6d4', // Cyan
            backgroundColor: 'rgba(6, 182, 212, 0.15)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointBackgroundColor: '#06b6d4',
            pointRadius: 4,
          },
        ];
      } else {
        datasets = [
          {
            label: `الإيرادات (${currencySymbol})`,
            data: revenues,
            backgroundColor: 'rgba(16, 185, 129, 0.8)',
            borderRadius: 6,
          },
          {
            label: `التكاليف الإجمالية (${currencySymbol})`,
            data: totalCosts,
            backgroundColor: 'rgba(244, 63, 94, 0.65)',
            borderRadius: 6,
          },
          {
            label: `صافي الأرباح (${currencySymbol})`,
            data: netProfits,
            backgroundColor: 'rgba(6, 182, 212, 0.85)',
            borderRadius: 6,
          },
        ];
      }
    } else {
      // Cumulative View
      datasets = [
        {
          label: `التدفق النقدي التراكمي (${currencySymbol})`,
          data: cumulativeCash,
          borderColor: '#38bdf8',
          backgroundColor: (context: any) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return 'rgba(56, 189, 248, 0.2)';
            const gradient = ctx.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
            gradient.addColorStop(0, 'rgba(244, 63, 94, 0.25)'); // Below zero (negative)
            gradient.addColorStop(0.5, 'rgba(56, 189, 248, 0.2)');
            gradient.addColorStop(1, 'rgba(16, 185, 129, 0.4)'); // Above zero (positive)
            return gradient;
          },
          fill: true,
          tension: 0.35,
          borderWidth: 3,
          pointBackgroundColor: cumulativeCash.map((val) => (val >= 0 ? '#10b981' : '#f43f5e')),
          pointRadius: 5,
        },
      ];
    }

    chartInstance.current = new ChartJS(ctx, {
      type: chartType,
      data: {
        labels,
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top',
            rtl: true,
            labels: {
              color: '#cbd5e1',
              font: {
                family: 'Tajawal, sans-serif',
                size: 12,
                weight: 'bold',
              },
              usePointStyle: true,
              padding: 16,
            },
          },
          tooltip: {
            rtl: true,
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            titleColor: '#f8fafc',
            bodyColor: '#e2e8f0',
            borderColor: '#334155',
            borderWidth: 1,
            padding: 12,
            boxPadding: 6,
            usePointStyle: true,
            callbacks: {
              label: (context) => {
                const label = context.dataset.label || '';
                const val = Number(context.parsed.y).toLocaleString('ar-EG');
                return ` ${label}: ${val}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid: {
              color: 'rgba(51, 65, 85, 0.3)',
            },
            ticks: {
              color: '#94a3b8',
              font: {
                family: 'Tajawal, sans-serif',
                size: 11,
              },
            },
          },
          y: {
            grid: {
              color: 'rgba(51, 65, 85, 0.3)',
            },
            ticks: {
              color: '#94a3b8',
              font: {
                family: 'Tajawal, sans-serif',
                size: 11,
              },
              callback: (value) => {
                return Number(value).toLocaleString('ar-EG');
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [projections, currency, chartType, viewMode, currencySymbol]);

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 backdrop-blur-md shadow-xl" id="financial-projections-chart">
      
      {/* Chart Top Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-base sm:text-lg text-white">توقعات التدفقات والأرباح لـ 12 شهراً</h3>
            <p className="text-xs text-slate-400">تتبع مسار الإيرادات، التكاليف الكلية، وتراكم السيولة النقدية.</p>
          </div>
        </div>

        {/* View Mode & Chart Type Switches */}
        <div className="flex items-center gap-2 flex-wrap">
          
          {/* Mode switch */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1 text-xs">
            <button
              onClick={() => setViewMode('monthly')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                viewMode === 'monthly' ? 'bg-emerald-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              الشهري (الأرباح والتكاليف)
            </button>
            <button
              onClick={() => setViewMode('cumulative')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors ${
                viewMode === 'cumulative' ? 'bg-cyan-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              التراكمي (استرداد رأس المال)
            </button>
          </div>

          {/* Chart type switch */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center gap-1">
            <button
              onClick={() => setChartType('line')}
              className={`p-1.5 rounded-lg transition-colors ${
                chartType === 'line' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="رسم بياني خطي"
            >
              <LineChart className="w-4 h-4" />
            </button>
            <button
              onClick={() => setChartType('bar')}
              className={`p-1.5 rounded-lg transition-colors ${
                chartType === 'bar' ? 'bg-slate-800 text-cyan-400' : 'text-slate-500 hover:text-slate-300'
              }`}
              title="أعمدة بيانية"
            >
              <BarChart3 className="w-4 h-4" />
            </button>
          </div>

        </div>
      </div>

      {/* Chart Canvas Area */}
      <div className="w-full h-80 sm:h-96 relative">
        <canvas ref={chartRef} id="canvas-12month-chart" />
      </div>

      {/* Footer Info / Legend explanation */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
        <div className="flex items-center gap-1.5">
          <Info className="w-4 h-4 text-slate-500" />
          <span>
            {viewMode === 'monthly'
              ? 'ملاحظة: النقطة التي يتجاوز فيها الخط الأخضر (الإيرادات) الخط الوردي تمثل تحقيق أرباح صافية تشغيلية.'
              : 'ملاحظة: عندما يتحول التدفق التراكمي للون الأخضر (فوق الصفر)، فهذا يعني استرجاع رأس المال التأسيسي كاملاً.'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-emerald-400 font-semibold">
          نقطة التعادل الشهري: {breakEvenUnits.toLocaleString('ar-EG')} قطعة
        </span>
      </div>

    </div>
  );
};
