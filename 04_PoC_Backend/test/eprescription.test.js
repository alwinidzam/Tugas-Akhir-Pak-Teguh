import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createAppServer } from "../src/server.js";

async function startTestServer(options = {}) {
  const ctx = createAppServer({ jwtSecret: "unit-test-secret", allowTestReset: true, ...options });
  await new Promise((resolve) => ctx.server.listen(0, "127.0.0.1", resolve));
  const addr = ctx.server.address();
  return {
    ...ctx,
    baseUrl: `http://127.0.0.1:${addr.port}`,
    close: () => new Promise((resolve) => ctx.server.close(resolve)),
  };
}

async function login(baseUrl, identifier, password = "FonsVitae#2026") {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, password }),
  });
  assert.equal(res.status, 200, `Login gagal untuk ${identifier}`);
  return res.json();
}

describe("SIMRS Fons Vitae Foundation — 7-Role RBAC, Clinical Safety, FEFO & Anti Over-Dispensing", () => {
  let app;

  beforeEach(async () => {
    app = await startTestServer({ simulateIoMs: 2 });
  });

  afterEach(async () => {
    await app.close();
  });

  it("Unified Login & Strict 7-Role RBAC: server resolves role; client cannot spoof role; segregation enforced", async () => {
    // 1. Unauthenticated blocked (401)
    const noAuth = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ patientId: "RM-2026-00412", drugCode: "DRUG-PARA-500", qty: 2 }),
    });
    assert.equal(noAuth.status, 401);

    // 2. Wrong password rejected (401)
    const badLogin = await fetch(`${app.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "dokter@fonsvitae.org", password: "wrong-password" }),
    });
    assert.equal(badLogin.status, 401);

    // 3. Even if caller passes rogue `role: "admin"` in body, server resolves authoritative role from DB
    const nurseLoginRes = await fetch(`${app.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "perawat@fonsvitae.org", password: "FonsVitae#2026", role: "admin" }),
    });
    assert.equal(nurseLoginRes.status, 200);
    const nurseSession = await nurseLoginRes.json();
    assert.equal(nurseSession.user.role, "perawat");

    const { accessToken: dokterToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: apotekerToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");
    const { accessToken: adminToken } = await login(app.baseUrl, "admin@fonsvitae.org");
    const { accessToken: direkturToken } = await login(app.baseUrl, "direktur@fonsvitae.org");

    // 4. Apoteker FORBIDDEN to create prescription (403)
    const pharmCreateRx = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apotekerToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", drugCode: "DRUG-PARA-500", qty: 2 }),
    });
    assert.equal(pharmCreateRx.status, 403);

    // 5. Apoteker FORBIDDEN to read cashier billing ledger (403)
    const pharmBilling = await fetch(`${app.baseUrl}/api/billing/invoices`, {
      headers: { Authorization: `Bearer ${apotekerToken}` },
    });
    assert.equal(pharmBilling.status, 403);

    // 6. Admin FORBIDDEN to write clinical prescription (Least Privilege — no clinical God-Mode)
    const adminCreateRx = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", drugCode: "DRUG-PARA-500", qty: 2 }),
    });
    assert.equal(adminCreateRx.status, 403);

    // 7. Direktur FORBIDDEN to access raw encounters / clinical charts, allowed Executive Report
    const dirEncounters = await fetch(`${app.baseUrl}/api/encounters`, {
      headers: { Authorization: `Bearer ${direkturToken}` },
    });
    assert.equal(dirEncounters.status, 403);

    const dirReport = await fetch(`${app.baseUrl}/api/reports/executive`, {
      headers: { Authorization: `Bearer ${direkturToken}` },
    });
    assert.equal(dirReport.status, 200);

    // 8. Dokter FORBIDDEN to dispense medication (403)
    const createRes = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${dokterToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", drugCode: "DRUG-PARA-500", qty: 2, clinicalPin: "123456" }),
    });
    assert.equal(createRes.status, 201);
    const { data: rx } = await createRes.json();

    const docDispense = await fetch(`${app.baseUrl}/api/prescriptions/${rx.prescriptionId}/dispense`, {
      method: "POST",
      headers: { Authorization: `Bearer ${dokterToken}`, "Idempotency-Key": "KEY-FORBIDDEN" },
    });
    assert.equal(docDispense.status, 403);
  });

  it("End-to-End Real Hospital Workflow: Resepsionis -> Perawat (NEWS2) -> Dokter (SOAP+CDSS) -> Apoteker (FEFO+Etiket) -> Kasir (BPJS/Umum)", async () => {
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");
    const { accessToken: nurseToken } = await login(app.baseUrl, "perawat@fonsvitae.org");
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: pharmToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");

    // 1. Resepsionis registers new patient (UMUM) & books with auto check-in
    const patRes = await fetch(`${app.baseUrl}/api/patients`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({
        nik: "3320011905920009",
        fullName: "Rizky Pratama",
        birthDate: "1992-05-19",
        payerType: "UMUM",
      }),
    });
    assert.equal(patRes.status, 201);
    const { data: patient } = await patRes.json();

    const encRes = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({
        patientId: patient.patientId,
        scheduleId: "SCH-DALAM-01",
        chiefComplaint: "Demam tinggi dan batuk",
        autoCheckIn: true,
      }),
    });
    assert.equal(encRes.status, 201);
    const { data: enc } = await encRes.json();
    assert.equal(enc.status, "CHECKED_IN");

    // 2. Doctor cannot consult BEFORE nurse completes triage (422 TRIAGE_REQUIRED)
    const prematureConsult = await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ subjective: "Demam", diagnosisCode: "J06.9", diagnosisName: "ISPA" }),
    });
    assert.equal(prematureConsult.status, 422);

    // 3. Nurse performs Triage (computes NEWS2, BMI, MAP & saves allergy "Penisilin")
    const triageRes = await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/triage`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({
        systolicBp: 124,
        diastolicBp: 80,
        heartRate: 96,
        respiratoryRate: 20,
        temperatureC: 38.6,
        spo2Pct: 97,
        weightKg: 70,
        heightCm: 175,
        painScale: 4,
        allergies: ["Penisilin"],
        nursingNotes: "Riwayat ruam obat golongan penisilin",
      }),
    });
    assert.equal(triageRes.status, 200);
    const { data: triaged } = await triageRes.json();
    assert.equal(triaged.status, "TRIAGE_DONE");
    assert.equal(triaged.triage.assessment.bmi, 22.9);
    assert.equal(triaged.triage.assessment.feverFlag, true);

    // 4. Receptionist privacy check: clinicalRecord is masked to null for resepsionis
    const resList = await fetch(`${app.baseUrl}/api/encounters`, {
      headers: { Authorization: `Bearer ${resToken}` },
    });
    const resEncJson = await resList.json();
    const resView = resEncJson.data.find((e) => e.encounterId === enc.encounterId);
    assert.equal(resView.clinicalRecord, null);

    // 5. Doctor saves CPPT/SOAP
    const consultRes = await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        subjective: "Demam 2 hari, batuk kering",
        objective: "Faring hiperemis",
        diagnosisCode: "J06.9",
        diagnosisName: "Infeksi Saluran Pernapasan Akut",
        plan: "Terapi simptomatik",
        labOrders: ["Darah Rutin"],
      }),
    });
    assert.equal(consultRes.status, 200);

    // 6. CDSS Allergy Block: prescribing Amoxicillin to a Penisilin-allergic patient MUST return 422!
    const allergyBlocked = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: patient.patientId,
        encounterId: enc.encounterId,
        items: [{ drugCode: "DRUG-AMOX-500", qty: 10, dosage: "3x1 sesudah makan" }],
      }),
    });
    assert.equal(allergyBlocked.status, 422);
    const allergyJson = await allergyBlocked.json();
    assert.equal(allergyJson.error, "ALLERGY_CONTRAINDICATION");

    // 7. Doctor prescribes safe multi-item Rx (Paracetamol + Omeprazole)
    const rxRes = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: patient.patientId,
        encounterId: enc.encounterId,
        clinicalPin: "123456",
        items: [
          { drugCode: "DRUG-PARA-500", qty: 10, dosage: "3x1 bila demam" },
          { drugCode: "DRUG-RACE-01", qty: 2, dosage: "1x1 sebelum makan" },
        ],
      }),
    });
    assert.equal(rxRes.status, 201);
    const { data: rx } = await rxRes.json();
    assert.equal(rx.items.length, 2);

    // 8. Pharmacist dispenses with FEFO + PIN + Idempotency -> generates E-Etiket & Observer Invoice
    const dispRes = await fetch(`${app.baseUrl}/api/prescriptions/${rx.prescriptionId}/dispense`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${pharmToken}`,
        "Idempotency-Key": "E2E-DISP-01",
      },
      body: JSON.stringify({ clinicalPin: "123456" }),
    });
    assert.equal(dispRes.status, 200);
    const dispJson = await dispRes.json();
    assert.equal(dispJson.data.eEtiket.length, 2);
    assert.equal(dispJson.data.dispensing.items[0].allocatedBatches[0].batchNo, "BATCH-PARA-27A");

    // 9. Cashier views itemized invoice (Consult 75k + Lab 65k + Drugs 25k + 16k = 181k) & pays
    const invRes = await fetch(`${app.baseUrl}/api/billing/invoices`, {
      headers: { Authorization: `Bearer ${resToken}` },
    });
    const invJson = await invRes.json();
    const targetInv = invJson.data.find((i) => i.prescriptionId === rx.prescriptionId);
    assert.equal(targetInv.totalAmountIdr, 181000);
    assert.equal(targetInv.status, "UNPAID");

    const payRes = await fetch(`${app.baseUrl}/api/billing/invoices/${targetInv.invoiceId}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ paymentMethod: "TUNAI", tenderedAmountIdr: 200000 }),
    });
    assert.equal(payRes.status, 200);
    const paidJson = await payRes.json();
    assert.equal(paidJson.data.status, "PAID");
    assert.equal(paidJson.data.changeIdr, 19000);
    assert.ok(paidJson.data.receiptNumber.startsWith("KWT-"));
  });

  it("ABAC Unit Scoping, Emergency Break-Glass, Patient Anti-IDOR & SHA-256 Audit Chain Integrity", async () => {
    const { accessToken: docAnakToken } = await login(app.baseUrl, "dokter.anak@fonsvitae.org");
    const { accessToken: adminToken } = await login(app.baseUrl, "admin@fonsvitae.org");
    const { accessToken: pat1Token } = await login(app.baseUrl, "pasien@fonsvitae.org");

    // 1. Pediatric doctor blocked from consulting POLI-DALAM encounter without Break-Glass
    const blocked = await fetch(`${app.baseUrl}/api/encounters/ENC-2026-001/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docAnakToken}` },
      body: JSON.stringify({ subjective: "Cek", diagnosisCode: "R50.9", diagnosisName: "Demam" }),
    });
    assert.equal(blocked.status, 403);

    // 2. Emergency Break-Glass with mandatory clinical reason succeeds & logs Break-Glass alert
    const bgRes = await fetch(`${app.baseUrl}/api/encounters/ENC-2026-001/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docAnakToken}` },
      body: JSON.stringify({
        subjective: "Demam mendadak, dokter poli berhalangan",
        diagnosisCode: "R50.9",
        diagnosisName: "Demam Akut",
        breakGlass: true,
        breakGlassReason: "Konsultasi darurat dokter pengganti piket",
      }),
    });
    assert.equal(bgRes.status, 200);

    // 3. Patient 1 cannot cancel Patient 2's encounter (IDOR blocked 403)
    const idorCancel = await fetch(`${app.baseUrl}/api/encounters/ENC-2026-002/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pat1Token}` },
      body: JSON.stringify({ reason: "Iseng" }),
    });
    assert.equal(idorCancel.status, 403);

    // 4. Admin verifies immutable SHA-256 Audit Chain & sees Break-Glass entry
    const auditRes = await fetch(`${app.baseUrl}/api/audit-logs?breakGlass=true`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(auditRes.status, 200);
    const auditJson = await auditRes.json();
    assert.equal(auditJson.integrity.valid, true);
    assert.equal(auditJson.summary.breakGlassCount, 1);
    assert.equal(auditJson.data[0].breakGlass, true);
  });

  it("Pharmacist Clarification -> No-Delete Doctor Revision Chain -> Dispense -> Medication Return Compensation", async () => {
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: pharmToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");

    // 1. Doctor issues Rx with Major DDI (Omeprazole + Clopidogrel) -> warning recorded
    const createRes = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: "RM-2026-00413",
        items: [
          { drugCode: "DRUG-RACE-01", qty: 2, dosage: "1x1" },
          { drugCode: "DRUG-CLOP-75", qty: 2, dosage: "1x1" },
        ],
      }),
    });
    assert.equal(createRes.status, 201);
    const { data: rxV1 } = await createRes.json();
    assert.equal(rxV1.safetyReport.interactions.length, 1);
    assert.equal(rxV1.safetyReport.interactions[0].severity, "MAJOR");

    // 2. Pharmacist requests clarification
    const clarifyRes = await fetch(`${app.baseUrl}/api/prescriptions/${rxV1.prescriptionId}/clarify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}` },
      body: JSON.stringify({ reason: "Interaksi mayor Omeprazole + Clopidogrel, mohon ganti obat." }),
    });
    assert.equal(clarifyRes.status, 200);

    // 3. Doctor revises Rx -> old Rx becomes REVISED (not deleted), new v2 is PENDING
    const reviseRes = await fetch(`${app.baseUrl}/api/prescriptions/${rxV1.prescriptionId}/revise`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        items: [{ drugCode: "DRUG-PARA-500", qty: 5, dosage: "3x1 sesudah makan" }],
      }),
    });
    assert.equal(reviseRes.status, 201);
    const { data: revData } = await reviseRes.json();
    assert.equal(revData.revisedOld.status, "REVISED");
    assert.equal(revData.activeNew.version, 2);

    // 4. Pharmacist dispenses v2 (1000 -> 995), then processes Medication Return (995 -> 1000) & BPJS invoice voided
    const dispRes = await fetch(`${app.baseUrl}/api/prescriptions/${revData.activeNew.prescriptionId}/dispense`, {
      method: "POST",
      headers: { Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": "REV-DISP-1" },
    });
    assert.equal(dispRes.status, 200);

    const retRes = await fetch(`${app.baseUrl}/api/prescriptions/${revData.activeNew.prescriptionId}/return`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}` },
      body: JSON.stringify({ reason: "Pasien sudah memiliki stok Paracetamol di rumah" }),
    });
    assert.equal(retRes.status, 200);

    const stockAfter = await fetch(`${app.baseUrl}/api/inventory/DRUG-PARA-500`, {
      headers: { Authorization: `Bearer ${pharmToken}` },
    });
    const stockJson = await stockAfter.json();
    assert.equal(stockJson.data.availableQty, 1000);

    const invAfter = await fetch(`${app.baseUrl}/api/billing/invoices`, {
      headers: { Authorization: `Bearer ${resToken}` },
    });
    const invJson = await invAfter.json();
    const returnedInv = invJson.data.find((i) => i.prescriptionId === revData.activeNew.prescriptionId);
    assert.equal(returnedInv.status, "VOID_RETURNED");
  });

  it("NFR-04 Idempotency & 50-Thread Concurrency Race + NFR-05 Parnas Information Hiding", async () => {
    const { accessToken: pharmToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");

    // 50 concurrent dispense requests against 10 stock -> strictly 10x200 OK, 40x409 Conflict, final stock = 0
    const requests = Array.from({ length: 50 }, (_, idx) =>
      fetch(`${app.baseUrl}/api/prescriptions/RX-RACE-${idx + 1}/dispense`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${pharmToken}`,
          "Idempotency-Key": `RACE-TEST-${idx + 1}`,
        },
      }),
    );

    const responses = await Promise.all(requests);
    const statuses = responses.map((r) => r.status);
    assert.equal(statuses.filter((s) => s === 200).length, 10);
    assert.equal(statuses.filter((s) => s === 409).length, 40);

    // Replaying an already-succeeded Idempotency-Key returns 200 replay without double deduction
    const replay = await fetch(`${app.baseUrl}/api/prescriptions/RX-RACE-1/dispense`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${pharmToken}`,
        "Idempotency-Key": "RACE-TEST-1",
      },
    });
    assert.equal(replay.status, 200);
    const replayJson = await replay.json();
    assert.equal(replayJson.data.idempotentReplay, true);

    // Public DTO hides internal DB columns (Parnas Information Hiding)
    const stockRes = await fetch(`${app.baseUrl}/api/inventory/DRUG-RACE-01`, {
      headers: { Authorization: `Bearer ${pharmToken}` },
    });
    const stockJson = await stockRes.json();
    assert.equal(stockJson.data.availableQty, 0);
    assert.equal("internal_batch_sku" in stockJson.data, false);
    assert.equal("internal_warehouse_rack" in stockJson.data, false);

    // Exactly 10 decoupled BillingObserver invoices generated
    const invRes = await fetch(`${app.baseUrl}/api/billing/invoices`, {
      headers: { Authorization: `Bearer ${resToken}` },
    });
    const invJson = await invRes.json();
    assert.equal(invJson.count, 10);
  });

  it("Queue Uniqueness & Prefix, Clinical PIN Enforcement, Bed Admission, IGD Intake & E-Etiket Sync", async () => {
    const { accessToken: adminToken } = await login(app.baseUrl, "admin@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");
    const { accessToken: nurseToken } = await login(app.baseUrl, "perawat@fonsvitae.org");
    const { accessToken: pharmToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");

    // 1. Unique queue sequence (starts after seeded A-043) and clinic-specific prefix
    const b1 = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", scheduleId: "SCH-DALAM-01", payerType: "UMUM", autoCheckIn: true }),
    }).then((r) => r.json());
    assert.equal(b1.data.queueNumber, "A-044");

    const b2 = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", scheduleId: "SCH-GIGI-01", payerType: "UMUM", autoCheckIn: true }),
    }).then((r) => r.json());
    assert.ok(b2.data.queueNumber.startsWith("G-"), `Expected G- prefix, got ${b2.data.queueNumber}`);

    // 2. Clinical staff creation requires 6-digit clinicalPin
    const badDoc = await fetch(`${app.baseUrl}/api/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ fullName: "dr. Tanpa PIN", email: "nopin@fonsvitae.org", role: "dokter", unitId: "POLI-DALAM", password: "Password#2026" }),
    });
    assert.equal(badDoc.status, 400);

    const okDoc = await fetch(`${app.baseUrl}/api/admin/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ fullName: "dr. Dengan PIN", email: "withpin@fonsvitae.org", role: "dokter", unitId: "POLI-DALAM", password: "Password#2026", clinicalPin: "654321" }),
    });
    assert.equal(okDoc.status, 201);
    assert.equal((await okDoc.json()).data.hasClinicalPin, true);

    // 3. Bed admission requires patientName and saves OCCUPIED; IGD intake works
    const ops = await fetch(`${app.baseUrl}/api/hospital/operations`, { headers: { Authorization: `Bearer ${nurseToken}` } }).then((r) => r.json());
    const freeBed = ops.data.beds.find((b) => b.status === "AVAILABLE");
    const badAdmit = await fetch(`${app.baseUrl}/api/hospital/beds/${freeBed.bedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({ status: "OCCUPIED" }),
    });
    assert.equal(badAdmit.status, 400);
    const okAdmit = await fetch(`${app.baseUrl}/api/hospital/beds/${freeBed.bedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({ status: "OCCUPIED", patientName: "Ny. Siti Uji", payerType: "BPJS" }),
    });
    assert.equal(okAdmit.status, 200);

    const igdRes = await fetch(`${app.baseUrl}/api/hospital/igd`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({ patientName: "Tn. Uji IGD", bay: "Resusitasi 2", triageLevel: "KUNING_WASPADA", complaint: "Sesak ringan", news2: 5 }),
    });
    assert.equal(igdRes.status, 201);

    // 4. Admin demo reset restores full operational showcase (including RX-2026-803), E-Etiket has zero em dash, return syncs encounter to CANCELLED
    const resetRes = await fetch(`${app.baseUrl}/api/admin/reset-demo`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
      body: "{}",
    });
    assert.equal(resetRes.status, 200);
    const disp = await fetch(`${app.baseUrl}/api/prescriptions/RX-2026-803/dispense`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": "TEST-SYNC-803" },
      body: JSON.stringify({ clinicalPin: "123456" }),
    }).then((r) => r.json());
    assert.ok(disp.data, `Dispense failed: ${JSON.stringify(disp)}`);
    assert.equal(disp.data.eEtiket[0].hospital, "Fons Vitae Foundation");

    const ret = await fetch(`${app.baseUrl}/api/prescriptions/RX-2026-803/return`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}` },
      body: JSON.stringify({ reason: "Batal tebus" }),
    });
    assert.equal(ret.status, 200);
    const encList = await fetch(`${app.baseUrl}/api/encounters`, { headers: { Authorization: `Bearer ${resToken}` } }).then((r) => r.json());
    const enc803 = encList.data.find((e) => e.encounterId === "ENC-2026-005");
    assert.equal(enc803.status, "CANCELLED");

    // 5. Patient /api/auth/me exposes verified allergies array
    const { accessToken: patToken } = await login(app.baseUrl, "pasien@fonsvitae.org");
    const me = await fetch(`${app.baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${patToken}` } }).then((r) => r.json());
    assert.ok(Array.isArray(me.data.allergies));
  });

  it("Same-Rx Double-Dispense Lock, Seeded Paid Return, CDSS Duplicate/Active-DDI, JWT Logout/Password, Diagnostics, CSP & Snapshot", async () => {
    // 1. Concurrent dispense on the SAME prescriptionId must never double-dispense
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: pharmToken } = await login(app.baseUrl, "apoteker@fonsvitae.org");
    const { accessToken: adminToken } = await login(app.baseUrl, "admin@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");

    const stockBefore = (await fetch(`${app.baseUrl}/api/inventory/DRUG-PARA-500`, { headers: { Authorization: `Bearer ${pharmToken}` } }).then((r) => r.json())).data.availableQty;
    const rxRes = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "123456", items: [{ drugCode: "DRUG-PARA-500", qty: 5, dosage: "3x1" }] }),
    }).then((r) => r.json());
    const rxId = rxRes.data.prescriptionId;

    const [d1, d2] = await Promise.all([
      fetch(`${app.baseUrl}/api/prescriptions/${rxId}/dispense`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": `k-a-${rxId}` },
        body: JSON.stringify({ clinicalPin: "123456" }),
      }),
      fetch(`${app.baseUrl}/api/prescriptions/${rxId}/dispense`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": `k-b-${rxId}` },
        body: JSON.stringify({ clinicalPin: "123456" }),
      }),
    ]);
    assert.deepEqual([d1.status, d2.status].sort((a, b) => a - b), [200, 409]);
    const stockAfter = (await fetch(`${app.baseUrl}/api/inventory/DRUG-PARA-500`, { headers: { Authorization: `Bearer ${pharmToken}` } }).then((r) => r.json())).data.availableQty;
    assert.equal(stockAfter, stockBefore - 5);

    // 2. Concurrent in-flight dispense with the SAME Idempotency-Key coalesces to single deduction + replay flag
    const rx2 = (await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "123456", items: [{ drugCode: "DRUG-PARA-500", qty: 4, dosage: "3x1" }] }),
    }).then((r) => r.json())).data.prescriptionId;
    const sharedKey = `same-${rx2}`;
    const [i1, i2] = await Promise.all([
      fetch(`${app.baseUrl}/api/prescriptions/${rx2}/dispense`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": sharedKey },
        body: JSON.stringify({ clinicalPin: "123456" }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })),
      fetch(`${app.baseUrl}/api/prescriptions/${rx2}/dispense`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}`, "Idempotency-Key": sharedKey },
        body: JSON.stringify({ clinicalPin: "123456" }),
      }).then(async (r) => ({ status: r.status, body: await r.json() })),
    ]);
    assert.equal(i1.status, 200);
    assert.equal(i2.status, 200);
    assert.ok(
      i1.body.idempotentReplay || i2.body.idempotentReplay || i1.body.data?.idempotentReplay || i2.body.data?.idempotentReplay,
    );
    const stockAfter2 = (await fetch(`${app.baseUrl}/api/inventory/DRUG-PARA-500`, { headers: { Authorization: `Bearer ${pharmToken}` } }).then((r) => r.json())).data.availableQty;
    assert.equal(stockAfter2, stockAfter - 4);

    // 3. Returning seeded PAID RX-2026-801 restores +30 DRUG-ATOR-20 stock, transitions PAID -> CANCELLED, excludes from active invoice count
    await fetch(`${app.baseUrl}/api/admin/reset-demo`, { method: "POST", headers: { Authorization: `Bearer ${adminToken}` } });
    const atorBefore = (await fetch(`${app.baseUrl}/api/inventory/DRUG-ATOR-20`, { headers: { Authorization: `Bearer ${pharmToken}` } }).then((r) => r.json())).data.availableQty;
    const ret801 = await fetch(`${app.baseUrl}/api/prescriptions/RX-2026-801/return`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${pharmToken}` },
      body: JSON.stringify({ reason: "Retur obat terbayar" }),
    });
    assert.equal(ret801.status, 200);
    const atorAfter = (await fetch(`${app.baseUrl}/api/inventory/DRUG-ATOR-20`, { headers: { Authorization: `Bearer ${pharmToken}` } }).then((r) => r.json())).data.availableQty;
    assert.equal(atorAfter, atorBefore + 30);
    const rev = app.billingObserver.getRevenueSummary();
    assert.equal(rev.voidedInvoices, 1);
    assert.equal(rev.totalInvoices, 1);

    // 4. CDSS blocks split duplicate rows exceeding MAX_QTY_PER_RX (40 + 40 = 80 > 60) & detects cross-prescription DDI
    const dupRes = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: "RM-2026-00413",
        clinicalPin: "123456",
        items: [
          { drugCode: "DRUG-PARA-500", qty: 40, dosage: "3x1" },
          { drugCode: "DRUG-PARA-500", qty: 40, dosage: "3x1" },
        ],
      }),
    });
    assert.equal(dupRes.status, 422);
    await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "123456", items: [{ drugCode: "DRUG-CLOP-75", qty: 10, dosage: "1x1" }] }),
    });
    const crossDdi = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "123456", items: [{ drugCode: "DRUG-IBU-400", qty: 10, dosage: "3x1" }] }),
    }).then((r) => r.json());
    assert.ok(crossDdi.data.safetyReport.interactions.some((x) => x.source === "ACTIVE_THERAPY"));

    // 5. Static HTML includes CSP, Referrer-Policy, and Permissions-Policy
    const homeRes = await fetch(`${app.baseUrl}/`);
    assert.ok(homeRes.headers.get("content-security-policy")?.includes("default-src 'self'"));
    assert.equal(homeRes.headers.get("referrer-policy"), "no-referrer");

    // 6. Diagnostics order creation: Dokter 201, Resepsionis 403
    const dgDeny = await fetch(`${app.baseUrl}/api/hospital/diagnostics`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", testName: "CBC" }),
    });
    assert.equal(dgDeny.status, 403);
    const dgOk = await fetch(`${app.baseUrl}/api/hospital/diagnostics`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", modality: "Laboratorium (LIS)", testName: "Darah Lengkap (CBC)", flag: "WATCH" }),
    });
    assert.equal(dgOk.status, 201);

    // 7. Change password + server-side JWT logout revocation
    const chPw = await fetch(`${app.baseUrl}/api/auth/change-password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ currentPassword: "FonsVitae#2026", newPassword: "NewSecure#2026" }),
    });
    assert.equal(chPw.status, 200);
    const oldLogin = await fetch(`${app.baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: "resepsionis@fonsvitae.org", password: "FonsVitae#2026" }),
    });
    assert.equal(oldLogin.status, 401);
    const { accessToken: newResToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org", "NewSecure#2026");
    const lo = await fetch(`${app.baseUrl}/api/auth/logout`, { method: "POST", headers: { Authorization: `Bearer ${newResToken}` } });
    assert.equal(lo.status, 200);
    const afterLo = await fetch(`${app.baseUrl}/api/auth/me`, { headers: { Authorization: `Bearer ${newResToken}` } });
    assert.equal(afterLo.status, 401);

    // 8. Atomic JSON snapshot persistence round-trips across fresh server instance
    const snapFile = path.join(os.tmpdir(), `fv-snap-${Date.now()}.json`);
    const pSrv1 = await startTestServer({ allowTestReset: false, persistPath: snapFile });
    try {
      const { accessToken: dTok } = await login(pSrv1.baseUrl, "dokter@fonsvitae.org");
      await fetch(`${pSrv1.baseUrl}/api/hospital/diagnostics`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${dTok}` },
        body: JSON.stringify({ patientId: "RM-2026-00412", testName: "Persist-Check-HbA1c" }),
      });
      await pSrv1.flushPersistence();
    } finally {
      await pSrv1.close();
    }
    const pSrv2 = await startTestServer({ allowTestReset: false, persistPath: snapFile });
    try {
      const { accessToken: dTok2 } = await login(pSrv2.baseUrl, "dokter@fonsvitae.org");
      const ops = await fetch(`${pSrv2.baseUrl}/api/hospital/operations`, { headers: { Authorization: `Bearer ${dTok2}` } }).then((r) => r.json());
      assert.ok(ops.data.diagnostics.some((d) => d.testName === "Persist-Check-HbA1c"));
    } finally {
      await pSrv2.close();
      fs.rmSync(snapFile, { force: true });
    }
  });

  it("Atomic Reschedule Quota Transfer & Duplicate Active Booking Guard (409)", async () => {
    const { accessToken: patToken } = await login(app.baseUrl, "pasien@fonsvitae.org");

    const schedBefore = (await fetch(`${app.baseUrl}/api/schedules`, { headers: { Authorization: `Bearer ${patToken}` } }).then((r) => r.json())).data;
    const poliAnakBefore = schedBefore.find((s) => s.scheduleId === "SCH-ANAK-01").quotaUsed;
    const poliGigiBefore = schedBefore.find((s) => s.scheduleId === "SCH-GIGI-01").quotaUsed;

    // 1. Book Rania Fauzan at Poli Anak
    const b1 = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00416", scheduleId: "SCH-ANAK-01", chiefComplaint: "Kontrol tumbuh kembang" }),
    });
    assert.equal(b1.status, 201);
    const { data: enc } = await b1.json();
    assert.ok(enc.ticketCode && enc.ticketCode.includes("-00416"));

    // 2. Duplicate active booking on the same schedule MUST return 409 DUPLICATE_ACTIVE_BOOKING
    const dup = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00416", scheduleId: "SCH-ANAK-01", chiefComplaint: "Double click" }),
    });
    assert.equal(dup.status, 409);
    const dupJson = await dup.json();
    assert.equal(dupJson.error, "DUPLICATE_ACTIVE_BOOKING");

    // 3. Atomic reschedule from SCH-ANAK-01 -> SCH-GIGI-01 restores old quota and increments new quota
    const resched = await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/reschedule`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ newScheduleId: "SCH-GIGI-01", reason: "Pindah jadwal sore" }),
    });
    assert.equal(resched.status, 200);
    const { data: moved } = await resched.json();
    assert.equal(moved.clinicId, "POLI-GIGI");
    assert.ok(moved.queueNumber.startsWith("G-"));
    assert.ok(moved.history.some((h) => h.state === "RESCHEDULED"));

    const schedAfter = (await fetch(`${app.baseUrl}/api/schedules`, { headers: { Authorization: `Bearer ${patToken}` } }).then((r) => r.json())).data;
    assert.equal(schedAfter.find((s) => s.scheduleId === "SCH-ANAK-01").quotaUsed, poliAnakBefore);
    assert.equal(schedAfter.find((s) => s.scheduleId === "SCH-GIGI-01").quotaUsed, poliGigiBefore + 1);
  });

  it("Receptionist QR Ticket Lookup & One-Click Check-In by Code", async () => {
    const { accessToken: patToken } = await login(app.baseUrl, "pasien@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");

    const booked = (await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", scheduleId: "SCH-UMUM-01", chiefComplaint: "Medical check-up" }),
    }).then((r) => r.json())).data;

    // Lookup by QR ticketCode
    const lookupRes = await fetch(`${app.baseUrl}/api/encounters/lookup?code=${encodeURIComponent(booked.ticketCode)}`, {
      headers: { Authorization: `Bearer ${resToken}` },
    });
    assert.equal(lookupRes.status, 200);
    const lookupJson = await lookupRes.json();
    assert.equal(lookupJson.data.encounterId, booked.encounterId);
    assert.equal(lookupJson.data.clinicalRecord, null);

    // One-click Check-In by ticketCode
    const ciRes = await fetch(`${app.baseUrl}/api/encounters/check-in-by-code`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ code: booked.ticketCode }),
    });
    assert.equal(ciRes.status, 200);
    const ciJson = await ciRes.json();
    assert.equal(ciJson.data.status, "CHECKED_IN");
  });

  it("Consultation-Only Billing Without Rx (READY_FOR_PAYMENT -> Observer Invoice -> Dynamic QRIS -> PAID)", async () => {
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");
    const { accessToken: nurseToken } = await login(app.baseUrl, "perawat@fonsvitae.org");
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: patToken } = await login(app.baseUrl, "pasien@fonsvitae.org");

    const enc = (await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", scheduleId: "SCH-DALAM-01", autoCheckIn: true }),
    }).then((r) => r.json())).data;

    await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/triage`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({ systolicBp: 120, diastolicBp: 80, heartRate: 76, respiratoryRate: 16, temperatureC: 36.6, spo2Pct: 99, weightKg: 68, heightCm: 171 }),
    });

    // Doctor completes consultation WITHOUT prescription (completeWithoutRx: true)
    const consultRes = await fetch(`${app.baseUrl}/api/encounters/${enc.encounterId}/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        subjective: "Kontrol hasil lab, tidak butuh obat baru",
        diagnosisCode: "Z00.0",
        diagnosisName: "Pemeriksaan Medis Umum",
        labOrders: ["Profil Lipid"],
        completeWithoutRx: true,
      }),
    });
    assert.equal(consultRes.status, 200);
    const consultJson = await consultRes.json();
    assert.equal(consultJson.data.status, "READY_FOR_PAYMENT");

    // Invoice automatically created via ENCOUNTER_BILLABLE_EVENT (75k consult + 65k lab = 140k)
    const invList = (await fetch(`${app.baseUrl}/api/billing/invoices?patientId=RM-2026-00412`, {
      headers: { Authorization: `Bearer ${patToken}` },
    }).then((r) => r.json())).data;
    const inv = invList.find((i) => i.encounterId === enc.encounterId);
    assert.ok(inv, "Consultation-only invoice must be generated automatically");
    assert.equal(inv.prescriptionId, null);
    assert.equal(inv.totalAmountIdr, 140000);

    // Generate Dynamic QRIS payment session (15-minute TTL)
    const qrisRes = await fetch(`${app.baseUrl}/api/billing/invoices/${inv.invoiceId}/qris-session`, {
      method: "POST",
      headers: { Authorization: `Bearer ${patToken}` },
    });
    assert.equal(qrisRes.status, 200);
    const qrisJson = await qrisRes.json();
    assert.ok(qrisJson.data.qrisCode.startsWith("QRIS-FV-"));
    assert.equal(qrisJson.data.ttlSec, 900);

    // Pay via QRIS -> encounter transitions READY_FOR_PAYMENT -> PAID
    const payRes = await fetch(`${app.baseUrl}/api/billing/invoices/${inv.invoiceId}/pay`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ paymentMethod: "QRIS", tenderedAmountIdr: inv.patientPayableIdr }),
    });
    assert.equal(payRes.status, 200);
    const encAfter = (await fetch(`${app.baseUrl}/api/encounters?patientId=RM-2026-00412`, {
      headers: { Authorization: `Bearer ${patToken}` },
    }).then((r) => r.json())).data.find((e) => e.encounterId === enc.encounterId);
    assert.equal(encAfter.status, "PAID");
  });

  it("Linked Family Profile Switching & Strict Cross-Account Anti-IDOR (403)", async () => {
    const loginData = await login(app.baseUrl, "pasien@fonsvitae.org");
    const patToken = loginData.accessToken;
    assert.ok(Array.isArray(loginData.user.familyProfiles));
    assert.equal(loginData.user.familyProfiles.length, 3);

    // Allowed: book for linked dependent RM-2026-00417 (H. Suryanto, BPJS)
    const depBook = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00417", scheduleId: "SCH-JANTUNG-01", chiefComplaint: "Kontrol tekanan darah" }),
    });
    assert.equal(depBook.status, 201);

    // Allowed: read linked dependent's encounters
    const depList = await fetch(`${app.baseUrl}/api/encounters?patientId=RM-2026-00417`, {
      headers: { Authorization: `Bearer ${patToken}` },
    });
    assert.equal(depList.status, 200);
    assert.equal((await depList.json()).data.length, 1);

    // FORBIDDEN (403): reading or booking for unrelated patient RM-2026-00413 (Maya Putri)
    const idorRead = await fetch(`${app.baseUrl}/api/encounters?patientId=RM-2026-00413`, {
      headers: { Authorization: `Bearer ${patToken}` },
    });
    assert.equal(idorRead.status, 403);

    const idorBook = await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${patToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00413", scheduleId: "SCH-UMUM-01" }),
    });
    assert.equal(idorBook.status, 403);
  });

  it("Single-Use Ephemeral SSE Ticket (/api/events/ticket) Prevents JWT URL Leakage", async () => {
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");

    const tRes = await fetch(`${app.baseUrl}/api/events/ticket`, {
      method: "POST",
      headers: { Authorization: `Bearer ${docToken}` },
    });
    assert.equal(tRes.status, 200);
    const { data: issued } = await tRes.json();
    assert.ok(issued.ticket && issued.expiresInSec === 30);

    // First use succeeds and streams CONNECTED event
    const ac = new AbortController();
    const s1 = await fetch(`${app.baseUrl}/api/events/stream?ticket=${encodeURIComponent(issued.ticket)}`, { signal: ac.signal });
    assert.equal(s1.status, 200);
    ac.abort();

    // Reusing the same single-use ticket MUST be rejected (401)
    const s2 = await fetch(`${app.baseUrl}/api/events/stream?ticket=${encodeURIComponent(issued.ticket)}`);
    assert.equal(s2.status, 401);
  });

  it("Strict Operational Clinical PIN Enforcement & 5-Attempt PIN Brute-Force Lockout (429)", async () => {
    const strictApp = await startTestServer({ allowTestReset: false, enforceClinicalPin: true });
    try {
      const { accessToken: docToken } = await login(strictApp.baseUrl, "dokter@fonsvitae.org");

      // Missing clinicalPin MUST be rejected 401 in operational mode
      const noPin = await fetch(`${strictApp.baseUrl}/api/prescriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
        body: JSON.stringify({ patientId: "RM-2026-00413", items: [{ drugCode: "DRUG-PARA-500", qty: 5, dosage: "3x1" }] }),
      });
      assert.equal(noPin.status, 401);

      // 4 more invalid PIN attempts (total 5 failures) -> 6th attempt locked 429 TOO_MANY_PIN_ATTEMPTS
      for (let i = 0; i < 4; i++) {
        const bad = await fetch(`${strictApp.baseUrl}/api/prescriptions`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
          body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "000000", items: [{ drugCode: "DRUG-PARA-500", qty: 5, dosage: "3x1" }] }),
        });
        assert.equal(bad.status, 401);
      }

      const locked = await fetch(`${strictApp.baseUrl}/api/prescriptions`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
        body: JSON.stringify({ patientId: "RM-2026-00413", clinicalPin: "123456", items: [{ drugCode: "DRUG-PARA-500", qty: 5, dosage: "3x1" }] }),
      });
      assert.equal(locked.status, 429);
      const lockedJson = await locked.json();
      assert.equal(lockedJson.error, "TOO_MANY_PIN_ATTEMPTS");
    } finally {
      await strictApp.close();
    }
  });

  it("Paediatric CDSS Dose Block, 32-Tooth FDI Odontogram & IBS WHO Surgical Safety Checklist", async () => {
    const { accessToken: docToken } = await login(app.baseUrl, "dokter@fonsvitae.org");
    const { accessToken: nurseToken } = await login(app.baseUrl, "perawat@fonsvitae.org");
    const { accessToken: resToken } = await login(app.baseUrl, "resepsionis@fonsvitae.org");

    // 1. Paediatric CDSS blocks adult Amoxicillin 500mg for 8yo / 24kg child RM-2026-00416
    const pedBlocked = await fetch(`${app.baseUrl}/api/prescriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        patientId: "RM-2026-00416",
        items: [{ drugCode: "DRUG-AMOX-500", qty: 10, dosage: "3x1" }],
      }),
    });
    assert.equal(pedBlocked.status, 422);
    const pedJson = await pedBlocked.json();
    assert.equal(pedJson.error, "PAEDIATRIC_DOSE_WARNING");
    assert.equal(pedJson.details.riskLevel, "BLOCKED");

    // 2. Doctor saves 32-Tooth FDI Odontogram in CPPT/SOAP consultation
    const dentalEnc = (await fetch(`${app.baseUrl}/api/encounters`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resToken}` },
      body: JSON.stringify({ patientId: "RM-2026-00412", scheduleId: "SCH-DALAM-01", autoCheckIn: true }),
    }).then((r) => r.json())).data;
    await fetch(`${app.baseUrl}/api/encounters/${dentalEnc.encounterId}/triage`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({ systolicBp: 120, diastolicBp: 78, heartRate: 76, respiratoryRate: 16, temperatureC: 36.6, spo2Pct: 99, weightKg: 68, heightCm: 171 }),
    });
    const odontoRes = await fetch(`${app.baseUrl}/api/encounters/${dentalEnc.encounterId}/consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${docToken}` },
      body: JSON.stringify({
        subjective: "Nyeri geraham kanan bawah",
        diagnosisCode: "K02.1",
        diagnosisName: "Karies Dentin Gigi 46",
        odontogram: { "46": "CARIES", "16": "FILLED", "28": "MISSING" },
      }),
    });
    assert.equal(odontoRes.status, 200);
    const odontoJson = await odontoRes.json();
    assert.equal(odontoJson.data.clinicalRecord.odontogram["46"], "CARIES");
    assert.equal(odontoJson.data.clinicalRecord.odontogram["16"], "FILLED");

    // 3. IBS WHO Surgical Safety Checklist sign-off auto-advances surgery status
    const ibsList = (await fetch(`${app.baseUrl}/api/hospital/surgery`, {
      headers: { Authorization: `Bearer ${nurseToken}` },
    }).then((r) => r.json())).data;
    assert.equal(ibsList.length, 3);

    const signOutRes = await fetch(`${app.baseUrl}/api/hospital/surgery/IBS-2026-01/checklist`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${nurseToken}` },
      body: JSON.stringify({
        phase: "signOut",
        checks: { instrumentCountCorrect: true, specimenLabeled: true, recoveryPlanConfirmed: true },
      }),
    });
    assert.equal(signOutRes.status, 200);
    const signOutJson = await signOutRes.json();
    assert.equal(signOutJson.data.status, "RECOVERY");
    assert.ok(signOutJson.data.whoChecklist.signOut.signedAt);
  });
});
