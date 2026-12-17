export const TOOTH_CONDITIONS = [
  { id: "NORMAL", label: "Sehat", short: "S", bg: "#FFFFFF", fg: "#181516", border: "#D5CCCE" },
  { id: "CARIES", label: "Karies", short: "K", bg: "#FEF2F2", fg: "#991B1B", border: "#DC2626" },
  { id: "FILLED", label: "Tambalan", short: "T", bg: "#EFF6FF", fg: "#1D4ED8", border: "#2563EB" },
  { id: "CROWN", label: "Mahkota / PSA", short: "M", bg: "#FEF3C7", fg: "#7D5611", border: "#B45309" },
  { id: "MISSING", label: "Hilang / Cabut", short: "X", bg: "#F3F4F6", fg: "#4B5563", border: "#6B7280" },
];

const UPPER_TEETH = ["18", "17", "16", "15", "14", "13", "12", "11", "21", "22", "23", "24", "25", "26", "27", "28"];
const LOWER_TEETH = ["48", "47", "46", "45", "44", "43", "42", "41", "31", "32", "33", "34", "35", "36", "37", "38"];

export function cycleToothCondition(current) {
  const idx = TOOTH_CONDITIONS.findIndex((c) => c.id === (current || "NORMAL"));
  return TOOTH_CONDITIONS[(idx + 1) % TOOTH_CONDITIONS.length].id;
}

export function summarizeOdontogram(map = {}) {
  const entries = Object.entries(map || {}).filter(([, cond]) => cond && cond !== "NORMAL");
  if (entries.length === 0) return "Seluruh 32 gigi dalam batas normal";
  return entries
    .map(([tooth, cond]) => {
      const meta = TOOTH_CONDITIONS.find((c) => c.id === cond);
      return `Gigi ${tooth}: ${meta ? meta.label : cond}`;
    })
    .join(" · ");
}

function toothCellHtml(tooth, condId, editable) {
  const meta = TOOTH_CONDITIONS.find((c) => c.id === (condId || "NORMAL")) || TOOTH_CONDITIONS[0];
  const isMarked = meta.id !== "NORMAL";
  return `
    <button
      type="button"
      class="odonto-tooth ${isMarked ? "is-marked" : ""}"
      data-tooth="${tooth}"
      data-cond="${meta.id}"
      ${editable ? "" : "disabled"}
      style="background:${meta.bg};color:${meta.fg};border-color:${meta.border}"
      title="Gigi ${tooth} (${meta.label}) - klik untuk ubah kondisi"
      aria-label="Gigi ${tooth} kondisi ${meta.label}"
    >
      <span class="odonto-num">${tooth}</span>
      <span class="odonto-code">${isMarked ? meta.short : "·"}</span>
    </button>
  `;
}

export function renderOdontogramHtml(odontogramMap = {}, { editable = true } = {}) {
  const map = odontogramMap || {};
  return `
    <div class="odonto-card">
      <div class="odonto-head">
        <div>
          <strong class="odonto-title">Odontogram Digital 32 Gigi (Notasi FDI)</strong>
          <span class="field-hint">${editable ? "Ketuk setiap nomor gigi untuk mengubah status (Sehat, Karies, Tambalan, Mahkota, Hilang)." : "Peta kondisi gigi tercatat pada rekam medis."}</span>
        </div>
      </div>
      <div class="odonto-legend">
        ${TOOTH_CONDITIONS.map((c) => `
          <span class="odonto-legend-pill" style="background:${c.bg};color:${c.fg};border-color:${c.border}">
            <strong>${c.short}</strong> ${c.label}
          </span>
        `).join("")}
      </div>
      <div class="odonto-arch-label">Rahang Atas (Kuadran 1 Kanan | Kuadran 2 Kiri)</div>
      <div class="odonto-row">
        ${UPPER_TEETH.map((t, i) => `${i === 8 ? '<span class="odonto-midline" aria-hidden="true"></span>' : ""}${toothCellHtml(t, map[t], editable)}`).join("")}
      </div>
      <div class="odonto-arch-label" style="margin-top:8px">Rahang Bawah (Kuadran 4 Kanan | Kuadran 3 Kiri)</div>
      <div class="odonto-row">
        ${LOWER_TEETH.map((t, i) => `${i === 8 ? '<span class="odonto-midline" aria-hidden="true"></span>' : ""}${toothCellHtml(t, map[t], editable)}`).join("")}
      </div>
      <p class="odonto-summary">${summarizeOdontogram(map)}</p>
    </div>
  `;
}
