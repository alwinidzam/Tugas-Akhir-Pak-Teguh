/**
 * ClinicalSafetyEngine — Real Hospital Triage Scoring (NEWS2 / BMI / MAP)
 * and Clinical Decision Support System (CDSS: Allergy Cross-Reactivity,
 * Drug-Drug Interactions, and Max Single-Dispense Dose Validation).
 */

const DRUG_ALLERGY_CLASSES = Object.freeze({
  "DRUG-AMOX-500": ["penisilin", "amoxicillin", "beta-laktam"],
  "DRUG-LOAD-01": ["penisilin", "sefalosporin", "cefadroxil", "beta-laktam"],
  "DRUG-IBU-400": ["nsaid", "ibuprofen", "aspirin"],
  "DRUG-PARA-500": ["paracetamol", "acetaminophen"],
  "DRUG-RACE-01": ["ppi", "omeprazole"],
  "DRUG-OMEP-20": ["ppi", "omeprazole"],
  "DRUG-CLOP-75": ["clopidogrel", "antiplatelet"],
  "DRUG-METF-500": ["metformin", "biguanide"],
  "DRUG-AML-5": ["amlodipine", "ccb"],
  "DRUG-ATOR-20": ["statin", "atorvastatin"],
  "DRUG-CETIR-10": ["antihistamin", "cetirizine"],
});

const DRUG_INTERACTIONS = Object.freeze([
  {
    pair: ["DRUG-RACE-01", "DRUG-CLOP-75"],
    severity: "MAJOR",
    mechanism: "Omeprazole menghambat enzim CYP2C19 sehingga menurunkan efektivitas antiplatelet Clopidogrel.",
    recommendation: "Ganti PPI ke Pantoprazole atau beri jeda klinis di bawah pengawasan dokter.",
  },
  {
    pair: ["DRUG-OMEP-20", "DRUG-CLOP-75"],
    severity: "MAJOR",
    mechanism: "Omeprazole menghambat enzim CYP2C19 sehingga menurunkan efektivitas antiplatelet Clopidogrel.",
    recommendation: "Ganti PPI ke Pantoprazole atau beri jeda klinis di bawah pengawasan dokter.",
  },
  {
    pair: ["DRUG-IBU-400", "DRUG-CLOP-75"],
    severity: "MAJOR",
    mechanism: "Kombinasi NSAID (Ibuprofen) + Clopidogrel meningkatkan risiko perdarahan saluran cerna secara signifikan.",
    recommendation: "Pertimbangkan analgesik alternatif Paracetamol 500mg.",
  },
  {
    pair: ["DRUG-IBU-400", "DRUG-AML-5"],
    severity: "MODERATE",
    mechanism: "NSAID dapat menurunkan efek antihipertensi Amlodipine dan membebani perfusi ginjal.",
    recommendation: "Pantau tekanan darah pasien bila digunakan lebih dari 3 hari.",
  },
  {
    pair: ["DRUG-AMOX-500", "DRUG-LOAD-01"],
    severity: "MODERATE",
    mechanism: "Duplikasi terapi antibiotik beta-laktam (Amoxicillin + Cefadroxil) tanpa indikasi kombinasi.",
    recommendation: "Pilih satu antibiotik sesuai fokus infeksi klinis.",
  },
]);

const MAX_QTY_PER_RX = Object.freeze({
  "DRUG-PARA-500": 60,
  "DRUG-AMOX-500": 45,
  "DRUG-IBU-400": 40,
  "DRUG-RACE-01": 60,
  "DRUG-OMEP-20": 60,
  "DRUG-LOAD-01": 60,
  "DRUG-CLOP-75": 60,
  "DRUG-METF-500": 90,
  "DRUG-AML-5": 60,
  "DRUG-ATOR-20": 60,
  "DRUG-CETIR-10": 30,
});

/**
 * Computes clinical vitals indicators: BMI/IMT, Mean Arterial Pressure (MAP),
 * and simplified Royal College of Physicians NEWS2 Early Warning Score.
 */
