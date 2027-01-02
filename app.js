'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'sa-iqama-fees.language';
const stateStorageKey = 'sa-iqama-fees.state';
const stateV2StorageKey = 'sa-iqama-fees.state.v2';
const stateLockKey = 'sa-iqama-fees.state.v2.lock';
const stateMirrorKey = 'sa-iqama-fees.state.v2.mirror';

const languageSelect = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');
let toastTimer = 0;

function hideToast() {
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, opts = {}) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (opts.onUndo && toastUndo) {
    toastUndo.hidden = false;
    toastUndo.onclick = () => {
      clearTimeout(toastTimer);
      hideToast();
      opts.onUndo();
    };
  } else if (toastUndo) {
    toastUndo.hidden = true;
    toastUndo.onclick = null;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, opts.durationMs || (opts.onUndo ? 4200 : 1800));
}

function showFatalBanner() {
  const banner = el('fatalBanner');
  if (banner) banner.hidden = false;
}

window.addEventListener('error', showFatalBanner);
window.addEventListener('unhandledrejection', showFatalBanner);

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function T() {
  return messages[currentLang()] || messages.en;
}

function isValidStateV2(candidate) {
  return Boolean(
    candidate &&
    typeof candidate === 'object' &&
    !Array.isArray(candidate) &&
    candidate.schemaVersion === 2 &&
    Number.isInteger(candidate.dependents) &&
    candidate.dependents >= 0 &&
    candidate.dependents <= 20 &&
    [3, 6, 9, 12].includes(candidate.renewalMonths)
  );
}

const stateStore = CalculatorKit.createRevisionSafeStorage({
  appId: 'sa-iqama-fees',
  legacyKey: stateStorageKey,
  v2Key: stateV2StorageKey,
  lockKey: stateLockKey,
  mirrorReceiptKey: stateMirrorKey,
  targetSchemaVersion: 2,
  defaultState: { schemaVersion: 2, ...normalizeInput(SCENARIOS.family2) },
  validateV2: isValidStateV2,
  transformV1ToV2: raw => ({ schemaVersion: 2, ...normalizeInput(raw) }),
  projectV2ToV1: v2 => ({ lossless: true, v1State: normalizeInput(v2) })
});

function loadState() {
  const loaded = stateStore.load();
  return normalizeInput(loaded.state || SCENARIOS.family2);
}

let state = loadState();
let activeTab = 'calc';
let depHintMode = null;

function saveState() {
  stateStore.save({ schemaVersion: 2, ...state });
}

function renderAdjustHint() {
  const hint = el('adjustHint');
  if (!hint) return;
  if (!depHintMode) {
    hint.hidden = true;
    hint.textContent = '';
    return;
  }
  const t = T();
  hint.hidden = false;
  hint.textContent = depHintMode === 'adopted'
    ? fmtTpl(t.adjustHintAdopted, { val: state.dependents })
    : t.adjustHintRange;
}

function fmtTpl(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function populateLanguages() {
  languageSelect.innerHTML = '';
  languageSelect.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) {
    languageSelect.add(new Option(text.name, code));
  }
}

