# Saudi Iqama & Dependent Fee (`sa-iqama-fees`)

> **Region-locked `(A)` tool (`data-region="SA"`) · `v001 · Beta`**
> **More apps:** [TaiOne Web Apps Catalog](https://peterkuo.github.io/webApps/)

An offline-first budget planner for Saudi Arabia expat families and sponsors. It calculates statutory Saudi residency fees in exact integer halalas (`1 SAR = 100 halalas`) and separates **Employee Out-of-Pocket (Absher / SADAD)** from **Employer Statutory Obligations (Saudi Labor Law Art. 40 via Qiwa / Muqeem)**.

## What It Calculates (2025–2026 Schedule)

- **Dependent Levy (`المقابل المالي للمرافقين`)**: SAR 400 / month per dependent (3 / 6 / 9 / 12-month billing periods, plus quarterly SADAD savings breakdown).
- **Iqama Issuance / Renewal (`هوية مقيم`)**: SAR 650 / year for private-sector workers (employer-paid under Art. 40) or SAR 600 / year for domestic workers.
- **Maktab Al-Amal Work Permit (`رخصة العمل / قوى`)**: SAR 100 / year license + SAR 800 / month (or SAR 700 / month when Saudis ≥ expats, or SAR 0 / month for exempt small establishments).
- **Exit / Re-entry Visa (`تأشيرة خروج وعودة`)**: Single trip (SAR 200 for 2 months + SAR 100 / extra month) and Multiple trips (SAR 500 for 3 months + SAR 200 / extra month), split between worker and dependents.

## Privacy, Offline Use & Formats

- **100% local in your browser**: Zero server uploads, zero accounts, zero runtime CDN dependencies.
- **Bilingual (`ar` / `en`)**: Supports RTL Arabic (`dir="rtl"`) and English; `#language` and `#share` sit inside Help (`?`).
- **Printable A4 & CSV**: Clean `@media print` A4 statement with UTC-safe quarterly installment dates, plus UTF-8 BOM CSV export with formula-injection protection.
- **Single-file offline HTML**: Press `Ctrl+S` / `⌘S` or use **? → Download offline HTML**.

## Development & Verification

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & License

Written under the pen name **TaiOne**. [MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
