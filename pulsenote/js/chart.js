function breakEvenSVG(p, r) {
  const fixed = Math.max(0, Number(p.fixed) || 0);
  const variable = Math.max(0, Number(p.variable) || 0);
  const volume = Math.max(0, Number(p.volume) || 0);
  const net = Math.max(0, Number(r.net) || 0);
  const exact = Number.isFinite(r.exact) && r.exact >= 0 ? r.exact : null;

  const maxX = Math.ceil(Math.max(volume, exact !== null ? exact * 1.45 : 0, 100));
  const maxY = Math.max(net * maxX, fixed + variable * maxX, 1);

  const x = (u) => 68 + (u / maxX) * 512;
  const y = (v) => 305 - (v / maxY) * 280;

  const line = (from, to, color, dash = "") =>
    `<line x1="${x(0)}" y1="${y(from)}" x2="${x(maxX)}" y2="${y(to)}" stroke="${color}" stroke-width="4" stroke-dasharray="${dash}"/>`;
  const text = (tx, ty, anchor, label, weight = "400") =>
    `<text x="${tx}" y="${ty}" text-anchor="${anchor}" font-size="14" font-weight="${weight}" fill="#101A4A">${label}</text>`;
  const k = (v) => v >= 1000 ? "$" + (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + "k" : "$" + Math.round(v);

  let out = `<path d="M68 25V305H580" fill="none" stroke="#101A4A" stroke-width="2"/>`
    + line(fixed, fixed, "#101A4A", "8 6")
    + line(0, variable * maxX, "#C4005A", "2 5")
    + line(fixed, fixed + variable * maxX, "#FF5A1F")
    + line(0, net * maxX, "#1F3BD6")
    + text(60, 31, "end", k(maxY))
    + text(60, 170, "end", k(maxY / 2))
    + text(60, 305, "end", "$0")
    + text(580, 328, "end", maxX.toLocaleString("en-US") + " units");

  if (exact !== null) {
    const bx = Math.min(575, Math.max(75, x(exact)));
    const by = y(net * exact);
    const labelX = Math.min(520, Math.max(120, bx));
    const anchor = bx < 130 ? "start" : bx > 510 ? "end" : "middle";
    const unitLabel = r.units != null ? r.units.toLocaleString("en-US") : Math.ceil(exact).toLocaleString("en-US");

    out += `<path d="M${x(exact)} ${by}V305" stroke="#101A4A" stroke-dasharray="4 4"/>`
      + `<circle cx="${x(exact)}" cy="${by}" r="8" fill="#D7F205" stroke="#101A4A" stroke-width="3"/>`
      + text(labelX, 350, anchor, `Break-even: ${unitLabel} units (${k(net * exact)})`, "700");
  } else {
    out += text(324, 350, "middle", "No break-even at current price / reseller cut vs. variable cost", "700");
  }

  return `<svg viewBox="0 0 600 360" role="img" aria-label="Break-even chart">${out}</svg>`;
}