function translateStatic() {
  const code = currentLang();
  const t = T();
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.appTitle;
  languageSelect.options[0].textContent = t.auto;
  languageSelect.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const htmlKeys = new Set(['guideSec1', 'guideSec2', 'guideSec3']);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (htmlKeys.has(key)) node.innerHTML = t[key];
    else if (t[key] !== undefined) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : 'v001';
    const params = new URLSearchParams({ app: 'sa-iqama-fees', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
}

function detectMatchingScenario(s) {
  for (const [key, preset] of Object.entries(SCENARIOS)) {
    const match = Object.keys(preset).every(k => s[k] === preset[k]);
    if (match) return key;
  }
  return null;
}

function renderControls() {
  const t = T();
  const active = document.activeElement;
  if (active !== el('dependentsInput')) el('dependentsInput').value = String(state.dependents);
  el('depMinusBtn').disabled = state.dependents <= 0;
  el('depPlusBtn').disabled = state.dependents >= 20;
  renderAdjustHint();
  if (active !== el('visaMonthsInput')) el('visaMonthsInput').value = String(state.visaMonths);
  el('visaMonthsInput').min = state.visaType === 'multiple' ? '3' : '2';
  if (active !== el('visaDepInput')) el('visaDepInput').value = String(state.visaDependentsCount);
  el('visaDepInput').max = String(state.dependents);
  if (active !== el('visaTripsInput')) el('visaTripsInput').value = String(state.visaTrips);
  el('visaEmpToggle').checked = state.visaIncludeEmployee;
  el('empVisaCovered').checked = state.employerWorkerVisa;
  el('startDateInput').value = state.startDate;

  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.classList.toggle('is-selected', Number(btn.dataset.period) === state.renewalMonths);
  }
  for (const btn of document.querySelectorAll('[data-visa]')) {
    btn.classList.toggle('is-selected', btn.dataset.visa === state.visaType);
  }
  for (const btn of document.querySelectorAll('[data-worker]')) {
    btn.classList.toggle('is-selected', btn.dataset.worker === state.workerType);
  }
  for (const btn of document.querySelectorAll('[data-maktab]')) {
    btn.classList.toggle('is-selected', btn.dataset.maktab === state.maktabTier);
  }
  for (const btn of document.querySelectorAll('[data-cover]')) {
    btn.classList.toggle('is-selected', Number(btn.dataset.cover) === state.employerDependentPct);
  }

  const matchedScenario = detectMatchingScenario(state);
  for (const btn of document.querySelectorAll('[data-scenario]')) {
    btn.classList.toggle('is-selected', btn.dataset.scenario === matchedScenario);
  }

  const visaHidden = state.visaType === 'none';
  el('visaDetailsWrap').hidden = visaHidden;
  el('visaRuleHint').textContent = state.visaType === 'multiple'
    ? t.visaMonthsHintMulti
    : state.visaType === 'single'
      ? t.visaMonthsHintSingle
      : t.visaMonthsHintNone;

  const isDomestic = state.workerType === 'domestic';
  el('maktabOptionsWrap').hidden = isDomestic;
  el('maktabDomesticNote').hidden = !isDomestic;
}

function payerBadgeInfo(empCost, employerCost, totalCost) {
  const t = T();
  if (totalCost === 0) return { cls: 'payer-exempt', text: t.payerExempt };
  if (empCost > 0 && employerCost > 0) return { cls: 'payer-shared', text: t.payerShared };
  if (employerCost > 0) return { cls: 'payer-employer', text: t.payerEmployer };
  return { cls: 'payer-you', text: t.payerYou };
}

function renderResults() {
  const code = currentLang();
  const t = T();
  const res = calculateFees(state);
  const { items, totals } = res;

  // Cross-year reviewDue yellow banner (R130)
  el('lawReviewBanner').hidden = !isLawReviewDue();

  // Mobile strip
  el('stripOutVal').textContent = formatSar(totals.employeeTotalHalalas, code);
  el('stripMonthlyVal').textContent = formatSar(totals.monthlyReserveHalalas, code);
  el('stripEmpVal').textContent = formatSar(totals.employerTotalHalalas, code);

  // Hero card
  el('outOfPocketVal').textContent = formatSar(totals.employeeTotalHalalas, code);
  el('monthlyReserveVal').textContent = formatSar(totals.monthlyReserveHalalas, code);
  el('quarterlyDepVal').textContent = formatSar(totals.quarterlyDependentEmployeeHalalas, code);
  el('employerTotalVal').textContent = formatSar(totals.employerTotalHalalas, code);
  el('grandTotalVal').textContent = formatSar(totals.grandTotalHalalas, code);

  el('barYou').style.width = totals.employeeSharePct + '%';
  el('barEmp').style.width = totals.employerSharePct + '%';
  el('pctYou').textContent = totals.employeeSharePct.toFixed(1) + '%';
  el('pctEmp').textContent = totals.employerSharePct.toFixed(1) + '%';

  const rows = [
    {
      title: t.itemDependentTitle,
      meta: fmtTpl(t.itemDependentMeta, { dep: state.dependents, mo: state.renewalMonths }),
      you: items.dependent.employeeHalalas,
      employer: items.dependent.employerHalalas,
      total: items.dependent.totalHalalas
    },
    {
      title: t.itemIqamaTitle,
      meta: fmtTpl(
        state.workerType === 'domestic' ? t.itemIqamaMetaDomestic : t.itemIqamaMetaPrivate,
        { mo: state.renewalMonths }
      ),
      you: items.iqama.employeeHalalas,
      employer: items.iqama.employerHalalas,
      total: items.iqama.totalHalalas
    },
    {
      title: t.itemMaktabTitle,
      meta: state.workerType === 'domestic'
        ? t.itemMaktabMetaDomestic
        : fmtTpl(t.itemMaktabMeta, {
            rate: Math.round(items.maktab.monthlyRateHalalas / HALALAS_PER_SAR),
            mo: state.renewalMonths
          }),
      you: items.maktab.employeeHalalas,
      employer: items.maktab.employerHalalas,
      total: items.maktab.totalHalalas
    },
    {
      title: t.itemVisaTitle,
      meta: state.visaType === 'none' || items.visa.totalVisaCount === 0
        ? t.itemVisaMetaNone
        : fmtTpl(t.itemVisaMetaActive, {
            count: items.visa.totalVisaCount,
            per: formatSar(items.visa.perVisaHalalas, code),
            mo: state.visaMonths
          }),
      you: items.visa.employeeHalalas,
      employer: items.visa.employerHalalas,
      total: items.visa.totalHalalas
    }
  ];

  el('breakdownList').innerHTML = rows.map(r => {
    const badge = payerBadgeInfo(r.you, r.employer, r.total);
    return `<li class="bk-row">
      <div class="bk-main">
        <div class="bk-title-line">
          <span class="bk-title">${escapeHtml(r.title)}</span>
          <span class="payer-pill ${badge.cls}">${escapeHtml(badge.text)}</span>
        </div>
        <span class="bk-meta">${escapeHtml(r.meta)}</span>
      </div>
      <strong class="bk-amount tabular" dir="ltr">${escapeHtml(formatSar(r.total, code))}</strong>
    </li>`;
  }).join('');

  // Populate A4 Print Statement
  el('printMetaLine').textContent = `${t.printPeriod}: ${state.renewalMonths} ${t.moUnit} (${state.startDate} → ${res.renewalEndDate}) · ${t.printCycle}: ${LAW_META.taxYear}`;
  el('printTableBody').innerHTML = rows.map(r => {
    const badge = payerBadgeInfo(r.you, r.employer, r.total);
    return `<tr>
      <td><strong>${escapeHtml(r.title)}</strong></td>
      <td>${escapeHtml(r.meta)}</td>
      <td>${escapeHtml(badge.text)}</td>
      <td class="print-num" dir="ltr">${escapeHtml(formatSar(r.you, code))}</td>
      <td class="print-num" dir="ltr">${escapeHtml(formatSar(r.employer, code))}</td>
      <td class="print-num" dir="ltr">${escapeHtml(formatSar(r.total, code))}</td>
    </tr>`;
  }).join('');

  el('printTableFoot').innerHTML = `<tr>
    <td colspan="3">${escapeHtml(t.grandTotalLabel)}</td>
    <td class="print-num" dir="ltr">${escapeHtml(formatSar(totals.employeeTotalHalalas, code))}</td>
    <td class="print-num" dir="ltr">${escapeHtml(formatSar(totals.employerTotalHalalas, code))}</td>
    <td class="print-num" dir="ltr">${escapeHtml(formatSar(totals.grandTotalHalalas, code))}</td>
  </tr>`;

  el('printScheduleSection').hidden = res.schedule.length === 0;
  el('printScheduleBody').innerHTML = res.schedule.map(q => `<tr>
    <td>#${q.index} (${q.monthsCovered} ${escapeHtml(t.moUnit)})</td>
    <td dir="ltr">${escapeHtml(q.dueDate)}</td>
    <td class="print-num" dir="ltr">${escapeHtml(formatSar(q.amountHalalas, code))}</td>
  </tr>`).join('');
}

function renderAll() {
  renderControls();
  renderResults();
}

function setTab(tab) {
  activeTab = tab === 'breakdown' ? 'breakdown' : 'calc';
  const isCalc = activeTab === 'calc';
  el('tabCalc').classList.toggle('is-active', isCalc);
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabBreakdown').classList.toggle('is-active', !isCalc);
  el('tabBreakdown').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelBreakdown').classList.toggle('is-active', !isCalc);
}

function updateState(patch) {
  state = normalizeInput({ ...state, ...patch });
  saveState();
  renderAll();
}

function buildPlainSummary() {
  const code = currentLang();
  const t = T();
  const res = calculateFees(state);
  const { items, totals } = res;
  return [
    `${t.appTitle} (${LAW_META.region} · ${LAW_META.taxYear})`,
    `${t.dependentsLabel}: ${state.dependents} · ${t.periodLabel}: ${state.renewalMonths} ${t.moUnit}`,
    `${t.heroLabel}: ${formatSar(totals.employeeTotalHalalas, code)} (${t.monthlyReserveLabel}: ${formatSar(totals.monthlyReserveHalalas, code)})`,
    `${t.employerPayLabel}: ${formatSar(totals.employerTotalHalalas, code)}`,
    `${t.grandTotalLabel}: ${formatSar(totals.grandTotalHalalas, code)}`,
    `— ${t.itemDependentTitle}: ${formatSar(items.dependent.totalHalalas, code)}`,
    `— ${t.itemIqamaTitle}: ${formatSar(items.iqama.totalHalalas, code)}`,
    `— ${t.itemMaktabTitle}: ${formatSar(items.maktab.totalHalalas, code)}`,
    `— ${t.itemVisaTitle}: ${formatSar(items.visa.totalHalalas, code)}`
  ].join('\n');
}

async function copyText(text, successMsg) {
  const t = T();
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? successMsg : t.copyFailed);
  } catch {
    showToast(t.copyFailed);
  }
}

