'use strict';

// Saudi Arabia (SA) Iqama, Dependent Levy, Maktab Al-Amal & Exit/Re-entry Visa calculator.
// All monetary math uses integer halalas (1 SAR = 100 halalas) for zero rounding drift.
// Date calculations use Date.UTC() for DST immunity.

const LAW_META = Object.freeze({
  region: 'SA',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Jawazat (General Directorate of Passports) & HRSD / Qiwa',
  officialUrl: 'https://www.hrsd.gov.sa/'
});

const HALALAS_PER_SAR = 100;
const DEPENDENT_MONTHLY_HALALAS = 40_000;       // SAR 400.00 / month / dependent
const IQAMA_PRIVATE_ANNUAL_HALALAS = 65_000;    // SAR 650.00 / year (employer-paid, Labor Law Art. 40)
const IQAMA_DOMESTIC_ANNUAL_HALALAS = 60_000;   // SAR 600.00 / year (household sponsor)
const MAKTAB_LICENSE_ANNUAL_HALALAS = 10_000;   // SAR 100.00 / year fixed work permit fee
const MAKTAB_LEVY_STANDARD_HALALAS = 80_000;    // SAR 800.00 / month (expats > Saudis or 0 Saudis)
const MAKTAB_LEVY_REDUCED_HALALAS = 70_000;     // SAR 700.00 / month (Saudis >= expats)
const VISA_SINGLE_BASE_HALALAS = 20_000;        // SAR 200.00 up to 2 months
const VISA_SINGLE_EXTRA_HALALAS = 10_000;       // SAR 100.00 per additional month
const VISA_MULTI_BASE_HALALAS = 50_000;         // SAR 500.00 up to 3 months
const VISA_MULTI_EXTRA_HALALAS = 20_000;        // SAR 200.00 per additional month

const VALID_PERIODS = Object.freeze([3, 6, 9, 12]);
const VALID_VISA_TYPES = Object.freeze(['none', 'single', 'multiple']);
const VALID_WORKER_TYPES = Object.freeze(['private', 'domestic']);
const VALID_MAKTAB_TIERS = Object.freeze(['standard800', 'reduced700', 'exempt']);
const VALID_DEP_COVER_PCT = Object.freeze([0, 50, 100]);

const SCENARIOS = Object.freeze({
  single: Object.freeze({
    dependents: 0,
    renewalMonths: 12,
    visaType: 'single',
    visaMonths: 2,
    visaTrips: 1,
    visaIncludeEmployee: true,
    visaDependentsCount: 0,
    workerType: 'private',
    maktabTier: 'standard800',
    employerDependentPct: 0,
    employerWorkerVisa: true
  }),
  family2: Object.freeze({
    dependents: 2,
    renewalMonths: 12,
    visaType: 'single',
    visaMonths: 2,
    visaTrips: 1,
    visaIncludeEmployee: true,
    visaDependentsCount: 2,
    workerType: 'private',
    maktabTier: 'standard800',
    employerDependentPct: 0,
    employerWorkerVisa: true
  }),
  family4multi: Object.freeze({
    dependents: 4,
    renewalMonths: 12,
    visaType: 'multiple',
    visaMonths: 6,
    visaTrips: 1,
    visaIncludeEmployee: true,
    visaDependentsCount: 4,
    workerType: 'private',
    maktabTier: 'standard800',
    employerDependentPct: 0,
    employerWorkerVisa: true
  })
});

