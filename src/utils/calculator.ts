import { FinancialKPIs, MonthProjection, ProjectData, StrategicInsight } from '../types';

export function calculateFinancialKPIs(data: ProjectData): FinancialKPIs {
  const price = Math.max(0.01, data.sellingPricePerUnit || 0);
  const variableCost = Math.max(0, data.variableCostPerUnit || 0);
  const fixedCost = Math.max(0, data.monthlyFixedCost || 0);
  const initialCapex = Math.max(0, data.initialInvestment || 0);
  const salesUnits = Math.max(0, data.expectedMonthlySalesUnits || 0);

  // 1. Contribution Margin
  const unitContributionMargin = Math.max(0, price - variableCost);
  const contributionMarginRatio = price > 0 ? (unitContributionMargin / price) * 100 : 0;

  // 2. Break-Even Calculations
  let breakEvenUnits = 0;
  let breakEvenRevenue = 0;
  let breakEvenCapacityPercent = 0;

  if (unitContributionMargin > 0) {
    breakEvenUnits = Math.ceil(fixedCost / unitContributionMargin);
    breakEvenRevenue = breakEvenUnits * price;
    breakEvenCapacityPercent = salesUnits > 0 ? (breakEvenUnits / salesUnits) * 100 : 0;
  } else {
    breakEvenUnits = Infinity;
    breakEvenRevenue = Infinity;
    breakEvenCapacityPercent = Infinity;
  }

  // 3. Monthly Metrics
  const monthlyRevenue = salesUnits * price;
  const monthlyVarCost = salesUnits * variableCost;
  const monthlyTotalCost = fixedCost + monthlyVarCost;
  const monthlyGrossProfit = monthlyRevenue - monthlyVarCost;
  const monthlyNetProfit = monthlyRevenue - monthlyTotalCost;

  const netProfitMargin = monthlyRevenue > 0 ? (monthlyNetProfit / monthlyRevenue) * 100 : 0;

  // 4. 12-Month Projections with Growth Rate
  const growthRate = (data.monthlyGrowthRate || 0) / 100;
  let annualRevenue = 0;
  let annualTotalCost = 0;
  let annualNetProfit = 0;

  for (let m = 0; m < 12; m++) {
    const mUnits = salesUnits * Math.pow(1 + growthRate, m);
    const mRev = mUnits * price;
    const mCost = fixedCost + mUnits * variableCost;
    const mProfit = mRev - mCost;

    annualRevenue += mRev;
    annualTotalCost += mCost;
    annualNetProfit += mProfit;
  }

  // 5. Payback Period (Months)
  let paybackPeriodMonths = 0;
  if (monthlyNetProfit > 0) {
    // If growth applies, calculate exact month cumulative becomes positive
    let cumFlow = -initialCapex;
    let exactMonth = 0;
    for (let m = 1; m <= 60; m++) {
      const mUnits = salesUnits * Math.pow(1 + growthRate, m - 1);
      const mProfit = mUnits * price - (fixedCost + mUnits * variableCost);
      cumFlow += mProfit;
      if (cumFlow >= 0 && exactMonth === 0) {
        // Linear interpolation for precision
        const prevFlow = cumFlow - mProfit;
        const fraction = prevFlow < 0 ? Math.abs(prevFlow) / mProfit : 0;
        exactMonth = (m - 1) + fraction;
        break;
      }
    }
    paybackPeriodMonths = exactMonth > 0 ? Number(exactMonth.toFixed(1)) : Number((initialCapex / monthlyNetProfit).toFixed(1));
  } else {
    paybackPeriodMonths = 999; // Not recovering under current structure
  }

  // 6. Annual ROI %
  const annualROI = initialCapex > 0 ? (annualNetProfit / initialCapex) * 100 : (annualNetProfit > 0 ? 100 : 0);

  // 7. Feasibility Health Score (0 - 100)
  let score = 0;

  // Margin component (up to 30 pts)
  if (netProfitMargin >= 30) score += 30;
  else if (netProfitMargin >= 20) score += 25;
  else if (netProfitMargin >= 10) score += 18;
  else if (netProfitMargin > 0) score += 10;
  else score += 0;

  // Break-even capacity component (up to 30 pts)
  if (breakEvenCapacityPercent <= 40) score += 30;
  else if (breakEvenCapacityPercent <= 65) score += 24;
  else if (breakEvenCapacityPercent <= 85) score += 16;
  else if (breakEvenCapacityPercent <= 100) score += 8;
  else score += 0;

  // Payback period component (up to 25 pts)
  if (paybackPeriodMonths <= 6) score += 25;
  else if (paybackPeriodMonths <= 12) score += 20;
  else if (paybackPeriodMonths <= 24) score += 14;
  else if (paybackPeriodMonths <= 36) score += 8;
  else score += 0;

  // ROI component (up to 15 pts)
  if (annualROI >= 60) score += 15;
  else if (annualROI >= 30) score += 12;
  else if (annualROI >= 15) score += 8;
  else if (annualROI > 0) score += 4;
  else score += 0;

  let feasibilityStatus: FinancialKPIs['feasibilityStatus'] = 'ممتازة';
  let feasibilityColor = 'text-emerald-400';

  if (score >= 80) {
    feasibilityStatus = 'ممتازة';
    feasibilityColor = 'text-emerald-400';
  } else if (score >= 60) {
    feasibilityStatus = 'جيدة ومجدية';
    feasibilityColor = 'text-teal-400';
  } else if (score >= 40) {
    feasibilityStatus = 'متوسطة المخاطر';
    feasibilityColor = 'text-amber-400';
  } else {
    feasibilityStatus = 'عالية المخاطر / غير مجدية';
    feasibilityColor = 'text-rose-400';
  }

  return {
    breakEvenUnits,
    breakEvenRevenue,
    breakEvenCapacityPercent,
    monthlyRevenue,
    monthlyTotalCost,
    monthlyGrossProfit,
    monthlyNetProfit,
    annualRevenue,
    annualTotalCost,
    annualNetProfit,
    unitContributionMargin,
    contributionMarginRatio,
    netProfitMargin,
    paybackPeriodMonths,
    annualROI,
    feasibilityScore: score,
    feasibilityStatus,
    feasibilityColor,
  };
}

