import { ProjectData, FinancialKPIs, MonthProjection, ProjectScenario, CurrencyCode } from '../types';
import { calculateFinancialKPIs, generate12MonthProjections } from './calculator';

export interface ExportBackupData {
  app: string;
  version: string;
  exportedAt: string;
  projectData: ProjectData;
  scenarios?: ProjectScenario[];
  activeScenarioId?: string | null;
}

// Utility to trigger browser file download
function triggerDownload(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Format date for filename
function getFilenameDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Clean string for filename
function sanitizeFilename(name: string): string {
  return (name || 'مشروع')
    .trim()
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/\s+/g, '_');
}

/**
 * Export full project state to JSON
 */
export function exportProjectToJSON(
  projectData: ProjectData,
  scenarios: ProjectScenario[] = [],
  activeScenarioId: string | null = null
): void {
  const backup: ExportBackupData = {
    app: 'Jadwak - منصة جدواك لدراسات الجدوى والتحليل المالي',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    projectData,
    scenarios,
    activeScenarioId,
  };

  const jsonString = JSON.stringify(backup, null, 2);
  const cleanName = sanitizeFilename(projectData.name);
  const filename = `دراسة_جدوى_${cleanName}_نسخة_احتياطية_${getFilenameDate()}.json`;

  triggerDownload(jsonString, filename, 'application/json;charset=utf-8');
}

/**
 * Generate full JSON string (for copy to clipboard)
 */
export function generateProjectJSONString(
  projectData: ProjectData,
  scenarios: ProjectScenario[] = [],
  activeScenarioId: string | null = null
): string {
  const backup: ExportBackupData = {
    app: 'Jadwak - منصة جدواك لدراسات الجدوى والتحليل المالي',
    version: '2.0.0',
    exportedAt: new Date().toISOString(),
    projectData,
    scenarios,
    activeScenarioId,
  };

  return JSON.stringify(backup, null, 2);
}

/**
 * Escape CSV field to handle quotes, commas, and line breaks
 */
