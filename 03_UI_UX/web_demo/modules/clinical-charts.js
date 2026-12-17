export function buildLuminousDonutSvg(segments, total) {
  const active = segments.filter((s) => s.pct > 0);
  const gap = active.length > 1 ? 2.2 : 0;
  let cursor = 0;
  const arcs = active.map((seg) => {
    const drawLen = Math.max(2, seg.pct - gap);
    const offset = 25 - cursor;
    cursor += seg.pct;
    return `<circle cx="18" cy="18" r="15.2" fill="none" stroke="${seg.color}" stroke-width="3.9" stroke-linecap="butt" stroke-dasharray="${drawLen.toFixed(2)} ${(100 - drawLen).toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"></circle>`;
  });
  return `
    <svg width="136" height="136" viewBox="0 0 36 36" aria-label="Donut komposisi penjamin">
      <circle cx="18" cy="18" r="15.2" fill="none" stroke="#F1ECEA" stroke-width="3.9"></circle>
      ${arcs.join("")}
      <text x="18" y="17.8" text-anchor="middle" font-size="6.2" font-weight="800" fill="#181516">${total}</text>
      <text x="18" y="22.1" text-anchor="middle" font-size="2.35" font-weight="700" fill="#665E61">KUNJUNGAN</text>
    </svg>
  `;
}

export function buildAppleHealthChartSvg(lab, { labHorizon = "Semua", esc = (s) => String(s) } = {}) {
  const W = 500;
  const H = 172;
  const padL = 16;
  const padR = 46;
  const padT = 18;
  const padB = 30;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yOf = (v) => padT + ((lab.max - v) / (lab.max - lab.min)) * plotH;
  const normTop = yOf(lab.normHigh);
  const normBot = yOf(lab.normLow);
  const normH = Math.max(8, normBot - normTop);

  const sliceCount = labHorizon === "6B" ? 3 : labHorizon === "1T" ? 5 : lab.points.length;
  const visiblePoints = lab.points.slice(-sliceCount);
  const pts = visiblePoints.map((p, idx) => ({
    ...p,
    x: padL + (idx / Math.max(1, visiblePoints.length - 1)) * plotW,
    y: yOf(p.val),
  }));

  const pathD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaD = `${pathD} L${pts[pts.length - 1].x.toFixed(1)},${(padT + plotH).toFixed(1)} L${pts[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;
  const ticks = [lab.max, lab.normHigh, lab.normLow, lab.min];
  const bandLabel = lab.refLabel ? `Rentang ${lab.refLabel}` : "Rentang Optimal";

  return `
    <svg viewBox="0 0 ${W} ${H}" width="100%" height="172" style="display:block" aria-label="Grafik tren ${esc(lab.name)}">
      <defs>
        <linearGradient id="ahTrendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6B0F22" stop-opacity="0.16"/>
          <stop offset="100%" stop-color="#6B0F22" stop-opacity="0.01"/>
        </linearGradient>
      </defs>

      <rect x="${padL}" y="${normTop.toFixed(1)}" width="${plotW}" height="${normH.toFixed(1)}" rx="6" fill="rgba(20, 83, 45, 0.08)"/>
      <text x="${padL + 8}" y="${(normTop + 13).toFixed(1)}" font-size="10" font-weight="700" fill="#14532D" opacity="0.9">${esc(bandLabel)}</text>

      ${ticks.map((tk) => {
        const y = yOf(tk).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${padL + plotW}" y2="${y}" stroke="#EAE4E6" stroke-width="1" stroke-dasharray="3 3"/>
          <text x="${padL + plotW + 8}" y="${(Number(y) + 3.5).toFixed(1)}" font-size="10.5" fill="#665E61" font-variant-numeric="tabular-nums">${tk}</text>
        `;
      }).join("")}

      <path d="${areaD}" fill="url(#ahTrendFill)"/>
      <path d="${pathD}" fill="none" stroke="#6B0F22" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

      ${pts.map((p, idx) => {
        const isLast = idx === pts.length - 1;
        return `
          ${isLast ? `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9" fill="rgba(107, 15, 34, 0.14)"/>` : ""}
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${isLast ? 5 : 4}" fill="${isLast ? "#6B0F22" : "#FFFFFF"}" stroke="#6B0F22" stroke-width="2.2"/>
          <text x="${p.x.toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="${isLast ? "800" : "600"}" fill="${isLast ? "#6B0F22" : "#5C5456"}">${p.val}</text>
          <text x="${p.x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10.5" font-weight="${isLast ? "700" : "500"}" fill="${isLast ? "#181516" : "#665E61"}">${esc(p.label)}</text>
        `;
      }).join("")}
    </svg>
  `;
}