function exportCsv() {
  const t = T();
  const res = calculateFees(state);
  const { items, totals } = res;
  const rows = [
    [t.printColItem, t.printColBasis, t.printColYou, t.printColEmployer, t.printColTotal],
    [
      t.itemDependentTitle,
      `${state.dependents} dep x ${state.renewalMonths} mo`,
      formatSarDecimal(items.dependent.employeeHalalas),
      formatSarDecimal(items.dependent.employerHalalas),
      formatSarDecimal(items.dependent.totalHalalas)
    ],
    [
      t.itemIqamaTitle,
      `${state.workerType} (${state.renewalMonths}/12)`,
      formatSarDecimal(items.iqama.employeeHalalas),
      formatSarDecimal(items.iqama.employerHalalas),
      formatSarDecimal(items.iqama.totalHalalas)
    ],
    [
      t.itemMaktabTitle,
      state.workerType === 'domestic' ? 'exempt' : `${state.maktabTier} (${state.renewalMonths} mo)`,
      formatSarDecimal(items.maktab.employeeHalalas),
      formatSarDecimal(items.maktab.employerHalalas),
      formatSarDecimal(items.maktab.totalHalalas)
    ],
    [
      t.itemVisaTitle,
      `${state.visaType} (${items.visa.totalVisaCount} visas)`,
      formatSarDecimal(items.visa.employeeHalalas),
      formatSarDecimal(items.visa.employerHalalas),
      formatSarDecimal(items.visa.totalHalalas)
    ],
    [
      t.grandTotalLabel,
      `${state.startDate} -> ${res.renewalEndDate}`,
      formatSarDecimal(totals.employeeTotalHalalas),
      formatSarDecimal(totals.employerTotalHalalas),
      formatSarDecimal(totals.grandTotalHalalas)
    ]
  ];
  const csv = '\uFEFF' + rows.map(r => r.map(escapeCsvCell).join(',')).join('\r\n') + '\r\n';
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', `sa-iqama-fees-${state.startDate}.csv`);
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  showToast(t.csvToast);
}