function escapeCSV(val: any): string {
  if (val === null || val === undefined) return '""';
  const str = String(val).replace(/"/g, '""');
  return `"${str}"`;
}

/**
 * Export Full Feasibility Study to CSV with UTF-8 BOM
 */
export function exportProjectToCSV(
  projectData: ProjectData,
  kpis: FinancialKPIs,
  projections: MonthProjection[],
  scenarios: ProjectScenario[] = []
): void {
  const lines: string[] = [];
  const curr = projectData.currency || 'SAR';

  // Header Banner
  lines.push(`${escapeCSV('منصة جَدْوَاك - تقرير دراسة الجدوى والتحليل المالي الشامل')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('تاريخ التقرير')},${escapeCSV(new Date().toLocaleDateString('ar-EG'))},${escapeCSV('العملة')},${escapeCSV(curr)},${escapeCSV('')}`);
  lines.push(''); // blank row

  // 1. Project Basic Information
  lines.push(`${escapeCSV('=== القسم 1: المعلومات الأساسية للمشروع ===')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('اسم المشروع')},${escapeCSV(projectData.name || 'بدون اسم')}`);
  lines.push(`${escapeCSV('القطاع / المجال')},${escapeCSV(projectData.industry || '-')}`);
  lines.push(`${escapeCSV('صاحب المشروع / رائد الأعمال')},${escapeCSV(projectData.ownerName || '-')}`);
  lines.push(`${escapeCSV('وصف المشروع')},${escapeCSV(projectData.description || '-')}`);
  lines.push(`${escapeCSV('معدل النمو الشهري المتوقع (%)')},${escapeCSV(projectData.monthlyGrowthRate || 0)}`);
  lines.push(`${escapeCSV('نسبة الضريبة (%)')},${escapeCSV(projectData.taxRatePercent || 0)}`);
  lines.push('');

  // 2. Financial KPIs Summary
  lines.push(`${escapeCSV('=== القسم 2: ملخص المؤشرات المالية والجدوى ===')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('المؤشر المالي')},${escapeCSV('القيمة المحسوبة')},${escapeCSV('الوحدة')}`);
  lines.push(`${escapeCSV('حالة الجدوى والتقييم')},${escapeCSV(kpis.feasibilityStatus)},${escapeCSV(`الدرجة: ${kpis.feasibilityScore}/100`)}`);
  lines.push(`${escapeCSV('رأس المال التأسيسي (CAPEX)')},${escapeCSV(projectData.initialInvestment)},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('التكاليف الثابتة الشهرية (OPEX)')},${escapeCSV(projectData.monthlyFixedCost)},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('سعر بيع الوحدة')},${escapeCSV(projectData.sellingPricePerUnit)},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('التكلفة المتغيرة للوحدة')},${escapeCSV(projectData.variableCostPerUnit)},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('هامش المساهمة للوحدة')},${escapeCSV(kpis.unitContributionMargin.toFixed(2))},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('نسبة هامش المساهمة')},${escapeCSV(kpis.contributionMarginRatio.toFixed(1))},${escapeCSV('%')}`);
  lines.push(`${escapeCSV('نقطة التعادل بالوحدات')},${escapeCSV(kpis.breakEvenUnits)},${escapeCSV('وحدة شهرياً')}`);
  lines.push(`${escapeCSV('نقطة التعادل بالمبلغ')},${escapeCSV(kpis.breakEvenRevenue.toFixed(0))},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('نسبة المبيعات المطلوبة للتعادل')},${escapeCSV(kpis.breakEvenCapacityPercent.toFixed(1))},${escapeCSV('%')}`);
  lines.push(`${escapeCSV('المبيعات الشهرية المتوقعة')},${escapeCSV(projectData.expectedMonthlySalesUnits)},${escapeCSV('وحدة')}`);
  lines.push(`${escapeCSV('الإيراد الشهري المتوقع')},${escapeCSV(kpis.monthlyRevenue.toFixed(0))},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('صافي الربح الشهري')},${escapeCSV(kpis.monthlyNetProfit.toFixed(0))},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('هامش صافي الربح')},${escapeCSV(kpis.netProfitMargin.toFixed(1))},${escapeCSV('%')}`);
  lines.push(`${escapeCSV('صافي الربح السنوي المتوقع (12 شهر)')},${escapeCSV(kpis.annualNetProfit.toFixed(0))},${escapeCSV(curr)}`);
  lines.push(`${escapeCSV('فترة استرداد رأس المال')},${escapeCSV(kpis.paybackPeriodMonths === 999 ? 'غير قابلة للاسترداد' : kpis.paybackPeriodMonths)},${escapeCSV('شهراً')}`);
  lines.push(`${escapeCSV('العائد على الاستثمار السنوي (ROI)')},${escapeCSV(kpis.annualROI.toFixed(1))},${escapeCSV('%')}`);
  lines.push('');

  // 3. CAPEX Breakdown
  lines.push(`${escapeCSV('=== القسم 3: تفاصيل التكاليف التأسيسية (CAPEX) ===')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('البند')},${escapeCSV('المبلغ')},${escapeCSV('العملة')}`);
  if (projectData.capexItems && projectData.capexItems.length > 0) {
    projectData.capexItems.forEach((item) => {
      lines.push(`${escapeCSV(item.name)},${escapeCSV(item.amount)},${escapeCSV(curr)}`);
    });
  } else {
    lines.push(`${escapeCSV('إجمالي رأس المال التأسيسي')},${escapeCSV(projectData.initialInvestment)},${escapeCSV(curr)}`);
  }
  lines.push(`${escapeCSV('الإجمالي الكلي للتأسيس')},${escapeCSV(projectData.initialInvestment)},${escapeCSV(curr)}`);
  lines.push('');

  // 4. Fixed Monthly Costs Breakdown
  lines.push(`${escapeCSV('=== القسم 4: تفاصيل التكاليف الثابتة الشهرية (Monthly Fixed Costs) ===')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('البند')},${escapeCSV('المبلغ الشهري')},${escapeCSV('العملة')}`);
  if (projectData.fixedCostItems && projectData.fixedCostItems.length > 0) {
    projectData.fixedCostItems.forEach((item) => {
      lines.push(`${escapeCSV(item.name)},${escapeCSV(item.amount)},${escapeCSV(curr)}`);
    });
  } else {
    lines.push(`${escapeCSV('إجمالي التكاليف الثابتة')},${escapeCSV(projectData.monthlyFixedCost)},${escapeCSV(curr)}`);
  }
  lines.push(`${escapeCSV('إجمالي التكاليف الثابتة الشهرية')},${escapeCSV(projectData.monthlyFixedCost)},${escapeCSV(curr)}`);
  lines.push('');

  // 5. Variable Unit Costs Breakdown
  lines.push(`${escapeCSV('=== القسم 5: تفاصيل التكاليف المتغيرة للوحدة (Variable Unit Costs) ===')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push(`${escapeCSV('بند التكلفة للوحدة')},${escapeCSV('التكلفة')},${escapeCSV('العملة')}`);
  if (projectData.variableCostItems && projectData.variableCostItems.length > 0) {
    projectData.variableCostItems.forEach((item) => {
      lines.push(`${escapeCSV(item.name)},${escapeCSV(item.amount)},${escapeCSV(curr)}`);
    });
  } else {
    lines.push(`${escapeCSV('إجمالي التكلفة المتغيرة للوحدة')},${escapeCSV(projectData.variableCostPerUnit)},${escapeCSV(curr)}`);
  }
  lines.push(`${escapeCSV('إجمالي التكلفة المتغيرة للوحدة')},${escapeCSV(projectData.variableCostPerUnit)},${escapeCSV(curr)}`);
  lines.push('');

  // 6. 12-Month Financial Projections
  lines.push(`${escapeCSV('=== القسم 6: جدول التوقعات والتدفقات المالية لـ 12 شهراً ===')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')}`);
  lines.push([
    escapeCSV('الشهر'),
    escapeCSV('المبيعات (وحدة)'),
    escapeCSV(`الإيرادات (${curr})`),
    escapeCSV(`التكاليف الثابتة (${curr})`),
    escapeCSV(`التكاليف المتغيرة (${curr})`),
    escapeCSV(`إجمالي التكاليف (${curr})`),
    escapeCSV(`صافي الربح الشهري (${curr})`),
    escapeCSV(`التدفق النقدي التراكمي (${curr})`),
    escapeCSV('حالة استرداد رأس المال')
  ].join(','));

  projections.forEach((p) => {
    lines.push([
      escapeCSV(p.monthName),
      escapeCSV(p.salesUnits),
      escapeCSV(p.revenue),
      escapeCSV(p.fixedCost),
      escapeCSV(p.variableCost),
      escapeCSV(p.totalCost),
      escapeCSV(p.netProfit),
      escapeCSV(p.cumulativeCashFlow),
      escapeCSV(p.isBreakEvenReached ? 'تم التعافي والاسترداد' : 'فترة الاستثمار التأسيسي')
    ].join(','));
  });

  // Annual Totals Row
  const totalUnits = projections.reduce((s, p) => s + p.salesUnits, 0);
  const totalRev = projections.reduce((s, p) => s + p.revenue, 0);
  const totalFix = projections.reduce((s, p) => s + p.fixedCost, 0);
  const totalVar = projections.reduce((s, p) => s + p.variableCost, 0);
  const totalCosts = projections.reduce((s, p) => s + p.totalCost, 0);
  const totalProfit = projections.reduce((s, p) => s + p.netProfit, 0);

  lines.push([
    escapeCSV('الإجمالي السنوي'),
    escapeCSV(totalUnits),
    escapeCSV(totalRev),
    escapeCSV(totalFix),
    escapeCSV(totalVar),
    escapeCSV(totalCosts),
    escapeCSV(totalProfit),
    escapeCSV(projections[projections.length - 1]?.cumulativeCashFlow || 0),
    escapeCSV('-')
  ].join(','));
  lines.push('');

  // 7. Scenarios Comparison Summary (if any)
  if (scenarios && scenarios.length > 0) {
    lines.push(`${escapeCSV('=== القسم 7: مقارنة السيناريوهات المحفوظة ===')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')},${escapeCSV('')}`);
    lines.push([
      escapeCSV('اسم السيناريو'),
      escapeCSV('التصنيف'),
      escapeCSV(`رأس المال (${curr})`),
      escapeCSV('المبيعات (وحدة)'),
      escapeCSV(`صافي الربح الشهري (${curr})`),
      escapeCSV('نقطة التعادل (وحدة)'),
      escapeCSV('فترة الاسترداد (شهراً)')
    ].join(','));

    scenarios.forEach((sc) => {
      const scKPIs = calculateFinancialKPIs(sc.data);
      lines.push([
        escapeCSV(sc.name),
        escapeCSV(sc.tag),
        escapeCSV(sc.data.initialInvestment),
        escapeCSV(sc.data.expectedMonthlySalesUnits),
        escapeCSV(scKPIs.monthlyNetProfit.toFixed(0)),
        escapeCSV(scKPIs.breakEvenUnits),
        escapeCSV(scKPIs.paybackPeriodMonths === 999 ? 'غير مسترد' : scKPIs.paybackPeriodMonths)
      ].join(','));
    });
    lines.push('');
  }

  // Prepend UTF-8 Byte Order Mark (BOM) so Excel opens Arabic correctly
  const csvContent = '\uFEFF' + lines.join('\r\n');
  const cleanName = sanitizeFilename(projectData.name);
  const filename = `دراسة_جدوى_${cleanName}_شامل_${getFilenameDate()}.csv`;

  triggerDownload(csvContent, filename, 'text/csv;charset=utf-8;');
}

/**
 * Export only 12-Month Financial Projections table to CSV
 */
export function exportProjectionsToCSV(
  projectData: ProjectData,
  projections: MonthProjection[]
): void {
  const lines: string[] = [];
  const curr = projectData.currency || 'SAR';

  lines.push(`${escapeCSV('جدول التوقعات والتدفقات المالية الشهرية (12 شهراً)')},${escapeCSV(projectData.name || 'المشروع')},${escapeCSV('العملة:')},${escapeCSV(curr)}`);
  lines.push('');

  lines.push([
    escapeCSV('الشهر'),
    escapeCSV('مبيعات الوحدات'),
    escapeCSV(`الإيراد الشهري (${curr})`),
    escapeCSV(`التكلفة الثابتة (${curr})`),
    escapeCSV(`التكلفة المتغيرة (${curr})`),
    escapeCSV(`إجمالي المصاريف (${curr})`),
    escapeCSV(`صافي الربح (${curr})`),
    escapeCSV(`التدفق النقدي التراكمي (${curr})`),
    escapeCSV('حالة الاسترداد')
  ].join(','));

  projections.forEach((p) => {
    lines.push([
      escapeCSV(p.monthName),
      escapeCSV(p.salesUnits),
      escapeCSV(p.revenue),
      escapeCSV(p.fixedCost),
      escapeCSV(p.variableCost),
      escapeCSV(p.totalCost),
      escapeCSV(p.netProfit),
      escapeCSV(p.cumulativeCashFlow),
      escapeCSV(p.isBreakEvenReached ? 'مسترد' : 'قيد الاسترداد')
    ].join(','));
  });

  const totalUnits = projections.reduce((s, p) => s + p.salesUnits, 0);
  const totalRev = projections.reduce((s, p) => s + p.revenue, 0);
  const totalFix = projections.reduce((s, p) => s + p.fixedCost, 0);
  const totalVar = projections.reduce((s, p) => s + p.variableCost, 0);
  const totalCosts = projections.reduce((s, p) => s + p.totalCost, 0);
  const totalProfit = projections.reduce((s, p) => s + p.netProfit, 0);

  lines.push([
    escapeCSV('الإجمالي السنوي'),
    escapeCSV(totalUnits),
    escapeCSV(totalRev),
    escapeCSV(totalFix),
    escapeCSV(totalVar),
    escapeCSV(totalCosts),
    escapeCSV(totalProfit),
    escapeCSV(projections[projections.length - 1]?.cumulativeCashFlow || 0),
    escapeCSV('-')
  ].join(','));

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const cleanName = sanitizeFilename(projectData.name);
  const filename = `توقعات_التدفقات_المالية_12_شهرا_${cleanName}_${getFilenameDate()}.csv`;

  triggerDownload(csvContent, filename, 'text/csv;charset=utf-8;');
}

/**
 * Validate and parse imported JSON string
 */
export function parseImportedJSON(rawJson: string): {
  projectData: ProjectData;
  scenarios?: ProjectScenario[];
  activeScenarioId?: string | null;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson);

    // Case 1: Wrapped Backup Format
    let dataCandidate: any = null;
    let scenariosCandidate: ProjectScenario[] | undefined = undefined;
    let activeScenarioIdCandidate: string | null | undefined = null;

    if (parsed.projectData && typeof parsed.projectData === 'object') {
      dataCandidate = parsed.projectData;
      if (Array.isArray(parsed.scenarios)) {
        scenariosCandidate = parsed.scenarios;
      }
      activeScenarioIdCandidate = parsed.activeScenarioId || null;
    } else if (parsed.name !== undefined || parsed.initialInvestment !== undefined || parsed.sellingPricePerUnit !== undefined) {
      // Case 2: Raw ProjectData object directly
      dataCandidate = parsed;
    } else {
      return {
        projectData: null as any,
        error: 'الملف لا يحتوي على بنية بيانات دراسة جدوى صالحة لمنصة جدواك.',
      };
    }

    // Sanitize & populate defaults to guarantee runtime safety
    const sanitizedProject: ProjectData = {
      name: String(dataCandidate.name || 'مشروع مستورد'),
      industry: String(dataCandidate.industry || 'عام'),
      currency: (dataCandidate.currency as CurrencyCode) || 'SAR',
      description: String(dataCandidate.description || ''),
      ownerName: String(dataCandidate.ownerName || ''),
      initialInvestment: Number(dataCandidate.initialInvestment) || 0,
      capexItems: Array.isArray(dataCandidate.capexItems)
        ? dataCandidate.capexItems.map((item: any, idx: number) => ({
            id: String(item.id || `capex-${idx}-${Date.now()}`),
            name: String(item.name || `بند تأسيسي ${idx + 1}`),
            amount: Number(item.amount) || 0,
          }))
        : [],
      monthlyFixedCost: Number(dataCandidate.monthlyFixedCost) || 0,
      fixedCostItems: Array.isArray(dataCandidate.fixedCostItems)
        ? dataCandidate.fixedCostItems.map((item: any, idx: number) => ({
            id: String(item.id || `fc-${idx}-${Date.now()}`),
            name: String(item.name || `تكلفة ثابتة ${idx + 1}`),
            amount: Number(item.amount) || 0,
          }))
        : [],
      variableCostPerUnit: Number(dataCandidate.variableCostPerUnit) || 0,
      variableCostItems: Array.isArray(dataCandidate.variableCostItems)
        ? dataCandidate.variableCostItems.map((item: any, idx: number) => ({
            id: String(item.id || `vc-${idx}-${Date.now()}`),
            name: String(item.name || `تكلفة متغيرة ${idx + 1}`),
            amount: Number(item.amount) || 0,
          }))
        : [],
      sellingPricePerUnit: Number(dataCandidate.sellingPricePerUnit) || 0,
      expectedMonthlySalesUnits: Number(dataCandidate.expectedMonthlySalesUnits) || 0,
      monthlyGrowthRate: dataCandidate.monthlyGrowthRate !== undefined ? Number(dataCandidate.monthlyGrowthRate) : 5,
      taxRatePercent: dataCandidate.taxRatePercent !== undefined ? Number(dataCandidate.taxRatePercent) : 15,
    };

    // Sanitize scenarios if present
    let sanitizedScenarios: ProjectScenario[] | undefined = undefined;
    if (Array.isArray(scenariosCandidate)) {
      sanitizedScenarios = scenariosCandidate.map((sc: any, idx: number) => ({
        id: String(sc.id || `sc-${idx}-${Date.now()}`),
        name: String(sc.name || `سيناريو ${idx + 1}`),
        tag: (sc.tag as any) || 'مخصص',
        createdAt: String(sc.createdAt || new Date().toLocaleDateString('ar-EG')),
        description: sc.description ? String(sc.description) : undefined,
        data: {
          ...sanitizedProject,
          ...(sc.data || {}),
        },
      }));
    }

    return {
      projectData: sanitizedProject,
      scenarios: sanitizedScenarios,
      activeScenarioId: activeScenarioIdCandidate,
    };
  } catch (err: any) {
    return {
      projectData: null as any,
      error: `فشل قراءة الملف بتنسيق JSON: ${err.message || 'خطأ غير معروف'}`,
    };
  }
}