export function evaluateTriageVitals({
  systolicBp,
  diastolicBp,
  heartRate,
  respiratoryRate,
  temperatureC,
  spo2Pct,
  weightKg,
  heightCm,
  painScale = 0,
}) {
  const sys = Number(systolicBp);
  const dia = Number(diastolicBp);
  const hr = Number(heartRate);
  const rr = Number(respiratoryRate);
  const temp = Number(temperatureC);
  const spo2 = Number(spo2Pct);
  const wt = Number(weightKg);
  const ht = Number(heightCm);
  const pain = Number(painScale);

  if (
    !Number.isFinite(sys) || sys < 50 || sys > 280 ||
    !Number.isFinite(dia) || dia < 30 || dia > 180 ||
    !Number.isFinite(hr) || hr < 25 || hr > 240 ||
    !Number.isFinite(rr) || rr < 6 || rr > 60 ||
    !Number.isFinite(temp) || temp < 32 || temp > 43 ||
    !Number.isFinite(spo2) || spo2 < 50 || spo2 > 100
  ) {
    const err = new Error("Nilai tanda vital berada di luar rentang fisiologis yang valid");
    err.statusCode = 400;
    err.code = "INVALID_VITALS";
    throw err;
  }

  let news2 = 0;
  // Respiratory rate
  if (rr <= 8 || rr >= 25) news2 += 3;
  else if (rr >= 21) news2 += 2;
  else if (rr <= 11) news2 += 1;
  // SpO2
  if (spo2 <= 91) news2 += 3;
  else if (spo2 <= 93) news2 += 2;
  else if (spo2 <= 95) news2 += 1;
  // Systolic BP
  if (sys <= 90 || sys >= 220) news2 += 3;
  else if (sys <= 100) news2 += 2;
  else if (sys <= 110) news2 += 1;
  // Heart rate
  if (hr <= 40 || hr >= 131) news2 += 3;
  else if (hr >= 111) news2 += 2;
  else if (hr <= 50 || hr >= 91) news2 += 1;
  // Temperature
  if (temp <= 35.0) news2 += 3;
  else if (temp >= 39.1) news2 += 2;
  else if (temp <= 36.0 || temp >= 38.1) news2 += 1;

  const mapMmHg = Math.round((sys + 2 * dia) / 3);
  const bmi = Number.isFinite(wt) && Number.isFinite(ht) && ht > 40
    ? Number((wt / ((ht / 100) ** 2)).toFixed(1))
    : null;

  let bmiCategory = null;
  if (bmi !== null) {
    if (bmi < 18.5) bmiCategory = "Berat Badan Kurang";
    else if (bmi < 25) bmiCategory = "Normal";
    else if (bmi < 30) bmiCategory = "Berat Badan Lebih";
    else bmiCategory = "Obesitas";
  }

  let acuityLevel = "HIJAU_NORMAL";
  let priorityLabel = "Stabil - Antrean Reguler";
  if (news2 >= 7 || spo2 <= 91 || sys <= 90) {
    acuityLevel = "MERAH_KRITIS";
    priorityLabel = "KRITIS (NEWS2 >= 7) - Prioritas Segera / Evaluasi IGD";
  } else if (news2 >= 5 || pain >= 7) {
    acuityLevel = "KUNING_WASPADA";
    priorityLabel = "Waspada - Prioritas Pemeriksaan Dokter";
  }

  return {
    news2Score: news2,
    acuityLevel,
    priorityLabel,
    mapMmHg,
    bmi,
    bmiCategory,
    hypertensionFlag: sys >= 140 || dia >= 90,
    feverFlag: temp >= 38.0,
    hypoxiaFlag: spo2 < 95,
  };
}

const ADULT_ONLY_DRUG_RULES = Object.freeze({
  "DRUG-AMOX-500": "Amoxicillin 500mg kapsul dewasa; gunakan suspensi pediatrik berdasarkan mg/kgBB.",
  "DRUG-IBU-400": "Ibuprofen 400mg dosis dewasa; gunakan dosis anak 5-10 mg/kgBB.",
  "DRUG-ATOR-20": "Atorvastatin 20mg tidak direkomendasikan rutin untuk pasien pediatrik tanpa indikasi lipid khusus.",
  "DRUG-CLOP-75": "Clopidogrel 75mg antiplatelet dewasa memerlukan penyesuaian dokter spesialis anak.",
  "DRUG-METF-500": "Metformin 500mg memerlukan konfirmasi indikasi endokrinologi anak.",
});

function computeAgeYears(birthDate) {
  if (!birthDate) return null;
  const dob = new Date(birthDate);
  if (Number.isNaN(dob.getTime())) return null;
  const diffMs = Date.now() - dob.getTime();
  return Math.floor(diffMs / (365.25 * 24 * 60 * 60 * 1000));
}

/**
 * Evaluates a multi-item prescription against patient allergies, drug-drug interactions,
 * paediatric age/weight rules, and safe dispense quantity ceilings.
 */
