function renderSummary() {
  const [top] = Scorecard.rank(state.ideas, state.criteria);
  const idea = top.idea;
  const p = state.plans[idea.id];
  const block = (title, ...lines) => el("div", {}, el("h2", { textContent: title }), ...lines.map((t) => el("p", { textContent: t })));
  const parts = [
    block(idea.name, idea.description, `Rank 1 of ${state.ideas.length}, weighted score ${top.score.toFixed(2)} out of 5`, Scorecard.robustness(state.ideas, state.criteria)),
    block("Ranking", ...Scorecard.rank(state.ideas, state.criteria).map((r) => `${r.rank}. ${r.idea.name}: ${r.score.toFixed(2)}`)),
    block("Stage", stageStatus(stageProgress(idea.id)))
  ];
  if (p) {
    const r = Pricing.calc(p);
    const checked = Object.keys(p.factors).filter((name) => p.factors[name]);
    parts.push(
      block("Pricing", `Retail price ${money(p.price)}; ${p.rival} ${money(p.competitor)}`, `Full unit cost ${money(r.unitCost)}; margin ${r.margin.toFixed(1)}%`, `Fixed costs ${money(p.fixed)}; variable cost ${money(p.variable)} per unit`),
      block("Break-even", r.units === null ? "Not reached at this price." : `${r.units.toLocaleString("en-US")} units (expected volume ${p.volume.toLocaleString("en-US")})`),
      block("Distribution", `${CHANNELS[p.channel][0]}. ${CHANNELS[p.channel][1]}`),
      block("Pricing factors considered", checked.join(", ") || "None ticked yet."));
  } else parts.push(block("Pricing", "Open the Pricing tab for this product to add its numbers."));
  $("#report").replaceChildren(...parts);
}
$("#print").addEventListener("click", () => { renderSummary(); print(); });