export function generate12MonthProjections(data: ProjectData): MonthProjection[] {
  const price = Math.max(0.01, data.sellingPricePerUnit || 0);
  const variableCost = Math.max(0, data.variableCostPerUnit || 0);
  const fixedCost = Math.max(0, data.monthlyFixedCost || 0);
  const initialCapex = Math.max(0, data.initialInvestment || 0);
  const baseUnits = Math.max(0, data.expectedMonthlySalesUnits || 0);
  const growthRate = (data.monthlyGrowthRate || 0) / 100;

  const monthNames = [
    'الشهر 1', 'الشهر 2', 'الشهر 3', 'الشهر 4', 'الشهر 5', 'الشهر 6',
    'الشهر 7', 'الشهر 8', 'الشهر 9', 'الشهر 10', 'الشهر 11', 'الشهر 12',
  ];

  const projections: MonthProjection[] = [];
  let cumulative = -initialCapex;

  for (let i = 0; i < 12; i++) {
    const salesUnits = Math.round(baseUnits * Math.pow(1 + growthRate, i));
    const revenue = salesUnits * price;
    const varCost = salesUnits * variableCost;
    const totalCost = fixedCost + varCost;
    const netProfit = revenue - totalCost;

    cumulative += netProfit;

    projections.push({
      month: i + 1,
      monthName: monthNames[i],
      salesUnits,
      revenue: Math.round(revenue),
      fixedCost: Math.round(fixedCost),
      variableCost: Math.round(varCost),
      totalCost: Math.round(totalCost),
      netProfit: Math.round(netProfit),
      cumulativeCashFlow: Math.round(cumulative),
      isBreakEvenReached: cumulative >= 0,
    });
  }

  return projections;
}