function wireEvents() {
  el('version').textContent = typeof RELEASE === 'string' ? RELEASE : 'v001';

  el('fatalRecoverBtn').onclick = () => {
    try {
      localStorage.removeItem(stateStorageKey);
      localStorage.removeItem(stateV2StorageKey);
      localStorage.removeItem(stateLockKey);
      localStorage.removeItem(stateMirrorKey);
    } catch {}
    depHintMode = null;
    stateStore.load();
    state = normalizeInput(SCENARIOS.family2);
    el('fatalBanner').hidden = true;
    renderAll();
    showToast(T().resetDone);
  };

  el('help').onclick = () => dialog.showModal();
  el('close').onclick = () => dialog.close();

  languageSelect.onchange = () => {
    choice = matchLanguage(languageSelect.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translateStatic();
    renderAll();
  };
  window.addEventListener('languagechange', () => {
    if (!choice) {
      translateStatic();
      renderAll();
    }
  });

  el('share').onclick = async () => {
    const t = T();
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = t.appTitle;
    const text = t.shareText;
    const summary = url ? `${text}\n${url}` : text;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text, url } : { title, text });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyText(summary, t.shareCopied);
  };

  el('tabCalc').onclick = () => setTab('calc');
  el('tabBreakdown').onclick = () => setTab('breakdown');

  for (const btn of document.querySelectorAll('[data-scenario]')) {
    btn.onclick = () => {
      const key = btn.dataset.scenario;
      const preset = SCENARIOS[key];
      if (preset) {
        depHintMode = null;
        if (document.activeElement === el('dependentsInput')) el('dependentsInput').blur();
        updateState({ ...preset });
      }
    };
  }

  el('resetBtn').onclick = () => {
    const snapshot = { ...state };
    depHintMode = null;
    if (document.activeElement === el('dependentsInput')) el('dependentsInput').blur();
    updateState({ ...SCENARIOS.family2 });
    showToast(T().resetDone, {
      durationMs: 4200,
      onUndo: () => {
        state = normalizeInput(snapshot);
        saveState();
        renderAll();
        showToast(T().restored);
      }
    });
  };

  const adjustDep = delta => {
    depHintMode = null;
    const nextDep = clampInt(state.dependents + delta, 0, 20, state.dependents);
    const prevWasAll = state.visaDependentsCount === state.dependents;
    const nextVisaDep = prevWasAll ? nextDep : Math.min(state.visaDependentsCount, nextDep);
    updateState({ dependents: nextDep, visaDependentsCount: nextVisaDep });
  };
  el('depMinusBtn').onclick = () => adjustDep(-1);
  el('depPlusBtn').onclick = () => adjustDep(1);
  el('dependentsInput').oninput = e => {
    const raw = e.target.value.trim();
    if (!raw) {
      depHintMode = null;
      renderAdjustHint();
      return;
    }
    const num = Number(raw.replaceAll(',', ''));
    const outOfBounds = Number.isFinite(num) && (num < 0 || num > 20);
    depHintMode = outOfBounds ? 'range' : null;
    const val = clampInt(raw, 0, 20, state.dependents);
    const prevWasAll = state.visaDependentsCount === state.dependents;
    updateState({ dependents: val, visaDependentsCount: prevWasAll ? val : Math.min(state.visaDependentsCount, val) });
  };
  el('dependentsInput').onchange = () => {
    if (depHintMode === 'range') depHintMode = 'adopted';
    renderControls();
  };
  el('dependentsInput').addEventListener('blur', () => {
    if (depHintMode === 'range') depHintMode = 'adopted';
    el('dependentsInput').value = String(state.dependents);
    renderAdjustHint();
  });

  for (const btn of document.querySelectorAll('[data-period]')) {
    btn.onclick = () => updateState({ renewalMonths: Number(btn.dataset.period) });
  }

  for (const btn of document.querySelectorAll('[data-visa]')) {
    btn.onclick = () => {
      const vt = btn.dataset.visa;
      const minMo = vt === 'multiple' ? 3 : 2;
      updateState({ visaType: vt, visaMonths: Math.max(minMo, state.visaMonths) });
    };
  }

  el('visaMoMinusBtn').onclick = () => updateState({ visaMonths: state.visaMonths - 1 });
  el('visaMoPlusBtn').onclick = () => updateState({ visaMonths: state.visaMonths + 1 });
  el('visaMonthsInput').oninput = e => {
    if (!e.target.value.trim()) return;
    updateState({ visaMonths: e.target.value });
  };
  el('visaMonthsInput').onchange = () => renderControls();

  el('visaEmpToggle').onchange = e => updateState({ visaIncludeEmployee: e.target.checked });

  el('visaDepMinusBtn').onclick = () => updateState({ visaDependentsCount: state.visaDependentsCount - 1 });
  el('visaDepPlusBtn').onclick = () => updateState({ visaDependentsCount: state.visaDependentsCount + 1 });
  el('visaDepInput').oninput = e => {
    if (!e.target.value.trim()) return;
    updateState({ visaDependentsCount: e.target.value });
  };
  el('visaDepInput').onchange = () => renderControls();

  el('visaTripMinusBtn').onclick = () => updateState({ visaTrips: state.visaTrips - 1 });
  el('visaTripPlusBtn').onclick = () => updateState({ visaTrips: state.visaTrips + 1 });
  el('visaTripsInput').oninput = e => {
    if (!e.target.value.trim()) return;
    updateState({ visaTrips: e.target.value });
  };
  el('visaTripsInput').onchange = () => renderControls();

  for (const btn of document.querySelectorAll('[data-worker]')) {
    btn.onclick = () => updateState({ workerType: btn.dataset.worker });
  }
  for (const btn of document.querySelectorAll('[data-maktab]')) {
    btn.onclick = () => updateState({ maktabTier: btn.dataset.maktab });
  }
  for (const btn of document.querySelectorAll('[data-cover]')) {
    btn.onclick = () => updateState({ employerDependentPct: Number(btn.dataset.cover) });
  }
  el('empVisaCovered').onchange = e => updateState({ employerWorkerVisa: e.target.checked });
  el('startDateInput').onchange = e => updateState({ startDate: e.target.value });

  el('printBtn').onclick = () => {
    renderResults();
    showToast(T().printToast);
    window.print();
  };
  el('copyBtn').onclick = () => copyText(buildPlainSummary(), T().copiedToast);
  el('csvBtn').onclick = exportCsv;
}

populateLanguages();
translateStatic();
wireEvents();
renderAll();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
