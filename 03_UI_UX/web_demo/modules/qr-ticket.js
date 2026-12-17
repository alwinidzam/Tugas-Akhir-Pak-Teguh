export function guillocheOverlaySvg(uid) {
  const gradId = `fvGuillocheFade-${uid}`;
  const paths = [];
  for (let i = 0; i < 20; i += 1) {
    const x0 = (183 - i * 4.2).toFixed(1);
    const c1x = (207 - i * 1.4).toFixed(1);
    const c1y = (150 - i * 4.0).toFixed(1);
    const c2x = (279 - i * 4.0).toFixed(1);
    const c2y = (168 - i * 5.2).toFixed(1);
    const mx = (305 - i * 2.6).toFixed(1);
    const my = (72 - i * 4.0).toFixed(1);
    const s2x = (367 - i * 2.6).toFixed(1);
    const s2y = (-5 - i * 1.3).toFixed(1);
    const ey = (-24 + i * 1.3).toFixed(1);
    paths.push(`<path d="M${x0} 173 C${c1x} ${c1y} ${c2x} ${c2y} ${mx} ${my} S${s2x} ${s2y} 390 ${ey}"/>`);
  }
  const crossPaths = [];
  for (let i = 0; i < 14; i += 1) {
    const x0 = (344 - i * 5.4).toFixed(1);
    const c1x = (266 - i * 2.6).toFixed(1);
    const c1y = (123 + i * 4.0).toFixed(1);
    const c2x = (294 + i * 2.6).toFixed(1);
    const c2y = (18 + i * 5.4).toFixed(1);
    const ey = (-12 + i * 4.0).toFixed(1);
    crossPaths.push(`<path d="M${x0} 166 C${c1x} ${c1y} ${c2x} ${c2y} 361 ${ey}"/>`);
  }
  return `
    <svg class="tactile-guilloche" viewBox="0 0 342 158" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#FFD2DD" stop-opacity="0"/>
          <stop offset="50%" stop-color="#FFD2DD" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#FFD2DD" stop-opacity="0.42"/>
        </linearGradient>
      </defs>
      <g stroke="url(#${gradId})" stroke-width="0.65">${paths.join("")}</g>
      <g stroke="#F7C0D1" stroke-width="0.55" opacity="0.22">${crossPaths.join("")}</g>
    </svg>
  `;
}

// ISO/IEC 18004 QR Code Encoder (Byte Mode, Error Correction Level H)
const QR_GF_EXP = new Uint8Array(512);
const QR_GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    QR_GF_EXP[i] = x;
    QR_GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) QR_GF_EXP[i] = QR_GF_EXP[i - 255];
})();

function qrGfMul(a, b) {
  return a === 0 || b === 0 ? 0 : QR_GF_EXP[QR_GF_LOG[a] + QR_GF_LOG[b]];
}

function qrRsGenPoly(ecCount) {
  let poly = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const root = QR_GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= qrGfMul(poly[j], root);
    }
    poly = next;
  }
  return poly;
}

function qrRsEncode(data, ecCount) {
  const gen = qrRsGenPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i += 1) {
    const factor = res[i];
    if (factor === 0) continue;
    for (let j = 0; j < gen.length; j += 1) res[i + j] ^= qrGfMul(gen[j], factor);
  }
  return res.slice(data.length);
}

const QR_EC_H_SPECS = [
  { ver: 2, size: 25, align: [6, 18], blocks: [{ count: 1, total: 44, data: 16 }] },
  { ver: 3, size: 29, align: [6, 22], blocks: [{ count: 2, total: 35, data: 13 }] },
  { ver: 4, size: 33, align: [6, 26], blocks: [{ count: 4, total: 25, data: 9 }] },
  { ver: 5, size: 37, align: [6, 30], blocks: [{ count: 2, total: 33, data: 11 }, { count: 2, total: 34, data: 12 }] },
];

