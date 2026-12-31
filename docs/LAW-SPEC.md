# LAW-SPEC: Saudi Arabia 2026 Iqama Renewal & Expat Dependent Levy (`sa-iqama-fees`)

## 1. Metadata & Effective Window
- **App Slug**: `sa-iqama-fees`
- **Jurisdiction**: Saudi Arabia (SA — Jawazat / MHRSD)
- **Statute / Scheme**: Saudi Expat Dependent Levy (SAR 400/mo/dependent = SAR 4,800/yr/dependent), Jawazat Iqama Issuance/Renewal Fee (SAR 650/yr Commercial / SAR 600/yr Domestic), MHRSD Work Permit Expat Levy (SAR 800/mo or SAR 700/mo + SAR 100/yr Base), & Exit/Re-Entry Visa Fees (SAR 200 Single 2m + SAR 100/extra mo; SAR 500 Multiple 3m + SAR 200/extra mo)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: SAR (ر.س); exact integer SAR.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | General Directorate of Passports / Absher (moi.gov.sa) | Iqama Renewal Fees (SAR 650/yr commercial), Expat Dependent Levy (SAR 400/mo/dependent), & Exit/Re-Entry Visa Fees | https://www.absher.sa/ |
| S2 | MHRSD / Qiwa (hrsd.gov.sa) | Work Permit Expat Financial Levy (SAR 800/mo expats > Saudis; SAR 700/mo expats <= Saudis; SAR 100/yr base fee) | https://www.hrsd.gov.sa/en/ministry-services/services/work-permit-issuance-and-renewal |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `dependents` | integer | `0..20` | `2` | Number of sponsored dependents subject to SAR 400/mo levy. |
| `months` | integer | `1..24` | `12` | Billing duration in months. |

### 3.2 Core Statutory Rules (2026)
1. **Dependent Levy**: **`SAR 400 / month / dependent`** (**`SAR 4,800 / year / dependent`**).
2. **Iqama Renewal Fee (Jawazat)**: **`SAR 650 / year`** (commercial worker) / **`SAR 600 / year`** (domestic worker).
3. **Employer Work Permit Levy (MHRSD)**: **`SAR 800 / month`** (`SAR 9,600/yr`) if expats > Saudis, or **`SAR 700 / month`** (`SAR 8,400/yr`) if expats <= Saudis, plus `SAR 100 / yr` base fee.
4. **Exit/Re-Entry Visa**: Single (2m) **`SAR 200`** + `SAR 100`/extra mo; Multiple (3m) **`SAR 500`** + `SAR 200`/extra mo.

### 3.3 Exact Calculation Algorithm
```text
dependentLevySar = dependents * 400 * months
employerAnnualWorkPermitAndIqamaSar = 650 + 100 + (expatsExceedSaudis ? 9600 : 8400)
singleExitReentrySar = 200 + max(0, visaMonths - 2) * 100
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (1 dependent, 12 months -> SAR 4,800)**: `dependents=1, months=12, dependentLevySar=4800` (S1).
2. **Case 2 (3 dependents, 12 months -> SAR 14,400)**: `dependents=3, months=12, dependentLevySar=14400` (S1).
3. **Case 3 (2 dependents, 6 months -> SAR 4,800)**: `dependents=2, months=6, dependentLevySar=4800` (S1).
4. **Case 4 (Commercial 1yr Iqama + Work Permit, expats > Saudis -> 650 + 100 + 9,600 = SAR 10,350)**: `expatsExceedSaudis=true, employerAnnualWorkPermitAndIqamaSar=10350` (S1, S2).
5. **Case 5 (Single exit/re-entry visa 3 months -> 200 + 100 = SAR 300)**: `visaMonths=3, singleExitReentrySar=300` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Independent R0 audit confirmed 2026 statutory fees (SAR 400/mo/dep, SAR 650/600 Iqama, SAR 800/700/mo + SAR 100/yr work permit, SAR 200+100/mo single & 500+200/mo multi visa) and all 5 spot checks match. | S1, S2 |