export function evaluatePrescriptionSafety({
  items,
  patientAllergies = [],
  existingActiveDrugCodes = [],
  patientProfile = null,
  overrideAllergy = false,
  overrideReason = "",
}) {
  const normalizedAllergies = patientAllergies
    .map((a) => String(a).trim().toLowerCase())
    .filter(Boolean);

  const allergyConflicts = [];
  const doseWarnings = [];
  const paediatricAlerts = [];
  const totalQtyByDrug = new Map();
  const seenCountByDrug = new Map();

  const ageYears = computeAgeYears(patientProfile?.birthDate);
  const weightKg = Number(patientProfile?.weightKg || 0) || null;
  const isPaediatric = (ageYears !== null && ageYears < 12) || (weightKg !== null && weightKg < 35);

  for (const item of items) {
    totalQtyByDrug.set(item.drugCode, (totalQtyByDrug.get(item.drugCode) || 0) + Number(item.qty || 0));
    seenCountByDrug.set(item.drugCode, (seenCountByDrug.get(item.drugCode) || 0) + 1);
  }

  const duplicateDrugs = Array.from(seenCountByDrug.entries())
    .filter(([, count]) => count > 1)
    .map(([drugCode, count]) => ({
      drugCode,
      occurrences: count,
      combinedQty: totalQtyByDrug.get(drugCode),
      message: `Duplikasi baris obat ${drugCode} (${count} baris, total ${totalQtyByDrug.get(drugCode)} unit).`,
    }));

  for (const [drugCode, combinedQty] of totalQtyByDrug.entries()) {
    const classes = DRUG_ALLERGY_CLASSES[drugCode] ?? [];
    for (const allergy of normalizedAllergies) {
      const hit = classes.some((cls) => cls.includes(allergy) || allergy.includes(cls));
      if (hit) {
        allergyConflicts.push({
          drugCode,
          matchedAllergy: allergy,
          drugClasses: classes,
          severity: "CRITICAL",
          message: `Kontraindikasi alergi: obat ${drugCode} termasuk golongan ${classes.join("/")} yang bentrok dengan alergi '${allergy}'.`,
        });
      }
    }

    if (isPaediatric && ADULT_ONLY_DRUG_RULES[drugCode]) {
      paediatricAlerts.push({
        drugCode,
        ageYears,
        weightKg,
        severity: "CRITICAL",
        message: `Peringatan dosis pediatrik (${ageYears ?? "?"} thn / ${weightKg ?? "?"} kg): ${ADULT_ONLY_DRUG_RULES[drugCode]}`,
      });
    }

    const maxQty = MAX_QTY_PER_RX[drugCode] ?? 100;
    if (combinedQty > maxQty) {
      doseWarnings.push({
        drugCode,
        qty: combinedQty,
        maxAllowed: maxQty,
        message: `Total jumlah ${drugCode} (${combinedQty}) melebihi batas aman sekali tebus (${maxQty}).`,
      });
    }
  }

  const newDrugSet = new Set(totalQtyByDrug.keys());
  const existingSet = new Set(existingActiveDrugCodes.filter((c) => c && !newDrugSet.has(c)));
  const combinedSet = new Set([...newDrugSet, ...existingSet]);
  const interactions = [];
  for (const rule of DRUG_INTERACTIONS) {
    const [a, b] = rule.pair;
    if (combinedSet.has(a) && combinedSet.has(b) && (newDrugSet.has(a) || newDrugSet.has(b))) {
      interactions.push({
        ...rule,
        source: newDrugSet.has(a) && newDrugSet.has(b) ? "SAME_PRESCRIPTION" : "ACTIVE_THERAPY",
      });
    }
  }

  const hasOverride = overrideAllergy && Boolean(String(overrideReason).trim());
  const blocked =
    doseWarnings.length > 0 ||
    (allergyConflicts.length > 0 && !hasOverride) ||
    (paediatricAlerts.length > 0 && !hasOverride);

  const safe =
    allergyConflicts.length === 0 &&
    paediatricAlerts.length === 0 &&
    interactions.length === 0 &&
    doseWarnings.length === 0 &&
    duplicateDrugs.length === 0;

  const riskLevel = blocked ? "BLOCKED" : safe ? "SAFE" : "CAUTION";

  return {
    safe,
    blocked,
    riskLevel,
    allergyConflicts,
    paediatricAlerts,
    interactions,
    doseWarnings,
    duplicateDrugs,
    overrideApplied: (allergyConflicts.length > 0 || paediatricAlerts.length > 0) && hasOverride,
    overrideReason: hasOverride ? String(overrideReason).trim() : null,
  };
}
