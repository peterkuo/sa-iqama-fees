# sa-iqama-fees 接手紀錄

## 專案基本資訊與狀態

- **專案資料夾 / Slug**：`sa-iqama-fees`
- **顯示名稱**：Saudi Iqama & Dependent Fee（中文：沙烏地 Iqama 與家屬人頭費）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 `data-region="SA"`（Saudi Arabia）
- **目前版號**：`v001 · Beta`（`version.js`: `const RELEASE = 'v001';`）
- **發布狀態**：**已完成本機 `git commit` 與 Local 清單登記，待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**（未執行 `gh repo create` 或 `git push`）。
- **獨立評審團 2.1 最終分數**：**93 / 100**（零 P0 / P1，7/7 合規底線全綠；審查報告 3 項 P2 建議已於提交前全數修繕並複驗通過）。

## 硬防線與雙端實測證據

- `node --test tools/verify.mjs`：20/20 Pass（含 `LAW_META`、整數 halalas 零尾差守恆、`Date.UTC()` 月底夾緊、跨年度 `reviewDue` 判定、CSV 公式注入防護、18 語 `directory-names.json`、離線單檔外連白名單、SW 一致性）。
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs sa-iqama-fees --strict`：**0 error / 0 warning**。
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs sa-iqama-fees`：**8/8 gates PASS**。
- **無頭實機截圖與版面量測（`1280×800` 與 `390×844` EN/AR RTL）**：
  - 桌機 `1280×800` (EN)：`headerHeight=44px`、`shRatio=1.05`、`overflowX=false`。
  - 手機 `390×844` (EN Calculator)：`headerHeight=44px`、`shRatio=1.24`、`overflowX=false`。
  - 手機 `390×844` (EN Breakdown)：`headerHeight=44px`、`shRatio=1.25`、`overflowX=false`。
  - 手機 `390×844` (AR RTL)：`dir=rtl`、`headerHeight=44px`、`shRatio=1.17`、`overflowX=false`。
- **尚未測試項目（待正式站上線後補測）**：iOS Safari / Android Chrome 實機「加入主畫面」安裝、實機系統列印輸出。

## 法規參數與 `LAW_META` 紀錄

- `LAW_META = { region: 'SA', taxYear: '2025-2026', effectiveFrom: '2025-01-01', reviewDue: '2027-01-01', authority: 'Jawazat (General Directorate of Passports) & HRSD / Qiwa', officialUrl: 'https://www.hrsd.gov.sa/' }`
- 跨年度黃條：`#lawReviewBanner` 於 `2026-12-28` 預設隱藏，進入 `2027-01-01`（UTC）後自動顯示提醒並維持開放試算。

## 公開清單 18 語系一句話自然簡介草稿（R040）