export function encodeQrMatrixH(text) {
  const bytes = new TextEncoder().encode(String(text || "FONS-VITAE"));
  const spec = QR_EC_H_SPECS.find((s) => {
    const totalData = s.blocks.reduce((sum, b) => sum + b.count * b.data, 0);
    return Math.floor((totalData * 8 - 12) / 8) >= bytes.length;
  }) || QR_EC_H_SPECS[QR_EC_H_SPECS.length - 1];

  const totalData = spec.blocks.reduce((sum, b) => sum + b.count * b.data, 0);
  const maxByteLen = Math.floor((totalData * 8 - 12) / 8);
  const payload = bytes.slice(0, maxByteLen);

  const bits = [];
  const pushBits = (val, n) => {
    for (let i = n - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (const b of payload) pushBits(b, 8);
  const maxBits = totalData * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i += 1) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  let padByte = 0xec;
  while (bits.length < maxBits) {
    pushBits(padByte, 8);
    padByte = padByte === 0xec ? 0x11 : 0xec;
  }

  const dataBytes = new Uint8Array(totalData);
  for (let i = 0; i < totalData; i += 1) {
    let v = 0;
    for (let b = 0; b < 8; b += 1) v = (v << 1) | bits[i * 8 + b];
    dataBytes[i] = v;
  }

  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (const grp of spec.blocks) {
    for (let c = 0; c < grp.count; c += 1) {
      const slice = dataBytes.slice(offset, offset + grp.data);
      offset += grp.data;
      dataBlocks.push(slice);
      eccBlocks.push(qrRsEncode(slice, grp.total - grp.data));
    }
  }
  const codewords = [];
  const maxD = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxD; i += 1) for (const b of dataBlocks) if (i < b.length) codewords.push(b[i]);
  const maxE = Math.max(...eccBlocks.map((b) => b.length));
  for (let i = 0; i < maxE; i += 1) for (const b of eccBlocks) if (i < b.length) codewords.push(b[i]);

  const N = spec.size;
  const grid = Array.from({ length: N }, () => new Int8Array(N));
  const isFunc = Array.from({ length: N }, () => new Uint8Array(N));
  const setFunc = (r, c, dark) => {
    if (r >= 0 && r < N && c >= 0 && c < N) {
      grid[r][c] = dark ? 1 : 0;
      isFunc[r][c] = 1;
    }
  };

  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const dark =
          dr >= 0 &&
          dr <= 6 &&
          dc >= 0 &&
          dc <= 6 &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(r0 + dr, c0 + dc, dark);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  const ac = spec.align[1];
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      setFunc(ac + dr, ac + dc, Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0));
    }
  }

  for (let i = 8; i < N - 8; i += 1) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }
  setFunc(4 * spec.ver + 9, 8, true);

  for (let i = 0; i <= 8; i += 1) {
    if (!isFunc[8][i]) isFunc[8][i] = 1;
    if (!isFunc[i][8]) isFunc[i][8] = 1;
  }
  for (let i = N - 8; i < N; i += 1) {
    isFunc[8][i] = 1;
    isFunc[i][8] = 1;
  }

  const allBits = [];
  for (const cw of codewords) for (let b = 7; b >= 0; b -= 1) allBits.push((cw >>> b) & 1);
  for (let i = 0; i < 7; i += 1) allBits.push(0);

  let bitIdx = 0;
  let upward = true;
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < N; step += 1) {
      const r = upward ? N - 1 - step : step;
      for (const c of [right, right - 1]) {
        if (!isFunc[r][c]) {
          grid[r][c] = bitIdx < allBits.length ? allBits[bitIdx] : 0;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];
  const calcPenalty = (m) => {
    let score = 0;
    for (let r = 0; r < N; r += 1) {
      let runC = 1;
      for (let c = 1; c < N; c += 1) {
        if (m[r][c] === m[r][c - 1]) runC += 1;
        else { if (runC >= 5) score += 3 + (runC - 5); runC = 1; }
      }
      if (runC >= 5) score += 3 + (runC - 5);
    }
    for (let c = 0; c < N; c += 1) {
      let runR = 1;
      for (let r = 1; r < N; r += 1) {
        if (m[r][c] === m[r - 1][c]) runR += 1;
        else { if (runR >= 5) score += 3 + (runR - 5); runR = 1; }
      }
      if (runR >= 5) score += 3 + (runR - 5);
    }
    for (let r = 0; r < N - 1; r += 1) {
      for (let c = 0; c < N - 1; c += 1) {
        const v = m[r][c];
        if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
      }
    }
    return score;
  };

  let bestMask = 0;
  let bestScore = Infinity;
  let bestMatrix = null;
  for (let mask = 0; mask < 8; mask += 1) {
    const cand = grid.map((row, r) => row.map((v, c) => (isFunc[r][c] ? v : v ^ (maskFns[mask](r, c) ? 1 : 0))));
    const sc = calcPenalty(cand);
    if (sc < bestScore) {
      bestScore = sc;
      bestMask = mask;
      bestMatrix = cand;
    }
  }

  const fmtData = (2 << 3) | bestMask;
  let rem = fmtData << 10;
  for (let i = 14; i >= 10; i -= 1) if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
  const fmtBits = ((fmtData << 10) | rem) ^ 0x5412;
  for (let i = 0; i < 15; i += 1) {
    const bit = (fmtBits >>> i) & 1;
    if (i < 6) bestMatrix[i][8] = bit;
    else if (i < 8) bestMatrix[i + 1][8] = bit;
    else if (i === 8) bestMatrix[8][7] = bit;
    else bestMatrix[8][14 - i] = bit;
    if (i < 8) bestMatrix[8][N - 1 - i] = bit;
    else bestMatrix[N - 15 + i][8] = bit;
  }

  return bestMatrix;
}

/**
 * Custom Fons Vitae Branded QR Code (EC-H):
 * Burgundy gradient data modules, gold inner finder eyes, and a BORDERLESS quiet-zone center
 * featuring the original transparent Fons Vitae emblem PNG (ZERO circular border or gold ring).
 */
export function brandedQrSvg(codeText, opts = {}, esc = (s) => String(s)) {
  const matrix = encodeQrMatrixH(codeText);
  const N = matrix.length;
  const pad = 1.5;
  const total = N + pad * 2;
  const uid = `${opts.idPrefix || "fvqr"}-${Math.random().toString(36).slice(2, 7)}`;
  const showLogo = opts.showLogo !== false;
  const center = N / 2;
  const clearHalf = showLogo ? Math.min(3.1, N * 0.115) : 0;

  const isFinderArea = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= N - 7) || (r >= N - 7 && c < 7);

  const rects = [];
  for (let r = 0; r < N; r += 1) {
    for (let c = 0; c < N; c += 1) {
      if (!matrix[r][c] || isFinderArea(r, c)) continue;
      if (showLogo) {
        const dx = Math.abs(c + 0.5 - center);
        const dy = Math.abs(r + 0.5 - center);
        if (dx < clearHalf && dy < clearHalf) continue;
      }
      rects.push(`<rect x="${(pad + c + 0.04).toFixed(2)}" y="${(pad + r + 0.04).toFixed(2)}" width="0.92" height="0.92" rx="0.16"/>`);
    }
  }

  const finderEye = (x, y) => `
    <g>
      <path fill="#6B0F22" fill-rule="evenodd" d="M${x + 1.4},${y}h4.2A1.4,1.4 0 0 1 ${x + 7},${y + 1.4}v4.2A1.4,1.4 0 0 1 ${x + 5.6},${y + 7}h-4.2A1.4,1.4 0 0 1 ${x},${y + 5.6}v-4.2A1.4,1.4 0 0 1 ${x + 1.4},${y}zM${x + 1.75},${y + 1}a0.75,0.75 0 0 0 -0.75,0.75v3.5c0,0.41.34,0.75,0.75,0.75h3.5c0.41,0,0.75-0.34,0.75-0.75v-3.5a0.75,0.75 0 0 0 -0.75-0.75z"/>
      <rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.85" fill="#7D5611"/>
    </g>
  `;

  const cx = pad + center;
  const cy = pad + center;
  const padSize = clearHalf * 2.05;
  const imgSize = clearHalf * 1.82;

  return `
    <svg class="fv-branded-qr" viewBox="0 0 ${total} ${total}" width="100%" height="100%" shape-rendering="geometricPrecision" role="img" aria-label="${esc(opts.ariaLabel || `QR ${codeText}`)}">
      <defs>
        <linearGradient id="${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#5E0E2A"/>
          <stop offset="55%" stop-color="#6B0F22"/>
          <stop offset="100%" stop-color="#3E0A16"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="${total}" height="${total}" rx="1.6" fill="#FFFDFC"/>
      <g fill="url(#${uid})">${rects.join("")}</g>
      ${finderEye(pad, pad)}
      ${finderEye(pad + N - 7, pad)}
      ${finderEye(pad, pad + N - 7)}
      ${showLogo ? `
        <g>
          <rect x="${(cx - padSize / 2).toFixed(2)}" y="${(cy - padSize / 2).toFixed(2)}" width="${padSize.toFixed(2)}" height="${padSize.toFixed(2)}" rx="1.2" fill="#FFFDFC"/>
          <image href="./assets/fons-vitae-emblem.png" x="${(cx - imgSize / 2).toFixed(2)}" y="${(cy - imgSize / 2).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid meet"/>
        </g>
      ` : ""}
    </svg>
  `;
}

