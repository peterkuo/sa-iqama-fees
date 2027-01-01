'use strict';

// Saudi Arabia (SA) Iqama, Dependent Levy, Maktab Al-Amal & Exit/Re-entry Visa calculator.
// Powered by the compiled self-contained calculator-kit DAG engine & descriptor (exact BigInt halalas).
// Date calculations use Date.UTC() for DST immunity.

const _SA_KIT = typeof CalculatorKit !== 'undefined'
  ? CalculatorKit
  : (typeof require === 'function' ? require('./calc-kit.js') : null);
const _SA_DESCRIPTOR = typeof CalculatorDescriptor !== 'undefined'
  ? CalculatorDescriptor
  : (typeof require === 'function' ? require('./calc-descriptor.js') : null);

if (!_SA_KIT || !_SA_DESCRIPTOR) {
  throw new Error('calculator-kit runtime or descriptor missing');
}

const SA_ENGINE = _SA_KIT.createCalculatorEngine(_SA_DESCRIPTOR);
const _SA_PARAMS = _SA_DESCRIPTOR.params[_SA_DESCRIPTOR.ruleSets[0].paramsRef];

const LAW_META = Object.freeze({
  region: _SA_DESCRIPTOR.LAW_META.region,
  taxYear: _SA_DESCRIPTOR.LAW_META.taxYear,
  effectiveFrom: _SA_DESCRIPTOR.LAW_META.effectiveFrom,
  reviewDue: _SA_DESCRIPTOR.LAW_META.reviewDue,
  authority: _SA_DESCRIPTOR.LAW_META.authority,
  officialUrl: _SA_DESCRIPTOR.LAW_META.officialUrl
});

const HALALAS_PER_SAR = 100;
const DEPENDENT_MONTHLY_HALALAS = Number(_SA_PARAMS.dependentMonthlyHalalas);
const IQAMA_PRIVATE_ANNUAL_HALALAS = Number(_SA_PARAMS.iqamaAnnualByWorker.private.annual);
const IQAMA_DOMESTIC_ANNUAL_HALALAS = Number(_SA_PARAMS.iqamaAnnualByWorker.domestic.annual);
const MAKTAB_LICENSE_ANNUAL_HALALAS = Number(_SA_PARAMS.maktabLicenseAnnualHalalas);
const MAKTAB_LEVY_STANDARD_HALALAS = Number(_SA_PARAMS.maktabMonthlyByTier.standard800.monthly);
const MAKTAB_LEVY_REDUCED_HALALAS = Number(_SA_PARAMS.maktabMonthlyByTier.reduced700.monthly);
const VISA_SINGLE_BASE_HALALAS = Number(_SA_PARAMS.visaSingleBaseHalalas);
const VISA_SINGLE_EXTRA_HALALAS = Number(_SA_PARAMS.visaSingleExtraHalalas);
const VISA_MULTI_BASE_HALALAS = Number(_SA_PARAMS.visaMultiBaseHalalas);
const VISA_MULTI_EXTRA_HALALAS = Number(_SA_PARAMS.visaMultiExtraHalalas);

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
  const evalDate = input.startDate >= _SA_DESCRIPTOR.ruleSets[0].from
    ? input.startDate
    : _SA_DESCRIPTOR.LAW_META.effectiveFrom;

  const evaluated = SA_ENGINE.evaluate({
    dependents: String(input.dependents),
    renewalMonths: String(input.renewalMonths),
    visaType: input.visaType,
    visaMonths: String(input.visaMonths),
    visaTrips: String(input.visaTrips),
    visaIncludeEmployee: input.visaIncludeEmployee,
    visaDependentsCount: String(input.visaDependentsCount),
    workerType: input.workerType,
    maktabTier: input.maktabTier,
    employerDependentPct: String(input.employerDependentPct),
    employerWorkerVisa: input.employerWorkerVisa,
    startDate: input.startDate
  }, { evaluationDate: evalDate });

  if (!evaluated.actionsAllowed || !evaluated.snapshot) {
    throw new Error(`sa-iqama-fees calculation failed: ${evaluated.reason || 'invalid'}`);
  }

  const out = evaluated.snapshot.outputs;
  const num = k => _SA_KIT.toSafeIntegerOrThrow(out[k]);

  const dependentTotalHalalas = num('dependentTotalHalalas');
  const dependentEmployerHalalas = num('dependentEmployerHalalas');
  const dependentEmployeeHalalas = num('dependentEmployeeHalalas');
  const iqamaAnnualHalalas = num('iqamaAnnualHalalas');
  const iqamaTotalHalalas = num('iqamaTotalHalalas');
  const iqamaEmployerHalalas = num('iqamaEmployerHalalas');
  const iqamaEmployeeHalalas = num('iqamaEmployeeHalalas');
  const maktabLicenseHalalas = num('maktabLicenseHalalas');
  const maktabMonthlyHalalas = num('maktabMonthlyRateHalalas');
  const maktabLevyHalalas = num('maktabLevyHalalas');
  const maktabTotalHalalas = num('maktabTotalHalalas');
  const maktabEmployerHalalas = num('maktabEmployerHalalas');
  const maktabEmployeeHalalas = num('maktabEmployeeHalalas');
  const perVisaHalalas = num('perVisaHalalas');
  const empVisaCount = num('empVisaCount');
  const depVisaCount = num('depVisaCount');
  const totalVisaCount = num('totalVisaCount');
  const visaTotalHalalas = num('visaTotalHalalas');
  const visaEmployerHalalas = num('visaEmployerHalalas');
  const visaEmployeeHalalas = num('visaEmployeeHalalas');
  const employeeTotalHalalas = num('employeeTotalHalalas');
  const employerTotalHalalas = num('employerTotalHalalas');
  const grandTotalHalalas = num('grandTotalHalalas');
  const monthlyReserveHalalas = num('monthlyReserveHalalas');
  const quarterlyDependentHalalas = num('quarterlyDependentHalalas');
  const quarterlyDependentEmployeeHalalas = num('quarterlyDependentEmployeeHalalas');
  const employeeSharePct = num('employeeShareTenthsPct') / 10;
  const employerSharePct = num('employerShareTenthsPct') / 10;

  const schedule = buildInstallmentSchedule(input.startDate, input.renewalMonths, dependentEmployeeHalalas);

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
        totalVisaCount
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
    renewalEndDate: addMonthsUtcIso(input.startDate, input.renewalMonths)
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
  return _SA_KIT.formatCsvCell(value);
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
    SA_DESCRIPTOR: _SA_DESCRIPTOR,
    SA_ENGINE,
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