function clampInt(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function defaultStartDateIso(now = new Date()) {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function normalizeStartDate(iso, fallback = defaultStartDateIso()) {
  if (typeof iso !== 'string') return fallback;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return fallback;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const day = Number(m[3]);
  if (y < 2020 || y > 2050 || mo < 1 || mo > 12 || day < 1 || day > 31) return fallback;
  const dt = new Date(Date.UTC(y, mo - 1, day));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== day) return fallback;
  return iso.trim();
}

function normalizeInput(raw = {}) {
  const dependents = clampInt(raw.dependents, 0, 20, 2);
  const periodNum = Number(raw.renewalMonths);
  const renewalMonths = VALID_PERIODS.includes(periodNum) ? periodNum : 12;
  const visaType = VALID_VISA_TYPES.includes(raw.visaType) ? raw.visaType : 'single';
  const minVisaMonths = visaType === 'multiple' ? 3 : 2;
  const visaMonths = clampInt(raw.visaMonths, minVisaMonths, 12, minVisaMonths);
  const visaTrips = clampInt(raw.visaTrips, 1, 12, 1);
  const visaIncludeEmployee = raw.visaIncludeEmployee !== undefined ? Boolean(raw.visaIncludeEmployee) : true;
  const visaDependentsCount = clampInt(
    raw.visaDependentsCount !== undefined ? raw.visaDependentsCount : dependents,
    0,
    dependents,
    dependents
  );
  const workerType = VALID_WORKER_TYPES.includes(raw.workerType) ? raw.workerType : 'private';
  const maktabTier = VALID_MAKTAB_TIERS.includes(raw.maktabTier) ? raw.maktabTier : 'standard800';
  const depCoverNum = Number(raw.employerDependentPct);
  const employerDependentPct = VALID_DEP_COVER_PCT.includes(depCoverNum) ? depCoverNum : 0;
  const employerWorkerVisa = raw.employerWorkerVisa !== undefined ? Boolean(raw.employerWorkerVisa) : true;
  const startDate = normalizeStartDate(raw.startDate);

  return {
    dependents,
    renewalMonths,
    visaType,
    visaMonths,
    visaTrips,
    visaIncludeEmployee,
    visaDependentsCount,
    workerType,
    maktabTier,
    employerDependentPct,
    employerWorkerVisa,
    startDate
  };
}

function parseIsoUtcMs(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function addMonthsUtcIso(startIso, monthsToAdd) {
  const normalized = normalizeStartDate(startIso);
  const [y, m, d] = normalized.split('-').map(Number);
  const targetZeroMonth = (m - 1) + monthsToAdd;
  const targetYear = y + Math.floor(targetZeroMonth / 12);
  const targetMonth = ((targetZeroMonth % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  const out = new Date(Date.UTC(targetYear, targetMonth, clampedDay));
  return out.toISOString().slice(0, 10);
}

function isLawReviewDue(now = new Date()) {
  const dueMs = parseIsoUtcMs(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayUtc >= dueMs;
}

function buildInstallmentSchedule(startIso, renewalMonths, totalDependentEmployeeHalalas) {
  const quarters = Math.max(1, Math.round(renewalMonths / 3));
  const schedule = [];
  if (totalDependentEmployeeHalalas <= 0) return schedule;
  const baseQtr = Math.floor(totalDependentEmployeeHalalas / quarters);
  let remainder = totalDependentEmployeeHalalas - baseQtr * quarters;
  for (let i = 0; i < quarters; i++) {
    const amountHalalas = baseQtr + (remainder > 0 ? 1 : 0);
    if (remainder > 0) remainder--;
    schedule.push({
      index: i + 1,
      dueDate: addMonthsUtcIso(startIso, i * 3),
      monthsCovered: 3,
      amountHalalas
    });
  }
  return schedule;
}

function calculateFees(rawInput = {}) {
  const input = normalizeInput(rawInput);
  const {
    dependents,
    renewalMonths,
    visaType,
    visaMonths,
    visaTrips,
    visaIncludeEmployee,
    visaDependentsCount,
    workerType,
    maktabTier,
    employerDependentPct,
    employerWorkerVisa,
    startDate
  } = input;

  // 1. Dependent Levy: SAR 400 / month / dependent
  const dependentTotalHalalas = dependents * renewalMonths * DEPENDENT_MONTHLY_HALALAS;
  const dependentEmployerHalalas = Math.round((dependentTotalHalalas * employerDependentPct) / 100);
  const dependentEmployeeHalalas = dependentTotalHalalas - dependentEmployerHalalas;

  // 2. Iqama Renewal / Issuance: SAR 650/yr (private) or SAR 600/yr (domestic), exact quarters
  const iqamaAnnualHalalas = workerType === 'domestic'
    ? IQAMA_DOMESTIC_ANNUAL_HALALAS
    : IQAMA_PRIVATE_ANNUAL_HALALAS;
  const iqamaTotalHalalas = Math.round((iqamaAnnualHalalas * renewalMonths) / 12);
  const iqamaEmployerHalalas = workerType === 'domestic' ? 0 : iqamaTotalHalalas;
  const iqamaEmployeeHalalas = iqamaTotalHalalas - iqamaEmployerHalalas;

  // 3. Maktab Al-Amal Work Permit Fee (Private sector only; employer-paid per Art. 40)
  const maktabLicenseHalalas = workerType === 'domestic'
    ? 0
    : Math.round((MAKTAB_LICENSE_ANNUAL_HALALAS * renewalMonths) / 12);
  const maktabMonthlyHalalas = (workerType === 'domestic' || maktabTier === 'exempt')
    ? 0
    : (maktabTier === 'reduced700' ? MAKTAB_LEVY_REDUCED_HALALAS : MAKTAB_LEVY_STANDARD_HALALAS);
  const maktabLevyHalalas = maktabMonthlyHalalas * renewalMonths;
  const maktabTotalHalalas = maktabLicenseHalalas + maktabLevyHalalas;
  const maktabEmployerHalalas = maktabTotalHalalas;
  const maktabEmployeeHalalas = 0;

  // 4. Exit / Re-entry Visa Fees
  let perVisaHalalas = 0;
  if (visaType === 'single') {
    perVisaHalalas = VISA_SINGLE_BASE_HALALAS + (visaMonths - 2) * VISA_SINGLE_EXTRA_HALALAS;
  } else if (visaType === 'multiple') {
    perVisaHalalas = VISA_MULTI_BASE_HALALAS + (visaMonths - 3) * VISA_MULTI_EXTRA_HALALAS;
  }
  const empVisaCount = visaType === 'none' || !visaIncludeEmployee ? 0 : visaTrips;
  const depVisaCount = visaType === 'none' ? 0 : visaDependentsCount * visaTrips;
  const empVisaCostHalalas = empVisaCount * perVisaHalalas;
  const depVisaCostHalalas = depVisaCount * perVisaHalalas;
  const visaTotalHalalas = empVisaCostHalalas + depVisaCostHalalas;
  const visaEmployerHalalas = (workerType !== 'domestic' && employerWorkerVisa) ? empVisaCostHalalas : 0;
  const visaEmployeeHalalas = visaTotalHalalas - visaEmployerHalalas;

  // Exact integer totals (zero drift conservation)
  const employeeTotalHalalas =
    dependentEmployeeHalalas + iqamaEmployeeHalalas + maktabEmployeeHalalas + visaEmployeeHalalas;
  const employerTotalHalalas =
    dependentEmployerHalalas + iqamaEmployerHalalas + maktabEmployerHalalas + visaEmployerHalalas;
  const grandTotalHalalas =
    dependentTotalHalalas + iqamaTotalHalalas + maktabTotalHalalas + visaTotalHalalas;

  const monthlyReserveHalalas = Math.round(employeeTotalHalalas / renewalMonths);
  const quarterlyDependentHalalas = dependents * 3 * DEPENDENT_MONTHLY_HALALAS;
  const quarterlyDependentEmployeeHalalas = Math.round(
    (quarterlyDependentHalalas * (100 - employerDependentPct)) / 100
  );
  const employeeSharePct = grandTotalHalalas > 0
    ? Math.round((employeeTotalHalalas * 1000) / grandTotalHalalas) / 10
    : 0;
  const employerSharePct = grandTotalHalalas > 0
    ? +(100 - employeeSharePct).toFixed(1)
    : 0;

  const schedule = buildInstallmentSchedule(startDate, renewalMonths, dependentEmployeeHalalas);

  return {
    input,
    items: {
      dependent: {
        totalHalalas: dependentTotalHalalas,
        employeeHalalas: dependentEmployeeHalalas,
        employerHalalas: dependentEmployerHalalas,
        monthlyPerDependentHalalas: DEPENDENT_MONTHLY_HALALAS
      },
      iqama: {
        totalHalalas: iqamaTotalHalalas,
        employeeHalalas: iqamaEmployeeHalalas,
        employerHalalas: iqamaEmployerHalalas,
        annualHalalas: iqamaAnnualHalalas
      },
      maktab: {
        totalHalalas: maktabTotalHalalas,
        employeeHalalas: maktabEmployeeHalalas,
        employerHalalas: maktabEmployerHalalas,
        licenseHalalas: maktabLicenseHalalas,
        levyHalalas: maktabLevyHalalas,
        monthlyRateHalalas: maktabMonthlyHalalas
      },
      visa: {
        totalHalalas: visaTotalHalalas,
        employeeHalalas: visaEmployeeHalalas,
        employerHalalas: visaEmployerHalalas,
        perVisaHalalas,
        empVisaCount,
        depVisaCount,
        totalVisaCount: empVisaCount + depVisaCount
      }
    },
    totals: {
      employeeTotalHalalas,
      employerTotalHalalas,
      grandTotalHalalas,
      monthlyReserveHalalas,
      quarterlyDependentHalalas,
      quarterlyDependentEmployeeHalalas,
      employeeSharePct,
      employerSharePct
    },
    schedule,
    renewalEndDate: addMonthsUtcIso(startDate, renewalMonths)
  };
}

function formatSar(halalas, lang = 'en') {
  const safe = Number.isFinite(halalas) ? Math.round(halalas) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / HALALAS_PER_SAR);
  const frac = abs % HALALAS_PER_SAR;
  const wholeStr = whole.toLocaleString('en-US');
  const numStr = frac === 0
    ? wholeStr
    : `${wholeStr}.${String(frac).padStart(2, '0')}`;
  const unit = lang === 'ar' ? 'ر.س' : 'SAR';
  return lang === 'ar' ? `${sign}${numStr} ${unit}` : `${sign}${unit} ${numStr}`;
}

function formatSarDecimal(halalas) {
  const safe = Number.isFinite(halalas) ? Math.round(halalas) : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const whole = Math.floor(abs / HALALAS_PER_SAR);
  const frac = abs % HALALAS_PER_SAR;
  return `${sign}${whole}.${String(frac).padStart(2, '0')}`;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const guarded = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(guarded)) {
    return `"${guarded.replaceAll('"', '""')}"`;
  }
  return guarded;
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    SCENARIOS,
    HALALAS_PER_SAR,
    DEPENDENT_MONTHLY_HALALAS,
    IQAMA_PRIVATE_ANNUAL_HALALAS,
    IQAMA_DOMESTIC_ANNUAL_HALALAS,
    MAKTAB_LICENSE_ANNUAL_HALALAS,
    MAKTAB_LEVY_STANDARD_HALALAS,
    MAKTAB_LEVY_REDUCED_HALALAS,
    VISA_SINGLE_BASE_HALALAS,
    VISA_SINGLE_EXTRA_HALALAS,
    VISA_MULTI_BASE_HALALAS,
    VISA_MULTI_EXTRA_HALALAS,
    clampInt,
    normalizeStartDate,
    normalizeInput,
    parseIsoUtcMs,
    addMonthsUtcIso,
    isLawReviewDue,
    buildInstallmentSchedule,
    calculateFees,
    formatSar,
    formatSarDecimal,
    escapeCsvCell
  };
}