export function formatTicketVisitMeta(enc, { lang = "id", clinics = [], schedules = [] } = {}) {
  const clinic =
    clinics.find((c) => c.id === enc?.clinicId) ||
    clinics.find((c) => (enc?.clinicName || "").toLowerCase().includes(c.name.replace("Poli ", "").toLowerCase())) ||
    null;
  const dt = enc?.createdAt ? new Date(enc.createdAt) : new Date();
  const safeDate = Number.isNaN(dt.getTime()) ? new Date() : dt;
  const isEn = lang === "en";
  const dateLabel = safeDate.toLocaleDateString(isEn ? "en-US" : "id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const sched = schedules.find((s) => s.scheduleId === enc?.scheduleId || s.clinicId === enc?.clinicId);
  const sessionRaw = sched?.session || clinic?.session || "08.00 - 12.00 WIB";
  const timeMatch = sessionRaw.match(/(\d{2}[:.]\d{2})/);
  const heroTime = timeMatch ? `${timeMatch[1].replace(":", ".")} WIB` : sessionRaw;
  const room = clinic?.room || "Gedung Utama · Lantai 2";
  const refCode =
    enc?.ticketCode ||
    `${String(enc?.queueNumber || "A-000").replace(/[^A-Z0-9]/gi, "")}-${String(enc?.patientId || enc?.encounterId || "001").slice(-5).toUpperCase()}`;
  return { clinic, dateLabel, heroTime, room, refCode, startDt: safeDate };
}

export function renderTactileTicketHtml(enc, fam, { lang = "id", clinics = [], schedules = [], esc = (s) => String(s), getInitials = () => "FV" } = {}) {
  const isEn = lang === "en";
  const meta = formatTicketVisitMeta(enc, { lang, clinics, schedules });
  const statusMap = {
    BOOKED: isEn ? "Booked" : "Terjadwal",
    CHECKED_IN: isEn ? "Checked In" : "Sudah Check-In",
    TRIAGE_DONE: isEn ? "Ready for Doctor" : "Siap Dokter",
    IN_CONSULTATION: isEn ? "In Consultation" : "Sedang Diperiksa",
    READY_FOR_PAYMENT: isEn ? "Ready for Cashier" : "Siap Kasir",
    PHARMACY_REVIEW: isEn ? "Pharmacy Queue" : "Antrean Farmasi",
    DISPENSED: isEn ? "Completed" : "Obat Diserahkan",
    PAID: isEn ? "Paid" : "Lunas",
    CANCELLED: isEn ? "Cancelled" : "Dibatalkan",
  };
  const statusTxt = statusMap[enc.status] || enc.status;
  return `
    <div class="tactile-pass-wrap">
      <div class="tactile-pass" aria-label="${esc(isEn ? "Digital Queue Ticket" : "Tiket Kunjungan Digital")} ${esc(enc.queueNumber)}">
        ${guillocheOverlaySvg("modal")}
        <div class="tactile-pass-band">
          <div class="tactile-pass-brand">
            <img class="tactile-brand-crest" src="./assets/fons-vitae-emblem.png" alt="Fons Vitae Foundation" width="60" height="60" />
            <span class="tactile-wordmark">FONS VITAE</span>
          </div>
          <div class="tactile-pass-date-row">
            <p class="tactile-pass-date">${esc(meta.dateLabel)}</p>
            <span class="tactile-status-pill">${esc(statusTxt)}</span>
          </div>
          <div class="tactile-pass-hero">
            <span class="tactile-hero-num">${esc(enc.queueNumber)}</span>
            <span class="tactile-hero-time">${esc(meta.heroTime)}</span>
          </div>
        </div>

        <div class="tactile-pass-mid">
          <div class="tactile-doc-row">
            <div class="tactile-doc-avatar" aria-hidden="true">${esc(getInitials(enc.doctorName))}</div>
            <div class="tactile-row-text">
              <strong>${esc(enc.doctorName)}</strong>
              <span>${esc(enc.clinicName)} · ${esc(enc.patientName || fam.displayName)} (${esc(enc.payerType || "UMUM")})</span>
            </div>
          </div>
          <div class="tactile-loc-row">
            <span class="tactile-pin-box" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s-7-5.7-7-11a7 7 0 1 1 14 0c0 5.3-7 11-7 11z"/><circle cx="12" cy="11" r="2.5"/></svg>
            </span>
            <div class="tactile-row-text">
              <strong>Fons Vitae Foundation</strong>
              <span>${esc(meta.room)} · ${esc(enc.patientId || fam.displayRm)}</span>
            </div>
          </div>
        </div>

        <div class="tactile-pass-seam" aria-hidden="true"><span class="tactile-pass-perf"></span></div>

        <div class="tactile-pass-stub">
          <div class="tactile-scan-well" aria-label="QR Check-In ${esc(meta.refCode)}">
            ${brandedQrSvg(meta.refCode, { idPrefix: "ticketqr", ariaLabel: `QR Check-In ${meta.refCode}` }, esc)}
          </div>
          <span class="tactile-ref-code">${esc(meta.refCode)}</span>
        </div>
      </div>
    </div>
  `;
}

export function downloadTicketIcs(enc, meta, { lang = "id", showToast = () => {} } = {}) {
  const pad = (n) => String(n).padStart(2, "0");
  const d = meta.startDt;
  const stamp = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T090000Z`;
  const endStamp = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T093000Z`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fons Vitae Foundation//SIMRS//ID",
    "BEGIN:VEVENT",
    `UID:${enc.encounterId}@fonsvitae.org`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${stamp}`,
    `DTEND:${endStamp}`,
    `SUMMARY:Antrean ${enc.queueNumber} - ${enc.clinicName} (${enc.doctorName})`,
    `LOCATION:Fons Vitae Foundation, ${meta.room}`,
    `DESCRIPTION:Kode Tiket ${meta.refCode}. Tunjukkan tiket ini saat daftar ulang.`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([lines], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Tiket-${String(enc.queueNumber || "FV").replace(/[^A-Z0-9-]/gi, "")}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(lang === "en" ? "Calendar File Saved" : "Tersimpan ke Kalender", `${enc.queueNumber} · ${enc.clinicName}`);
}