| 語系 | 公開名稱 (`directory-names.json`) | 一句話簡介草稿 |
| --- | --- | --- |
| `en` | Saudi Iqama & Dependent Fee | Estimate Saudi expat family dependent fees (SAR 400/mo), Iqama renewal, Maktab Al-Amal, and exit/re-entry visas with Labor Law Art. 40 split. |
| `zh-TW` | 沙烏地 Iqama 與家屬人頭費 | 試算沙烏地阿拉伯外籍家屬人頭費（每月 400 SAR）、Iqama 續期、勞動部工作證與出入境簽證，清楚區分個人與雇主負擔。 |
| `zh-CN` | 沙特 Iqama 与家属人头费 | 试算沙特阿拉伯外籍家属人头费（每月 400 SAR）、Iqama 续期、劳动部工作证与出入境签证，清楚区分个人与雇主承担部分。 |
| `ja` | サウジ居留証・扶養家族費用 | サウジアラビアの扶養家族費（月額400 SAR）・イカーマ更新・労働許可・出入国ビザの年間予算と雇用主負担分をローカルで試算します。 |
| `ko` | 사우디 이카마·가족 체류비 | 사우디아라비아 부양가족 수수료(월 400 SAR), 이카마 갱신, 노동허가 및 출입국 비자 비용과 고용주 부담분을 오프라인으로 계산합니다. |
| `es` | Tasas de Iqama y dependientes (Arabia Saudí) | Calcula en Arabia Saudí las tasas de dependientes (400 SAR/mes), renovación de Iqama, Maktab Al-Amal y visados de salida/reentrada según el Art. 40. |
| `pt` | Taxas de Iqama e dependentes (Arábia Saudita) | Estime na Arábia Saudita a taxa de dependentes (400 SAR/mês), renovação de Iqama, Maktab Al-Amal e vistos de saída/reentrada com divisão pelo Art. 40. |
| `fr` | Frais d'Iqama et dépendants (Arabie saoudite) | Estimez en Arabie saoudite la taxe des dépendants (400 SAR/mois), le renouvellement d'Iqama, Maktab Al-Amal et les visas sortie/retour selon l'art. 40. |
| `de` | Saudi Iqama & Angehörigengebühr | Berechnen Sie in Saudi-Arabien Angehörigengebühren (400 SAR/Monat), Iqama-Verlängerung, Maktab Al-Amal und Aus-/Wiedereinreisevisa nach Art. 40. |
| `it` | Tariffe Iqama e familiari (Arabia Saudita) | Calcola in Arabia Saudita la tassa familiari (400 SAR/mese), rinnovo Iqama, Maktab Al-Amal e visti uscita/rientro con riparto Art. 40. |
| `ru` | Сборы Икамы и иждивенцев (Саудовская Аравия) | Расчёт сборов за иждивенцев (400 SAR/мес), продления Икамы, разрешения на работу и выездных виз в Саудовской Аравии по ст. 40 Трудового закона. |
| `tr` | Suudi İkame ve Aile Harcı | Suudi Arabistan'da aile harcı (aylık 400 SAR), İkame yenileme, Maktab Al-Amal ve çıkış/dönüş vizesi bütçesini 40. madde işveren payıyla hesaplayın. |
| `ar` | رسوم الإقامة والمرافقين (السعودية) | احسب المقابل المالي للمرافقين (400 ر.س شهريًا) ورسوم الإقامة ورخصة العمل وتأشيرة الخروج والعودة في السعودية مع تقسيم المادة 40 محليًا. |
| `hi` | सऊदी इक़ामा और आश्रित शुल्क | सऊदी अरब में आश्रित शुल्क (400 SAR/माह), इक़ामा नवीनीकरण, मकतब अल-अमल और एग्ज़िट/री-एंट्री वीज़ा बजट का श्रम कानून अनुच्छेद 40 के अनुसार आकलन करें। |
| `bn` | সৌদি ইকামা ও নির্ভরশীল ফি | সৌদি আরবে নির্ভরশীল ফি (মাসে ৪০০ SAR), ইকামা নবায়ন, মাকতাব আল-আমাল ও এক্সিট/রি-এন্ট্রি ভিসার খরচ শ্রম আইনের ৪০ ধারা অনুযায়ী হিসাব করুন। |
| `id` | Biaya Iqama & Tanggungan Saudi | Hitung anggaran biaya tanggungan (400 SAR/bulan), perpanjangan Iqama, Maktab Al-Amal, dan visa keluar-masuk Arab Saudi sesuai Pasal 40. |
| `vi` | Phí Iqama & người phụ thuộc (Ả Rập Xê Út) | Ước tính phí người phụ thuộc (400 SAR/tháng), gia hạn Iqama, giấy phép Maktab Al-Amal và visa xuất nhập cảnh Ả Rập Xê Út theo Điều 40. |
| `th` | ค่าธรรมเนียมอิกอมะห์และผู้ติดตาม (ซาอุดีอาระเบีย) | คำนวณค่าธรรมเนียมผู้ติดตาม (400 SAR/เดือน) ต่ออายุอิกอมะห์ ใบอนุญาตทำงาน และวีซ่าเข้า-ออกซาอุดีอาระเบีย พร้อมแยกส่วนนายจ้างตามมาตรา 40 |

## 後續交接與轉正待辦

- **GH 發布員**：執行建倉、啟用 Pages、線上實測並依產線批次回報 / 投遞 `directory-queue`。
- **未來摘 `Beta` 轉正式版前**：補齊 `locales.js` 全 18 語系 UI 並通過 `PERSONA-QA.md` 黑盒驗收。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-28T02:59:29.418Z
- **GitHub 儲存庫**：https://github.com/peterkuo/sa-iqama-fees（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/sa-iqama-fees/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs sa-iqama-fees --sync --queue` 投遞至 `webApps` 待合批收錄。

