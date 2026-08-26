import React, { useState, useRef } from 'react';
import { ProjectData, FinancialKPIs, MonthProjection, ProjectScenario } from '../types';
import {
  exportProjectToJSON,
  exportProjectToCSV,
  exportProjectionsToCSV,
  generateProjectJSONString,
  parseImportedJSON,
  ExportBackupData
} from '../utils/exportImport';
import { formatCurrency } from '../utils/calculator';
import {
  X,
  FileDown,
  FileUp,
  FileSpreadsheet,
  FileCode,
  Copy,
  Check,
  UploadCloud,
  AlertTriangle,
  Sparkles,
  Layers,
  Info,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

interface ExportImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectData: ProjectData;
  kpis: FinancialKPIs;
  projections: MonthProjection[];
  scenarios: ProjectScenario[];
  activeScenarioId?: string | null;
  onImportData: (importedData: {
    projectData: ProjectData;
    scenarios?: ProjectScenario[];
    activeScenarioId?: string | null;
  }, mode: 'replace' | 'add_as_scenario') => void;
}

export const ExportImportModal: React.FC<ExportImportModalProps> = ({
  isOpen,
  onClose,
  projectData,
  kpis,
  projections,
  scenarios,
  activeScenarioId,
  onImportData,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'import'>('export');
  const [copied, setCopied] = useState<boolean>(false);

  // Import State
  const [rawPastedJson, setRawPastedJson] = useState<string>('');
  const [parsedPreview, setParsedPreview] = useState<{
    projectData: ProjectData;
    scenarios?: ProjectScenario[];
    activeScenarioId?: string | null;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [importMode, setImportMode] = useState<'replace' | 'add_as_scenario'>('replace');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCopyJSON = () => {
    const jsonStr = generateProjectJSONString(projectData, scenarios, activeScenarioId);
    navigator.clipboard.writeText(jsonStr).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  const processFileContent = (content: string) => {
    setImportError(null);
    const result = parseImportedJSON(content);
    if (result.error) {
      setImportError(result.error);
      setParsedPreview(null);
    } else {
      setParsedPreview({
        projectData: result.projectData,
        scenarios: result.scenarios,
        activeScenarioId: result.activeScenarioId,
      });
      setImportError(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processFileContent(content);
    };
    reader.onerror = () => {
      setImportError('حدث خطأ أثناء قراءة الملف من الجهاز.');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setImportError('يرجى اختيار ملف بامتداد .json صالح.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      processFileContent(content);
    };
    reader.readAsText(file);
  };

  const handleParsePastedJson = () => {
    if (!rawPastedJson.trim()) {
      setImportError('يرجى إدخال أو لصق كود الـ JSON أولاً.');
      return;
    }
    processFileContent(rawPastedJson);
  };

  const handleConfirmImport = () => {
    if (!parsedPreview) return;
    onImportData(parsedPreview, importMode);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200"
      id="export-import-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200"
        id="export-import-modal-card"
        dir="rtl"
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                <span>تصدير واستيراد بيانات المشروع</span>
              </h2>
              <p className="text-xs text-slate-400">
                حفظ نسخة احتياطية من دراسة الجدوى أو فتحها على أجهزة أخرى وبرامج الجداول (Excel)
              </p>
            </div>
          </div>

          <button
            id="close-export-import-modal"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-4 border-b border-slate-800 flex items-center gap-2 bg-slate-900/80">
          <button
            id="tab-export-btn"
            onClick={() => setActiveTab('export')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'export'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileDown className="w-4 h-4" />
            <span>تصدير وحفظ البيانات (Export)</span>
          </button>

          <button
            id="tab-import-btn"
            onClick={() => setActiveTab('import')}
            className={`pb-3 px-4 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all ${
              activeTab === 'import'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>استيراد واسترجاع مشروع (Import)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: EXPORT */}
          {activeTab === 'export' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 flex items-center justify-between">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-400">المشروع الحالي المراد تصديره:</div>
                  <div className="text-sm font-bold text-white flex items-center gap-2">
                    <span>{projectData.name || 'بدون اسم'}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-emerald-400 font-mono">
                      {projectData.currency}
                    </span>
                    {scenarios.length > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                        {scenarios.length} سيناريوهات
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-left font-mono text-xs text-slate-400">
                  {new Date().toLocaleDateString('ar-EG')}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3.5">
                {/* 1. Full JSON Backup */}
                <div className="bg-slate-950/40 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all group">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <FileCode className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">تصدير ملف JSON شامل (نسخة كاملة)</h4>
                        <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-800/60 font-semibold">
                          مُوصى به للحفظ
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        يحفظ جميع مدخلات المشروع، تفاصيل التكاليف، والسيناريوهات المحفوظة لتتمكن من استرجاعها والعمل عليها لاحقاً.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <button
                      id="export-json-btn"
                      onClick={() => exportProjectToJSON(projectData, scenarios, activeScenarioId)}
                      className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 transition-all active:scale-95 whitespace-nowrap"
                    >
                      <FileDown className="w-4 h-4" />
                      <span>تحميل JSON</span>
                    </button>
                    <button
                      id="copy-json-clipboard-btn"
                      onClick={handleCopyJSON}
                      className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs flex items-center gap-1.5 transition-all active:scale-95"
                      title="نسخ كود الـ JSON للحافظة"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-slate-400" />}
                      <span className="hidden sm:inline">{copied ? 'تم النسخ' : 'نسخ النص'}</span>
                    </button>
                  </div>
                </div>

                {/* 2. Comprehensive CSV */}
                <div className="bg-slate-950/40 border border-slate-800 hover:border-teal-500/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all group">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <FileSpreadsheet className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-white">تقرير دراسة الجدوى الشامل (CSV / Excel)</h4>
                        <span className="text-[10px] bg-teal-950 text-teal-300 px-2 py-0.5 rounded-full border border-teal-800/60 font-semibold">
                          متوافق مع إكسل
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        ملف CSV منظم ومقسم يتضمن تفاصيل البنود، مؤشرات الجدوى، جدول الـ 12 شهراً، والسيناريوهات بترميز UTF-8 بدون تشويه للحروف العربية.
                      </p>
                    </div>
                  </div>

                  <button
                    id="export-comprehensive-csv-btn"
                    onClick={() => exportProjectToCSV(projectData, kpis, projections, scenarios)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-teal-950/40 transition-all active:scale-95 whitespace-nowrap"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>تحميل CSV الشامل</span>
                  </button>
                </div>

                {/* 3. Projections Table Only CSV */}
                <div className="bg-slate-950/40 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all group">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Layers className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">جدول التوقعات والتدفقات 12 شهراً فقط (CSV)</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        جدول رقمي خالص يحتوي على مصفوفة الإيرادات والمصاريف والأرباح الشهرية للنمذجة المالية في إكسل.
                      </p>
                    </div>
                  </div>

                  <button
                    id="export-projections-csv-btn"
                    onClick={() => exportProjectionsToCSV(projectData, projections)}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-800/60 font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 whitespace-nowrap"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>تحميل جدول 12 شهر</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: IMPORT */}
          {activeTab === 'import' && (
            <div className="space-y-5 animate-in fade-in duration-150">
              {/* Dropzone Area */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-6 text-center cursor-pointer transition-all ${
                  isDragging
                    ? 'border-emerald-500 bg-emerald-950/20 scale-[1.01]'
                    : 'border-slate-700 hover:border-emerald-500/60 bg-slate-950/40 hover:bg-slate-900/60'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".json,application/json"
                  className="hidden"
                  id="import-file-input"
                />
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">
                  اسحب وأفلت ملف الـ JSON هنا، أو اضغط للاختيار من جهازك
                </h4>
                <p className="text-xs text-slate-400">يدعم ملفات النسخ الاحتياطية المصدرة من منصة جَدْوَاك (.json)</p>
              </div>

              {/* Or Paste Raw JSON */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">أو الصق كود JSON مباشرة:</label>
                  {rawPastedJson && (
                    <button
                      onClick={() => setRawPastedJson('')}
                      className="text-[11px] text-slate-400 hover:text-rose-400"
                    >
                      تفريغ النص
                    </button>
                  )}
                </div>
                <textarea
                  id="raw-json-paste-area"
                  rows={3}
                  value={rawPastedJson}
                  onChange={(e) => setRawPastedJson(e.target.value)}
                  placeholder='{"app": "Jadwak", "projectData": { ... }}'
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs font-mono text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                />
                {rawPastedJson && !parsedPreview && (
                  <button
                    id="parse-pasted-json-btn"
                    onClick={handleParsePastedJson}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-300 border border-slate-700 flex items-center gap-1.5 transition-all"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>فحص وتحليل النص المدخل</span>
                  </button>
                )}
              </div>

              {/* Error Message */}
              {importError && (
                <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block">تعذر استيراد الملف:</span>
                    <span>{importError}</span>
                  </div>
                </div>
              )}

              {/* Parsed Inspection Preview */}
              {parsedPreview && (
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 space-y-4 animate-in fade-in">
                  <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs sm:text-sm font-bold text-emerald-300">
                        تم فحص البيانات وتأكيد صحتها بنجاح!
                      </span>
                    </div>
                    <span className="text-xs bg-emerald-900/60 text-emerald-200 px-2 py-0.5 rounded-full border border-emerald-700/50">
                      جاهز للاستيراد
                    </span>
                  </div>

                  {/* Summary Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">اسم المشروع</span>
                      <span className="font-bold text-white truncate block">{parsedPreview.projectData.name || 'بدون اسم'}</span>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">العملة</span>
                      <span className="font-bold text-emerald-400 font-mono">{parsedPreview.projectData.currency}</span>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">رأس المال التأسيسي</span>
                      <span className="font-bold text-white font-mono">
                        {formatCurrency(parsedPreview.projectData.initialInvestment, parsedPreview.projectData.currency)}
                      </span>
                    </div>
                    <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block text-[10px]">السيناريوهات المرفقة</span>
                      <span className="font-bold text-cyan-300 font-mono">
                        {parsedPreview.scenarios?.length || 0} سيناريو
                      </span>
                    </div>
                  </div>

                  {/* Import Mode Selection */}
                  <div className="pt-2">
                    <span className="text-xs font-semibold text-slate-300 block mb-2">طريقة تطبيق البيانات:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        onClick={() => setImportMode('replace')}
                        className={`p-3 rounded-xl border text-right transition-all flex items-start gap-2.5 ${
                          importMode === 'replace'
                            ? 'bg-emerald-500/15 border-emerald-500/60 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
                        }`}
                      >
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="mt-1 accent-emerald-500"
                        />
                        <div>
                          <span className="text-xs font-bold block text-slate-200">استبدال المشروع الحالي بالكامل</span>
                          <span className="text-[11px] text-slate-400">تحديث الحاسبة والسيناريوهات بالنسخة المستوردة</span>
                        </div>
                      </button>

                      <button
                        onClick={() => setImportMode('add_as_scenario')}
                        className={`p-3 rounded-xl border text-right transition-all flex items-start gap-2.5 ${
                          importMode === 'add_as_scenario'
                            ? 'bg-cyan-500/15 border-cyan-500/60 text-white'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
                        }`}
                      >
                        <input
                          type="radio"
                          name="importMode"
                          checked={importMode === 'add_as_scenario'}
                          onChange={() => setImportMode('add_as_scenario')}
                          className="mt-1 accent-cyan-500"
                        />
                        <div>
                          <span className="text-xs font-bold block text-slate-200">إضافة كسيناريو جديد فقط</span>
                          <span className="text-[11px] text-slate-400">الاحتفاظ ببياناتك الحالية وإضافة الملف للمقارنة</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Confirm Button */}
                  <div className="pt-2 flex justify-end">
                    <button
                      id="confirm-import-data-btn"
                      onClick={handleConfirmImport}
                      className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/20 transition-all active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>تطبيق واسترجاع البيانات الآن</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-slate-400" />
            <span>البيانات تحفظ بصيغ معيارية وتعمل دون الحاجة لأي خوادم خارجية</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
