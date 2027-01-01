'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sa-iqama-fees",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SA",
    "jurisdiction": "SA-National",
    "taxYear": "2025-2026",
    "effectiveFrom": "2025-01-01",
    "reviewDue": "2027-01-01",
    "authority": "Jawazat (General Directorate of Passports) & HRSD / Qiwa",
    "officialUrl": "https://www.hrsd.gov.sa/",
    "timeZone": "Asia/Riyadh",
    "sources": [
      "https://www.absher.sa/ (Jawazat Iqama renewal SAR 650/yr commercial / 600/yr domestic, Expat Dependent Levy SAR 400/mo/dependent, Exit/Re-entry visa fees)",
      "https://www.hrsd.gov.sa/en/ministry-services/services/work-permit-issuance-and-renewal (MHRSD/Qiwa work permit SAR 100/yr + SAR 800/700/mo levy)"
    ],
    "exclusions": [
      "Mandatory health insurance (CCHI) varies by age, family count, and policy tier; excluded from fixed statutory fee formulas."
    ],
    "assumptions": [
      "All monetary values are calculated in exact integer halalas (1 SAR = 100 halalas). Domestic sponsorships are exempt from Maktab Al-Amal levies. Calculations remain open after reviewDue with a warning notice."
    ]
  },
  "ruleSets": [
    {
      "id": "sa-2025-2026",
      "from": "2025-01-01",
      "paramsRef": "sa2026"
    }
  ],
  "format": {
    "currency": "SAR",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "dependents",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "renewalMonths",
      "type": "enum",
      "options": [
        "3",
        "6",
        "9",
        "12"
      ],
      "default": "12",
      "privacy": "private",
      "required": true
    },
    {
      "id": "visaType",
      "type": "enum",
      "options": [
        "none",
        "single",
        "multiple"
      ],
      "default": "single",
      "privacy": "private",
      "required": true
    },
    {
      "id": "visaMonths",
      "type": "integer",
      "min": "2",
      "max": "12",
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "visaTrips",
      "type": "integer",
      "min": "1",
      "max": "12",
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "visaIncludeEmployee",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "visaDependentsCount",
      "type": "integer",
      "min": "0",
      "max": "20",
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "workerType",
      "type": "enum",
      "options": [
        "private",
        "domestic"
      ],
      "default": "private",
      "privacy": "private",
      "required": true
    },
    {
      "id": "maktabTier",
      "type": "enum",
      "options": [
        "standard800",
        "reduced700",
        "exempt"
      ],
      "default": "standard800",
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerDependentPct",
      "type": "enum",
      "options": [
        "0",
        "50",
        "100"
      ],
      "default": "0",
      "privacy": "private",
      "required": true
    },
    {
      "id": "employerWorkerVisa",
      "type": "boolean",
      "default": true,
      "privacy": "private",
      "required": true
    },
    {
      "id": "startDate",
      "type": "date",
      "default": "2026-01-01",
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "single",
      "kind": "synthetic",
      "values": {
        "dependents": "0",
        "renewalMonths": "12",
        "visaType": "single",
        "visaMonths": "2",
        "visaTrips": "1",
        "visaIncludeEmployee": true,
        "visaDependentsCount": "0",
        "workerType": "private",
        "maktabTier": "standard800",
        "employerDependentPct": "0",
        "employerWorkerVisa": true,
        "startDate": "2026-01-01"
      }
    },
    {
      "id": "family2",
      "kind": "synthetic",
      "values": {
        "dependents": "2",
        "renewalMonths": "12",
        "visaType": "single",
        "visaMonths": "2",
        "visaTrips": "1",
        "visaIncludeEmployee": true,
        "visaDependentsCount": "2",
        "workerType": "private",
        "maktabTier": "standard800",
        "employerDependentPct": "0",
        "employerWorkerVisa": true,
        "startDate": "2026-01-01"
      }
    },
    {
      "id": "family4multi",
      "kind": "synthetic",
      "values": {
        "dependents": "4",
        "renewalMonths": "12",
        "visaType": "multiple",
        "visaMonths": "6",
        "visaTrips": "1",
        "visaIncludeEmployee": true,
        "visaDependentsCount": "4",
        "workerType": "private",
        "maktabTier": "standard800",
        "employerDependentPct": "0",
        "employerWorkerVisa": true,
        "startDate": "2026-01-01"
      }
    }
  ],
  "params": {
    "sa2026": {
      "dependentMonthlyHalalas": "40000",
      "maktabLicenseAnnualHalalas": "10000",
      "visaSingleBaseHalalas": "20000",
      "visaSingleExtraHalalas": "10000",
      "visaMultiBaseHalalas": "50000",
      "visaMultiExtraHalalas": "20000",
      "periods": {
        "3": {
          "months": "3"
        },
        "6": {
          "months": "6"
        },
        "9": {
          "months": "9"
        },
        "12": {
          "months": "12"
        }
      },
      "iqamaAnnualByWorker": {
        "private": {
          "annual": "65000"
        },
        "domestic": {
          "annual": "60000"
        }
      },
      "maktabMonthlyByTier": {
        "standard800": {
          "monthly": "80000"
        },
        "reduced700": {
          "monthly": "70000"
        },
        "exempt": {
          "monthly": "0"
        }
      },
      "depCoverPcts": {
        "0": {
          "pct": "0"
        },
        "50": {
          "pct": "50"
        },
        "100": {
          "pct": "100"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "monthsNum",
      "op": "lookup.exact",
      "args": [
        "$p.periods",
        "$in.renewalMonths"
      ],
      "field": "months"
    },
    {
      "id": "depCoverPctNum",
      "op": "lookup.exact",
      "args": [
        "$p.depCoverPcts",
        "$in.employerDependentPct"
      ],
      "field": "pct"
    },
    {
      "id": "iqamaAnnualHalalas",
      "op": "lookup.exact",
      "args": [
        "$p.iqamaAnnualByWorker",
        "$in.workerType"
      ],
      "field": "annual"
    },
    {
      "id": "maktabTierRate",
      "op": "lookup.exact",
      "args": [
        "$p.maktabMonthlyByTier",
        "$in.maktabTier"
      ],
      "field": "monthly"
    },
    {
      "id": "isDomestic",
      "op": "logic.eq",
      "args": [
        "$in.workerType",
        {
          "literal": "domestic"
        }
      ]
    },
    {
      "id": "isPrivate",
      "op": "logic.not",
      "args": [
        "$n.isDomestic"
      ]
    },
    {
      "id": "isVisaNone",
      "op": "logic.eq",
      "args": [
        "$in.visaType",
        {
          "literal": "none"
        }
      ]
    },
    {
      "id": "isVisaSingle",
      "op": "logic.eq",
      "args": [
        "$in.visaType",
        {
          "literal": "single"
        }
      ]
    },
    {
      "id": "isVisaMultiple",
      "op": "logic.eq",
      "args": [
        "$in.visaType",
        {
          "literal": "multiple"
        }
      ]
    },
    {
      "id": "isVisaActive",
      "op": "logic.not",
      "args": [
        "$n.isVisaNone"
      ]
    },
    {
      "id": "depTimesMonths",
      "op": "math.mul",
      "args": [
        "$in.dependents",
        "$n.monthsNum"
      ]
    },
    {
      "id": "dependentTotalHalalas",
      "op": "math.mul",
      "args": [
        "$n.depTimesMonths",
        "$p.dependentMonthlyHalalas"
      ]
    },
    {
      "id": "dependentEmployerHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.dependentTotalHalalas",
        "$n.depCoverPctNum",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "dependentEmployeeHalalas",
      "op": "math.sub",
      "args": [
        "$n.dependentTotalHalalas",
        "$n.dependentEmployerHalalas"
      ]
    },
    {
      "id": "iqamaTotalHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.iqamaAnnualHalalas",
        "$n.monthsNum",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "iqamaEmployerHalalas",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        {
          "int": "0"
        },
        "$n.iqamaTotalHalalas"
      ]
    },
    {
      "id": "iqamaEmployeeHalalas",
      "op": "math.sub",
      "args": [
        "$n.iqamaTotalHalalas",
        "$n.iqamaEmployerHalalas"
      ]
    },
    {
      "id": "maktabLicenseProRata",
      "op": "math.mulDivRound",
      "args": [
        "$p.maktabLicenseAnnualHalalas",
        "$n.monthsNum",
        {
          "int": "12"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "maktabLicenseHalalas",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        {
          "int": "0"
        },
        "$n.maktabLicenseProRata"
      ]
    },
    {
      "id": "maktabMonthlyRateHalalas",
      "op": "logic.if",
      "args": [
        "$n.isDomestic",
        {
          "int": "0"
        },
        "$n.maktabTierRate"
      ]
    },
    {
      "id": "maktabLevyHalalas",
      "op": "math.mul",
      "args": [
        "$n.maktabMonthlyRateHalalas",
        "$n.monthsNum"
      ]
    },
    {
      "id": "maktabTotalHalalas",
      "op": "math.add",
      "args": [
        "$n.maktabLicenseHalalas",
        "$n.maktabLevyHalalas"
      ]
    },
    {
      "id": "maktabEmployerHalalas",
      "op": "math.add",
      "args": [
        "$n.maktabTotalHalalas",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "maktabEmployeeHalalas",
      "op": "const",
      "value": {
        "int": "0"
      }
    },
    {
      "id": "minVisaMonths",
      "op": "logic.if",
      "args": [
        "$n.isVisaMultiple",
        {
          "int": "3"
        },
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "effVisaMonths",
      "op": "math.max",
      "args": [
        "$in.visaMonths",
        "$n.minVisaMonths"
      ]
    },
    {
      "id": "singleExtraMonths",
      "op": "math.sub",
      "args": [
        "$n.effVisaMonths",
        {
          "int": "2"
        }
      ]
    },
    {
      "id": "singleExtraCost",
      "op": "math.mul",
      "args": [
        "$n.singleExtraMonths",
        "$p.visaSingleExtraHalalas"
      ]
    },
    {
      "id": "singlePerVisa",
      "op": "math.add",
      "args": [
        "$p.visaSingleBaseHalalas",
        "$n.singleExtraCost"
      ]
    },
    {
      "id": "multiExtraMonths",
      "op": "math.sub",
      "args": [
        "$n.effVisaMonths",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "multiExtraCost",
      "op": "math.mul",
      "args": [
        "$n.multiExtraMonths",
        "$p.visaMultiExtraHalalas"
      ]
    },
    {
      "id": "multiPerVisa",
      "op": "math.add",
      "args": [
        "$p.visaMultiBaseHalalas",
        "$n.multiExtraCost"
      ]
    },
    {
      "id": "perVisaHalalas",
      "op": "logic.if",
      "args": [
        "$n.isVisaSingle",
        "$n.singlePerVisa",
        "$n.multiOrZeroVisa"
      ]
    },
    {
      "id": "multiOrZeroVisa",
      "op": "logic.if",
      "args": [
        "$n.isVisaMultiple",
        "$n.multiPerVisa",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "effVisaDepCount",
      "op": "math.min",
      "args": [
        "$in.visaDependentsCount",
        "$in.dependents"
      ]
    },
    {
      "id": "includeEmpActive",
      "op": "logic.and",
      "args": [
        "$n.isVisaActive",
        "$in.visaIncludeEmployee"
      ]
    },
    {
      "id": "empVisaCount",
      "op": "logic.if",
      "args": [
        "$n.includeEmpActive",
        "$in.visaTrips",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "depTrips",
      "op": "math.mul",
      "args": [
        "$n.effVisaDepCount",
        "$in.visaTrips"
      ]
    },
    {
      "id": "depVisaCount",
      "op": "logic.if",
      "args": [
        "$n.isVisaActive",
        "$n.depTrips",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "totalVisaCount",
      "op": "math.add",
      "args": [
        "$n.empVisaCount",
        "$n.depVisaCount"
      ]
    },
    {
      "id": "empVisaCostHalalas",
      "op": "math.mul",
      "args": [
        "$n.empVisaCount",
        "$n.perVisaHalalas"
      ]
    },
    {
      "id": "depVisaCostHalalas",
      "op": "math.mul",
      "args": [
        "$n.depVisaCount",
        "$n.perVisaHalalas"
      ]
    },
    {
      "id": "visaTotalHalalas",
      "op": "math.add",
      "args": [
        "$n.empVisaCostHalalas",
        "$n.depVisaCostHalalas"
      ]
    },
    {
      "id": "employerPaysEmpVisa",
      "op": "logic.and",
      "args": [
        "$n.isPrivate",
        "$in.employerWorkerVisa"
      ]
    },
    {
      "id": "visaEmployerHalalas",
      "op": "logic.if",
      "args": [
        "$n.employerPaysEmpVisa",
        "$n.empVisaCostHalalas",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "visaEmployeeHalalas",
      "op": "math.sub",
      "args": [
        "$n.visaTotalHalalas",
        "$n.visaEmployerHalalas"
      ]
    },
    {
      "id": "empSum1",
      "op": "math.add",
      "args": [
        "$n.dependentEmployeeHalalas",
        "$n.iqamaEmployeeHalalas"
      ]
    },
    {
      "id": "empSum2",
      "op": "math.add",
      "args": [
        "$n.empSum1",
        "$n.maktabEmployeeHalalas"
      ]
    },
    {
      "id": "employeeTotalHalalas",
      "op": "math.add",
      "args": [
        "$n.empSum2",
        "$n.visaEmployeeHalalas"
      ]
    },
    {
      "id": "emprSum1",
      "op": "math.add",
      "args": [
        "$n.dependentEmployerHalalas",
        "$n.iqamaEmployerHalalas"
      ]
    },
    {
      "id": "emprSum2",
      "op": "math.add",
      "args": [
        "$n.emprSum1",
        "$n.maktabEmployerHalalas"
      ]
    },
    {
      "id": "employerTotalHalalas",
      "op": "math.add",
      "args": [
        "$n.emprSum2",
        "$n.visaEmployerHalalas"
      ]
    },
    {
      "id": "grandSum1",
      "op": "math.add",
      "args": [
        "$n.dependentTotalHalalas",
        "$n.iqamaTotalHalalas"
      ]
    },
    {
      "id": "grandSum2",
      "op": "math.add",
      "args": [
        "$n.grandSum1",
        "$n.maktabTotalHalalas"
      ]
    },
    {
      "id": "grandTotalHalalas",
      "op": "math.add",
      "args": [
        "$n.grandSum2",
        "$n.visaTotalHalalas"
      ]
    },
    {
      "id": "monthlyReserveHalalas",
      "op": "math.divRound",
      "args": [
        "$n.employeeTotalHalalas",
        "$n.monthsNum"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "depTimes3",
      "op": "math.mul",
      "args": [
        "$in.dependents",
        {
          "int": "3"
        }
      ]
    },
    {
      "id": "quarterlyDependentHalalas",
      "op": "math.mul",
      "args": [
        "$n.depTimes3",
        "$p.dependentMonthlyHalalas"
      ]
    },
    {
      "id": "empDepPctRem",
      "op": "math.sub",
      "args": [
        {
          "int": "100"
        },
        "$n.depCoverPctNum"
      ]
    },
    {
      "id": "quarterlyDependentEmployeeHalalas",
      "op": "math.mulDivRound",
      "args": [
        "$n.quarterlyDependentHalalas",
        "$n.empDepPctRem",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "hasGrandTotal",
      "op": "logic.gt",
      "args": [
        "$n.grandTotalHalalas",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "safeGrandTotal",
      "op": "logic.if",
      "args": [
        "$n.hasGrandTotal",
        "$n.grandTotalHalalas",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "empShareRawTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.employeeTotalHalalas",
        {
          "int": "1000"
        },
        "$n.safeGrandTotal"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "employeeShareTenthsPct",
      "op": "logic.if",
      "args": [
        "$n.hasGrandTotal",
        "$n.empShareRawTenths",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "emprShareComp",
      "op": "math.sub",
      "args": [
        {
          "int": "1000"
        },
        "$n.employeeShareTenthsPct"
      ]
    },
    {
      "id": "employerShareTenthsPct",
      "op": "logic.if",
      "args": [
        "$n.hasGrandTotal",
        "$n.emprShareComp",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "dependentTotalHalalas",
      "ref": "$n.dependentTotalHalalas",
      "type": "money"
    },
    {
      "id": "dependentEmployerHalalas",
      "ref": "$n.dependentEmployerHalalas",
      "type": "money"
    },
    {
      "id": "dependentEmployeeHalalas",
      "ref": "$n.dependentEmployeeHalalas",
      "type": "money"
    },
    {
      "id": "iqamaAnnualHalalas",
      "ref": "$n.iqamaAnnualHalalas",
      "type": "money"
    },
    {
      "id": "iqamaTotalHalalas",
      "ref": "$n.iqamaTotalHalalas",
      "type": "money"
    },
    {
      "id": "iqamaEmployerHalalas",
      "ref": "$n.iqamaEmployerHalalas",
      "type": "money"
    },
    {
      "id": "iqamaEmployeeHalalas",
      "ref": "$n.iqamaEmployeeHalalas",
      "type": "money"
    },
    {
      "id": "maktabLicenseHalalas",
      "ref": "$n.maktabLicenseHalalas",
      "type": "money"
    },
    {
      "id": "maktabMonthlyRateHalalas",
      "ref": "$n.maktabMonthlyRateHalalas",
      "type": "money"
    },
    {
      "id": "maktabLevyHalalas",
      "ref": "$n.maktabLevyHalalas",
      "type": "money"
    },
    {
      "id": "maktabTotalHalalas",
      "ref": "$n.maktabTotalHalalas",
      "type": "money"
    },
    {
      "id": "maktabEmployerHalalas",
      "ref": "$n.maktabEmployerHalalas",
      "type": "money"
    },
    {
      "id": "maktabEmployeeHalalas",
      "ref": "$n.maktabEmployeeHalalas",
      "type": "money"
    },
    {
      "id": "perVisaHalalas",
      "ref": "$n.perVisaHalalas",
      "type": "money"
    },
    {
      "id": "empVisaCount",
      "ref": "$n.empVisaCount",
      "type": "integer"
    },
    {
      "id": "depVisaCount",
      "ref": "$n.depVisaCount",
      "type": "integer"
    },
    {
      "id": "totalVisaCount",
      "ref": "$n.totalVisaCount",
      "type": "integer"
    },
    {
      "id": "visaTotalHalalas",
      "ref": "$n.visaTotalHalalas",
      "type": "money"
    },
    {
      "id": "visaEmployerHalalas",
      "ref": "$n.visaEmployerHalalas",
      "type": "money"
    },
    {
      "id": "visaEmployeeHalalas",
      "ref": "$n.visaEmployeeHalalas",
      "type": "money"
    },
    {
      "id": "employeeTotalHalalas",
      "ref": "$n.employeeTotalHalalas",
      "type": "money"
    },
    {
      "id": "employerTotalHalalas",
      "ref": "$n.employerTotalHalalas",
      "type": "money"
    },
    {
      "id": "grandTotalHalalas",
      "ref": "$n.grandTotalHalalas",
      "type": "money"
    },
    {
      "id": "monthlyReserveHalalas",
      "ref": "$n.monthlyReserveHalalas",
      "type": "money"
    },
    {
      "id": "quarterlyDependentHalalas",
      "ref": "$n.quarterlyDependentHalalas",
      "type": "money"
    },
    {
      "id": "quarterlyDependentEmployeeHalalas",
      "ref": "$n.quarterlyDependentEmployeeHalalas",
      "type": "money"
    },
    {
      "id": "employeeShareTenthsPct",
      "ref": "$n.employeeShareTenthsPct",
      "type": "integer"
    },
    {
      "id": "employerShareTenthsPct",
      "ref": "$n.employerShareTenthsPct",
      "type": "integer"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "employeeTotalHalalas",
          "employerTotalHalalas",
          "grandTotalHalalas"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "calc",
      "breakdown"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SA-LAW-SPOT-1-DEP-1-12M",
      "SA-LAW-SPOT-2-DEP-3-12M",
      "SA-LAW-SPOT-3-DEP-2-6M",
      "SA-LAW-SPOT-4-COMMERCIAL-STD",
      "SA-LAW-SPOT-5-SINGLE-VISA-3M",
      "SA-FAMILY2-DEFAULT",
      "SA-DOMESTIC-MULTI-6M-3M",
      "SA-MAX-20-DEP",
      "SA-REDUCED-700-SPLIT-50",
      "SA-EXEMPT-ZERO-ALL",
      "SA-ROUND-HALF-UP-MONTHLY"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