## v002 手機點按範圍

保留次要按鈕外觀，調整 44px 點按範圍與間距。回歸時實際展開收合區，檢查中心與四向邊緣是否命中同一按鈕，並測試離線檔。

- **2026-12-29 v003 本機候選修正 SA-IQAMA-FEES-P3-001**：人數超界顯示範圍與採用值。

## v003 A 軌 `calculator-kit` 同位取代與品質收尾（2027-01-01）

- **目前版號**：`v003 · Beta`（`version.js`: `const RELEASE = 'v003';`；`origin/main` 原 `v002` 將於發布時封存進 `history/v002.html`）。
- **R0 法規書檢查**：`node tools/check-law-spec.mjs sa-iqama-fees --require-r0-verified` → `R0-VERIFIED`（0 error / 0 warning）。保守保留 `LAW_META.reviewDue = '2027-01-01'`（不因換代順延），`ruleSets` 採開放區間 `[2025-01-01, ∞)` 確保跨過 `reviewDue` 顯示黃條提醒但持續開放試算。
- **Parity Matrix（零功能閹割）**：
  - `SA-01` 家屬人頭費、`SA-02` Iqama 續期（商務 650／家務 600）、`SA-03` Maktab Al-Amal（100＋800/700/免）、`SA-04` 出入境簽證（單/多次、人數連動）、`SA-05` 整數 halalas 零尾差守恆、`SA-06` UTC 季度期程與跨年黃條、`SA-07` 快速情境／重設＋復原、`SA-08` 雙語 `[ar, en]` RTL 與說明視窗、`SA-09` A4 列印／複製／CSV 防注入、`SA-12` PWA/SW/離線單檔、`SA-13` 手機 44px 熱區 → **`preserved`**。
  - `SA-10` `SA-IQAMA-FEES-P3-001`（`#adjustHint` 超界提示與移焦採用值、到界停用 `−`/`+`、雙語化並修正程式點擊情境同步）＋`SA-11` `createRevisionSafeStorage`（沿用 `sa-iqama-fees.state` 無損遷移至 `sa-iqama-fees.state.v2` 並雙向鏡像確保回退 `v002` 零遺失）＋視覺微調（隱藏原生 number spin arrows、加寬 `.stepper-sm input`、阿語黃條日期 LTR isolate `\u2066...\u2069`、全域 `[hidden]` 保護列印 R202）→ **`improved`**。
- **驗收證據（全綠）**：
  - **三方對拍（舊引擎 `668ca42` × 新 `calculator-kit` 引擎 × 獨立 LAW-SPEC 公式 Oracle）**：2,000 組確定性邊界／隨機／變形測試 → **0 未決差異**、200 組變形對全過、6/6 突變全數攔截。
  - `node --test tools/verify.mjs`：**21/21 Pass**（含遷移／回退鏡像、閏年 `2024-02-29` 排程與 `HALF_UP` 月存進位測試）。
  - `node tools/verify-calc-app.mjs sa-iqama-fees --require-law-spec --smoke`：**PASS**（11/11 Oracle、9/9 R230、byte parity、browser-policy、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates PASS**）。
  - **雙端截圖與互動實測（Chrome 無頭 CDP，`1280×800` 與 `390×844` EN/AR RTL、`file:// offline.html`、列印模擬）**：桌機 `header=44px, shRatio=1.13, overflowX=false`；手機 `header=44px, shRatio=1.21–1.37, overflowX=false`；`P3-001`（19/20/21/99/blur/0）與列印 `[hidden]` 守衛全過。
  - **獨立評審團 2.1 自評**：**95 / 100（0 P0 / 0 P1）**。
- **核心新增產物**：`calc-kit.js`、`calc-descriptor.js`、`tools/calculator-kit/{descriptor.json,calculator-kit.lock.json,calc-kit.css,runtime/*.mjs}`、`tools/oracles/index.json`、`tools/batch-profile.json`、`tools/batch-probes.mjs`。
