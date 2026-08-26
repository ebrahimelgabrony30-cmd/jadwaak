import React, { useState, useMemo, useEffect } from 'react';
import { ProjectData, CurrencyCode, PresetTemplate, ProjectScenario } from './types';
import { PRESET_TEMPLATES } from './data/presets';
import { calculateFinancialKPIs, generate12MonthProjections, formatCurrency } from './utils/calculator';
import { Header } from './components/Header';
import { WizardProgress } from './components/WizardProgress';
import { WizardStep1 } from './components/WizardStep1';
import { WizardStep2 } from './components/WizardStep2';
import { WizardStep3 } from './components/WizardStep3';
import { ResultsDashboard } from './components/ResultsDashboard';
import { FinancialChart } from './components/FinancialChart';
import { SensitivityAnalysis } from './components/SensitivityAnalysis';
import { StrategicInsights } from './components/StrategicInsights';
import { PrintableReport } from './components/PrintableReport';
import { ProjectionsTable } from './components/ProjectionsTable';
import { ScenarioComparison } from './components/ScenarioComparison';
import { ExportImportModal } from './components/ExportImportModal';
import { Logo } from './components/Logo';
import confetti from 'canvas-confetti';
import {
  Layers,
  ArrowRight,
  FileDown,
  Sparkles,
  BarChart3,
  Sliders,
  TableProperties,
  Lightbulb,
  Check,
  RotateCcw,
  Printer,
  ChevronLeft,
  ArrowRightLeft,
  Copy,
  FileSpreadsheet,
  FileUp
} from 'lucide-react';

const SCENARIOS_STORAGE_KEY = 'jadwak_saved_scenarios_v1';