export function generateStrategicInsights(data: ProjectData, kpis: FinancialKPIs): StrategicInsight[] {
  const insights: StrategicInsight[] = [];

  // 1. Pricing & Unit Margin Analysis
  if (kpis.contributionMarginRatio >= 60) {
    insights.push({
      type: 'strength',
      category: 'التسعير',
      title: 'هامش مساهمة ممتاز للوحدة',
      description: `هامش المساهمة للقطعة يبلغ (${kpis.contributionMarginRatio.toFixed(1)}%) وهو مؤشر قوي يسمح بمرونة عالية في العروض التسويقية وتغطية التكاليف الثابتة بسرعة.`,
    });
  } else if (kpis.contributionMarginRatio < 35) {
    insights.push({
      type: 'warning',
      category: 'التسعير',
      title: 'هامش ربح الوحدة منخفض',
      description: `هامش المساهمة للوحدة (${kpis.contributionMarginRatio.toFixed(1)}%) منخفض نسبياً. يُوصى بالتفاوض مع الموردين لتخفيض تكلفة المواد الخام (${data.variableCostPerUnit}) أو مراجعة سعر البيع (${data.sellingPricePerUnit}) لزيادة الربحية.`,
    });
  }

  // 2. Break-Even Risk
  if (kpis.breakEvenCapacityPercent > 80) {
    insights.push({
      type: 'warning',
      category: 'التسويق والمبيعات',
      title: 'نقطة التعادل قريبة من سقف المبيعات',
      description: `المشروع يحتاج لتحقيق (${kpis.breakEvenCapacityPercent.toFixed(1)}%) من مبيعاتك المتوقعة فقط لتغطية التكاليف بدون أي أرباح. هذا يجعل المشروع حساساً لأي انخفاض مفاجئ في المبيعات.`,
    });
  } else if (kpis.breakEvenCapacityPercent <= 50) {
    insights.push({
      type: 'strength',
      category: 'التسويق والمبيعات',
      title: 'أمان تشغيلي عالٍ ومخاطر منخفضة',
      description: `المشروع يحقق نقطة التعادل عند بيع (${kpis.breakEvenUnits} وحدة) فقط وهو يمثل (${kpis.breakEvenCapacityPercent.toFixed(1)}%) من مبيعاتك المتوقعة، مما يمنحك هامش أمان متين.`,
    });
  }

  // 3. Fixed Costs & Rent Burden
  const fixedCostRatio = kpis.monthlyRevenue > 0 ? (data.monthlyFixedCost / kpis.monthlyRevenue) * 100 : 0;
  if (fixedCostRatio > 50) {
    insights.push({
      type: 'action',
      category: 'التكاليف',
      title: 'عبء التكاليف الثابتة مرتفع',
      description: `التكاليف الثابتة تستنزف (${fixedCostRatio.toFixed(1)}%) من إجمالي إيراداتك الشهرية. ابحث عن خيارات لتقليل الإيجار أو تحويل بعض التكاليف الثابتة إلى عمولات مرتبطة بحجم المبيعات.`,
    });
  }

  // 4. Payback Period & Capital Safety
  if (kpis.paybackPeriodMonths <= 12 && kpis.monthlyNetProfit > 0) {
    insights.push({
      type: 'opportunity',
      category: 'إدارة السيولة',
      title: 'استرداد سريع لرأس المال التأسيسي',
      description: `تستطيع استرجاع رأس مالك التأسيسي بالكامل خلال (${kpis.paybackPeriodMonths} شهراً)، وهو معدل جذاب جداً يتيح لك إعادة استثمار الأرباح للتوسع في فروع أو منتجات جديدة.`,
    });
  } else if (kpis.paybackPeriodMonths > 30 || kpis.monthlyNetProfit <= 0) {
    insights.push({
      type: 'warning',
      category: 'إدارة السيولة',
      title: 'فترة استرداد طويلة أو عجز مالي',
      description: kpis.monthlyNetProfit <= 0
        ? 'المشروع يواجه عجزاً شهرياً في ظل الأرقام الحالية. يجب خفض التكاليف الثابتة أو زيادة حجم المبيعات قبل البدء.'
        : `تستغرق دورة استرداد رأس المال (${kpis.paybackPeriodMonths} شهراً). يُنصح بتقليص مصاريف التأسيس والديكور غير الأساسية لتسريع التعافي المالي.`,
    });
  }

  // 5. Actionable Next Step
  insights.push({
    type: 'action',
    category: 'إدارة السيولة',
    title: 'تأمين وسادة سيولة تشغيلية (3-6 أشهر)',
    description: `يُوصى بالاحتفاظ بسيولة نقدية احتياطية لا تقل عن (${(data.monthlyFixedCost * 3).toLocaleString()} ${data.currency}) لمواجهة أي تقلبات في أول 90 يوماً من التشغيل.`,
  });

  return insights;
}

export function formatCurrency(amount: number, currency: string): string {
  if (isNaN(amount) || !isFinite(amount)) return '0 ' + currency;
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount) + ' ' + currency;
}

export function formatNumber(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0';
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: value % 1 === 0 ? 0 : 1,
  }).format(value);
}
