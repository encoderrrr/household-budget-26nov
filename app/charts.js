// Charts drawn by the site's own SVG code — no libraries, no network.
// Every chart takes plain numbers and returns an SVG string.

// Donut of spending by category. Slices with no spending are left out.
export function donutChart(slices, size = 260) {
  const total = slices.reduce((s, x) => s + x.value, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - 14;
  const inner = r * 0.62;
  if (total <= 0) {
    return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="No spending yet"><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e5e0d8" stroke-width="26"/><text x="${cx}" y="${cy}" text-anchor="middle" font-size="15" fill="#6b7280">No spending yet</text></svg>`;
  }
  let angle = -Math.PI / 2;
  const parts = [];
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const ix1 = cx + inner * Math.cos(a1);
    const iy1 = cy + inner * Math.sin(a1);
    const ix0 = cx + inner * Math.cos(a0);
    const iy0 = cy + inner * Math.sin(a0);
    parts.push(
      `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${ix1.toFixed(1)} ${iy1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${ix0.toFixed(1)} ${iy0.toFixed(1)} Z" fill="${s.color}"><title>${s.label}: $${s.value.toFixed(0)} (${(frac * 100).toFixed(1)}%)</title></path>`,
    );
    angle = a1;
  }
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category">${parts.join('')}
  <text x="${cx}" y="${cy - 6}" text-anchor="middle" font-size="26" font-weight="700" fill="#1f2937">$${Math.round(total).toLocaleString('en-US')}</text>
  <text x="${cx}" y="${cy + 16}" text-anchor="middle" font-size="13" fill="#6b7280">spent in November</text></svg>`;
}

// Grouped bars: income vs spending for each month in `rows`.
export function incomeBars(rows, width = 640, height = 260) {
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.spent))) * 1.08;
  const padL = 52;
  const padB = 26;
  const padT = 12;
  const plotW = width - padL - 12;
  const plotH = height - padT - padB;
  const slot = plotW / rows.length;
  const bw = Math.min(30, slot * 0.32);
  const y = (v) => padT + plotH - (v / max) * plotH;
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gv = Math.round(max * f);
    const gy = y(gv);
    return `<line x1="${padL}" y1="${gy}" x2="${width - 12}" y2="${gy}" stroke="#e5e0d8"/><text x="${padL - 8}" y="${gy + 4}" text-anchor="end" font-size="11" fill="#6b7280">$${gv.toLocaleString('en-US')}</text>`;
  }).join('');
  const bars = rows.map((r, i) => {
    const x = padL + i * slot + slot / 2;
    return `<rect x="${(x - bw - 3).toFixed(1)}" y="${y(r.income).toFixed(1)}" width="${bw}" height="${(padT + plotH - y(r.income)).toFixed(1)}" rx="3" fill="#1f5c46"><title>${r.month} income $${r.income.toLocaleString('en-US')}</title></rect>
    <rect x="${(x + 3).toFixed(1)}" y="${y(r.spent).toFixed(1)}" width="${bw}" height="${(padT + plotH - y(r.spent)).toFixed(1)}" rx="3" fill="#d9a441"><title>${r.month} spending $${r.spent.toLocaleString('en-US')}</title></rect>
    <text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#374151">${r.month.replace(' 2026', '')}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Income versus spending by month">${grid}${bars}
  <line x1="${padL}" y1="${padT + plotH}" x2="${width - 12}" y2="${padT + plotH}" stroke="#9ca3af"/></svg>`;
}

// One horizontal bar: actual spending against the category budget.
export function budgetBar(spent, budget, color) {
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  const w = Math.min(100, pct);
  const over = pct > 100;
  return `<div class="bar-track" role="img" aria-label="$${spent.toFixed(0)} of $${budget.toFixed(0)} budgeted">
    <div class="bar-fill ${over ? 'over' : ''}" style="width:${w.toFixed(1)}%;background:${over ? '#b8455e' : color}"></div>
  </div>
  <span class="bar-pct ${over ? 'over-text' : ''}">${pct.toFixed(0)}%</span>`;
}

// Thin progress bar for a savings goal.
export function goalBar(saved, target) {
  const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
  return `<div class="bar-track goal-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:#d9a441"></div></div>`;
}