export default function App() {
  // Initialize with Specialty Coffee preset
  const [projectData, setProjectData] = useState<ProjectData>(PRESET_TEMPLATES[0].data);
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isCalculated, setIsCalculated] = useState<boolean>(true);
  const [activeResultsTab, setActiveResultsTab] = useState<'overview' | 'projections' | 'scenarios' | 'sensitivity' | 'insights'>('overview');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isExportImportOpen, setIsExportImportOpen] = useState<boolean>(false);

  // Scenarios state
  const [scenarios, setScenarios] = useState<ProjectScenario[]>(() => {
    try {
      const saved = localStorage.getItem(SCENARIOS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      // ignore
    }
    // Default initial baseline scenario
    return [
      {
        id: 'scenario-base',
        name: 'السيناريو الأساسي (مقهى مختص)',
        tag: 'أساسي',
        createdAt: new Date().toLocaleDateString('ar-EG'),
        description: 'النموذج المرجعي المبدئي للافتراضات',
        data: PRESET_TEMPLATES[0].data,
      },
    ];
  });

  const [activeScenarioId, setActiveScenarioId] = useState<string | null>('scenario-base');

  // Save scenarios to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SCENARIOS_STORAGE_KEY, JSON.stringify(scenarios));
    } catch (e) {
      // ignore
    }
  }, [scenarios]);

  // Compute live KPIs and 12-Month Projections
  const kpis = useMemo(() => calculateFinancialKPIs(projectData), [projectData]);
  const projections = useMemo(() => generate12MonthProjections(projectData), [projectData]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUpdateProjectData = (updates: Partial<ProjectData>) => {
    setProjectData((prev) => ({ ...prev, ...updates }));
  };

  const handleApplyPreset = (preset: PresetTemplate) => {
    setProjectData(preset.data);
    setIsCalculated(true);
    
    // Add as a new scenario if not existing
    const newId = `scenario-preset-${Date.now()}`;
    const newScenario: ProjectScenario = {
      id: newId,
      name: preset.name,
      tag: 'مخصص',
      createdAt: new Date().toLocaleDateString('ar-EG'),
      description: `نموذج جاهز: ${preset.name}`,
      data: preset.data,
    };
    setScenarios((prev) => [newScenario, ...prev]);
    setActiveScenarioId(newId);

    showToast(`تم تحميل نموذج: ${preset.name} وحفظه في السيناريوهات`);
  };

  const handleReset = () => {
    setProjectData({
      name: '',
      industry: 'المطاعم والكافيهات',
      currency: 'SAR',
      description: '',
      ownerName: '',
      initialInvestment: 0,
      capexItems: [],
      monthlyFixedCost: 0,
      fixedCostItems: [],
      variableCostPerUnit: 0,
      variableCostItems: [],
      sellingPricePerUnit: 0,
      expectedMonthlySalesUnits: 0,
      monthlyGrowthRate: 5,
      taxRatePercent: 15,
    });
    setCurrentStep(1);
    setIsCalculated(false);
    showToast('تمت إعادة ضبط الحاسبة إلى وضع البداية');
  };

  const handleCalculate = () => {
    setIsCalculated(true);
    if (kpis.monthlyNetProfit > 0) {
      try {
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#06b6d4', '#38bdf8', '#fbbf24'],
        });
      } catch (e) {
        // ignore
      }
    }
    showToast('تم تحديث نتائج دراسة الجدوى والتحليل المالي!');
    setTimeout(() => {
      const el = document.getElementById('results-section-anchor');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  // Scenario Handlers
  const handleSaveCurrentAsScenario = (name: string, tag: ProjectScenario['tag'], description?: string) => {
    const newScenario: ProjectScenario = {
      id: `scenario-${Date.now()}`,
      name,
      tag,
      createdAt: new Date().toLocaleDateString('ar-EG'),
      description,
      data: JSON.parse(JSON.stringify(projectData)),
    };

    setScenarios((prev) => [newScenario, ...prev]);
    setActiveScenarioId(newScenario.id);
    showToast(`تم حفظ نسخة "${name}" بنجاح في قائمة السيناريوهات!`);
  };

  const handleLoadScenario = (sc: ProjectScenario) => {
    setProjectData(JSON.parse(JSON.stringify(sc.data)));
    setActiveScenarioId(sc.id);
    setIsCalculated(true);
    showToast(`تم تفعيل سيناريو "${sc.name}" في الحاسبة`);
  };

  const handleDeleteScenario = (scenarioId: string) => {
    setScenarios((prev) => prev.filter((s) => s.id !== scenarioId));
    if (activeScenarioId === scenarioId) {
      setActiveScenarioId(scenarios[0]?.id || null);
    }
    showToast('تم حذف السيناريو بنجاح');
  };

  const handleUpdateScenarioName = (scenarioId: string, newName: string) => {
    setScenarios((prev) =>
      prev.map((s) => (s.id === scenarioId ? { ...s, name: newName } : s))
    );
    showToast('تم تعديل اسم السيناريو');
  };

  const handleQuickGenerateScenario = (type: 'optimistic' | 'pessimistic' | 'cost_cutting') => {
    const base = JSON.parse(JSON.stringify(projectData)) as ProjectData;
    let newScenario: ProjectScenario;

    if (type === 'optimistic') {
      const optData: ProjectData = {
        ...base,
        name: `${base.name || 'المشروع'} (السيناريو المتفائل)`,
        expectedMonthlySalesUnits: Math.round(base.expectedMonthlySalesUnits * 1.25),
        sellingPricePerUnit: Number((base.sellingPricePerUnit * 1.1).toFixed(1)),
        monthlyGrowthRate: Math.min(25, base.monthlyGrowthRate + 3),
      };
      newScenario = {
        id: `sc-opt-${Date.now()}`,
        name: `سيناريو التفاؤل (+25% مبيعات)`,
        tag: 'متفائل',
        createdAt: new Date().toLocaleDateString('ar-EG'),
        description: 'ارتفاع المبيعات بنسبة 25% ورفع السعر بنسبة 10%',
        data: optData,
      };
    } else if (type === 'pessimistic') {
      const pessData: ProjectData = {
        ...base,
        name: `${base.name || 'المشروع'} (السيناريو المتحفظ)`,
        expectedMonthlySalesUnits: Math.round(base.expectedMonthlySalesUnits * 0.8),
        variableCostPerUnit: Number((base.variableCostPerUnit * 1.15).toFixed(1)),
        monthlyGrowthRate: Math.max(0, base.monthlyGrowthRate - 2),
      };
      newScenario = {
        id: `sc-pess-${Date.now()}`,
        name: `السيناريو المتحفظ (-20% مبيعات)`,
        tag: 'متحفظ',
        createdAt: new Date().toLocaleDateString('ar-EG'),
        description: 'انخفاض المبيعات 20% وارتفاع التكاليف المتغيرة 15%',
        data: pessData,
      };
    } else {
      const leanData: ProjectData = {
        ...base,
        name: `${base.name || 'المشروع'} (ترشيد النفقات)`,
        monthlyFixedCost: Number((base.monthlyFixedCost * 0.75).toFixed(0)),
        initialInvestment: Number((base.initialInvestment * 0.8).toFixed(0)),
      };
      newScenario = {
        id: `sc-lean-${Date.now()}`,
        name: `سيناريو ترشيد النفقات (-25% تكاليف)`,
        tag: 'مخصص',
        createdAt: new Date().toLocaleDateString('ar-EG'),
        description: 'تخفيض التكاليف الثابتة والتأسيسية بنسبة 25%',
        data: leanData,
      };
    }

    setScenarios((prev) => [newScenario, ...prev]);
    showToast(`تم إنشاء "${newScenario.name}" بنجاح!`);
    setActiveResultsTab('scenarios');
  };

  const handleImportData = (
    imported: {
      projectData: ProjectData;
      scenarios?: ProjectScenario[];
      activeScenarioId?: string | null;
      exportedAt?: string;
    },
    mode: 'replace' | 'add_as_scenario'
  ) => {
    if (mode === 'replace') {
      setProjectData(imported.projectData);
      if (imported.scenarios && Array.isArray(imported.scenarios) && imported.scenarios.length > 0) {
        setScenarios(imported.scenarios);
      }
      if (imported.activeScenarioId) {
        setActiveScenarioId(imported.activeScenarioId);
      }
      setIsCalculated(true);
      showToast(`تم استيراد واسترجاع دراسة "${imported.projectData.name || 'المشروع'}" بنجاح!`);
      // Scroll to results or start step
      setTimeout(() => {
        const el = document.getElementById('results-section-anchor');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      // Add as a new scenario
      const newScenarioId = `sc-import-${Date.now()}`;
      const newScenario: ProjectScenario = {
        id: newScenarioId,
        name: imported.projectData.name ? `مستورد: ${imported.projectData.name}` : 'مشروع مستورد',
        tag: 'مخصص',
        createdAt: new Date().toLocaleDateString('ar-EG'),
        description: `تم استيراده من ملف بيانات خارجي (${imported.exportedAt || new Date().toLocaleDateString('ar-EG')})`,
        data: imported.projectData,
      };

      setScenarios((prev) => [newScenario, ...prev]);
      setActiveScenarioId(newScenarioId);
      setIsCalculated(true);
      setActiveResultsTab('scenarios');
      showToast(`تمت إضافة دراسة "${imported.projectData.name || 'المشروع'}" كسيناريو جديد بنجاح!`);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    showToast('جاري إنشاء وتحميل تقرير PDF بدقة عالية...');
    const element = document.getElementById('printable-feasibility-report');
    if (!element) {
      window.print();
      return;
    }

    const html2pdf = (window as any).html2pdf;
    if (typeof html2pdf === 'function') {
      element.classList.remove('hidden');
      element.style.display = 'block';

      const opt = {
        margin: [6, 6, 6, 6],
        filename: `دراسة_جدوى_${projectData.name ? projectData.name.replace(/\s+/g, '_') : 'مشروع'}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          logging: false,
          scrollY: 0,
        },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };

      html2pdf()
        .set(opt)
        .from(element)
        .save()
        .then(() => {
          element.classList.add('hidden');
          element.style.display = '';
          showToast('تم تحميل التقرير PDF بنجاح!');
        })
        .catch(() => {
          element.classList.add('hidden');
          element.style.display = '';
          window.print();
        });
    } else {
      window.print();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-emerald-500 selection:text-white" dir="rtl">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-50 bg-slate-900 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 text-xs sm:text-sm font-semibold animate-in fade-in slide-in-from-bottom-4 duration-200 no-print">
          <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header */}
      <Header
        currentCurrency={projectData.currency}
        onSelectCurrency={(curr) => handleUpdateProjectData({ currency: curr })}
        onApplyPreset={handleApplyPreset}
        onReset={handleReset}
        onExportPDF={handleExportPDF}
        onPrint={handlePrint}
        onOpenExportImport={() => setIsExportImportOpen(true)}
        projectData={projectData}
        scenarios={scenarios}
        activeScenarioId={activeScenarioId}
        onOpenScenarioComparison={() => {
          setIsCalculated(true);
          setActiveResultsTab('scenarios');
          setTimeout(() => {
            const el = document.getElementById('results-section-anchor');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }, 100);
        }}
      />

      {/* Main App Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 no-print">
        
        {/* Hero & Quick Presets Strip */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/50">
                <Sparkles className="w-3.5 h-3.5" />
                حاسبة الجدوى المالية ومحاكاة السيناريوهات
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">• إصدار 2026 الاحترافي</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              دراسة جدوى سريعة ومقارنة سيناريوهات لمشروعك الناشئ
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              احسب نقطة التعادل، هوامش الربح، وفترة الاسترداد، وقارن بين سيناريوهات التفاؤل والتحفظ لـ 12 شهراً مع تقرير PDF جاهز للطباعة والاعتماد.
            </p>
          </div>

          {/* Quick Preset Selector Chips */}
          <div className="w-full lg:w-auto bg-slate-900/60 border border-slate-800 p-3 rounded-2xl">
            <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>جرب دراسة جدوى فورية لأحد النماذج:</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_TEMPLATES.map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => handleApplyPreset(preset)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    projectData.name === preset.data.name
                      ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/50'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Multi-Step Input Wizard Section */}
        <section className="space-y-6" id="wizard-section">
          <WizardProgress
            currentStep={currentStep}
            onSelectStep={(step) => setCurrentStep(step)}
          />

          {currentStep === 1 && (
            <WizardStep1
              data={projectData}
              onChange={handleUpdateProjectData}
              onNext={() => setCurrentStep(2)}
            />
          )}

          {currentStep === 2 && (
            <WizardStep2
              data={projectData}
              onChange={handleUpdateProjectData}
              onNext={() => setCurrentStep(3)}
              onPrev={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && (
            <WizardStep3
              data={projectData}
              onChange={handleUpdateProjectData}
              onPrev={() => setCurrentStep(2)}
              onCalculate={handleCalculate}
            />
          )}
        </section>

        {/* Results & Financial Analysis Section */}
        {isCalculated && (
          <section className="space-y-8 pt-6 border-t border-slate-800" id="results-section-anchor">
            
            {/* Results Navigation Tabs */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                  <span>لوحة النتائج والتحليل المالي المتكامل</span>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                    مباشر
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  جميع المؤشرات محسوبة استناداً إلى نموذج التدفقات النقدية ونقطة التعادل واقتصاديات الوحدة.
                </p>
              </div>

              {/* Tab Selector */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-2xl border border-slate-800 text-xs overflow-x-auto">
                <button
                  onClick={() => setActiveResultsTab('overview')}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                    activeResultsTab === 'overview'
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>المؤشرات والرسم البياني</span>
                </button>

                <button
                  onClick={() => setActiveResultsTab('scenarios')}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                    activeResultsTab === 'scenarios'
                      ? 'bg-cyan-500 text-slate-950 shadow-md'
                      : 'text-cyan-400 hover:text-cyan-200 bg-cyan-950/30'
                  }`}
                >
                  <ArrowRightLeft className="w-3.5 h-3.5" />
                  <span>مقارنة السيناريوهات ({scenarios.length})</span>
                </button>

                <button
                  onClick={() => setActiveResultsTab('projections')}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                    activeResultsTab === 'projections'
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <TableProperties className="w-3.5 h-3.5" />
                  <span>جدول الـ 12 شهراً</span>
                </button>

                <button
                  onClick={() => setActiveResultsTab('sensitivity')}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                    activeResultsTab === 'sensitivity'
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>تحليل الحساسية</span>
                </button>

                <button
                  onClick={() => setActiveResultsTab('insights')}
                  className={`px-3.5 py-2 rounded-xl font-bold flex items-center gap-1.5 transition-colors ${
                    activeResultsTab === 'insights'
                      ? 'bg-emerald-500 text-slate-950 shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>التوصيات والمخاطر</span>
                </button>
              </div>
            </div>

            {/* Tab 1: Overview (KPIs + Chart) */}
            {activeResultsTab === 'overview' && (
              <div className="space-y-8 animate-in fade-in duration-200">
                <ResultsDashboard
                  data={projectData}
                  kpis={kpis}
                  scenarios={scenarios}
                  activeScenarioId={activeScenarioId}
                  onSelectScenario={handleLoadScenario}
                  onOpenScenarioComparison={() => setActiveResultsTab('scenarios')}
                  onEditSection={(step) => setCurrentStep(step)}
                />

                <FinancialChart
                  projections={projections}
                  currency={projectData.currency}
                  breakEvenUnits={kpis.breakEvenUnits}
                />

                <StrategicInsights data={projectData} kpis={kpis} />
              </div>
            )}

            {/* Tab 2: Scenario Comparison View */}
            {activeResultsTab === 'scenarios' && (
              <div className="animate-in fade-in duration-200">
                <ScenarioComparison
                  currentProject={projectData}
                  scenarios={scenarios}
                  activeScenarioId={activeScenarioId}
                  onSaveCurrentAsScenario={handleSaveCurrentAsScenario}
                  onLoadScenario={handleLoadScenario}
                  onDeleteScenario={handleDeleteScenario}
                  onUpdateScenarioName={handleUpdateScenarioName}
                  onQuickGenerateScenario={handleQuickGenerateScenario}
                />
              </div>
            )}

            {/* Tab 3: 12-Month Projections Table */}
            {activeResultsTab === 'projections' && (
              <div className="animate-in fade-in duration-200">
                <ProjectionsTable
                  projections={projections}
                  projectData={projectData}
                  kpis={kpis}
                  onExportPDF={handleExportPDF}
                />
              </div>
            )}

            {/* Tab 4: Sensitivity Analysis */}
            {activeResultsTab === 'sensitivity' && (
              <div className="animate-in fade-in duration-200">
                <SensitivityAnalysis data={projectData} />
              </div>
            )}

            {/* Tab 5: Strategic Recommendations */}
            {activeResultsTab === 'insights' && (
              <div className="animate-in fade-in duration-200">
                <StrategicInsights data={projectData} kpis={kpis} />
              </div>
            )}

            {/* Call to action: Download Full PDF Report banner */}
            <div className="rounded-3xl bg-gradient-to-r from-emerald-900/60 via-slate-900 to-teal-900/60 border border-emerald-500/40 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-2xl">
              <div className="space-y-1 text-center sm:text-right">
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400" />
                  <span>هل ترغب في مشاركة هذه الدراسة والسيناريوهات مع الشركاء أو المستثمرين؟</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-300">
                  يمكنك استخراج ملف PDF مصمم ومعتمد يحتوي على كامل الجداول والرسوم البيانية وتفاصيل مقارنة السيناريوهات وتوقيع الاعتماد.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsExportImportOpen(true)}
                  className="px-4 py-3 rounded-2xl bg-teal-950/80 hover:bg-teal-900 border border-teal-700/60 text-teal-300 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 shadow-md"
                >
                  <FileSpreadsheet className="w-4 h-4 text-teal-400" />
                  <span>تصدير / استيراد (CSV & JSON)</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold flex items-center gap-2 border border-slate-700 transition-all active:scale-95"
                >
                  <Printer className="w-4 h-4 text-cyan-400" />
                  <span>طباعة فورية</span>
                </button>

                <button
                  onClick={handleExportPDF}
                  className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-xl shadow-emerald-500/25 flex items-center gap-2 transition-all active:scale-95"
                >
                  <FileDown className="w-4 h-4" />
                  <span>تحميل التقرير PDF</span>
                </button>
              </div>
            </div>

          </section>
        )}

      </main>

      {/* Printable Sheet for html2pdf.js & Native Printing */}
      <PrintableReport
        data={projectData}
        kpis={kpis}
        projections={projections}
        scenarios={scenarios}
      />

      {/* Export / Import Data Modal (JSON / CSV / Projections) */}
      <ExportImportModal
        isOpen={isExportImportOpen}
        onClose={() => setIsExportImportOpen(false)}
        projectData={projectData}
        kpis={kpis}
        projections={projections}
        scenarios={scenarios}
        activeScenarioId={activeScenarioId}
        onImportData={handleImportData}
      />

      {/* Footer */}
      <footer className="w-full border-t border-slate-800/80 py-8 bg-slate-950 text-slate-500 text-xs no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size="sm" showText={false} />
            <div>
              <span className="font-bold text-slate-300">جَدْوَاك - JADWAK</span>
              <span className="text-slate-500 mx-2">|</span>
              <span>منصة دراسات الجدوى والتحليل المالي الذكي ومحاكاة السيناريوهات</span>
            </div>
          </div>

          <div className="text-center sm:text-left text-slate-500 text-[11px]">
            جميع الحقوق محفوظة © {new Date().getFullYear()} • حاسبة معتمدة للمشاريع الصغيرة والمتوسطة
          </div>
        </div>
      </footer>

    </div>
  );
}
