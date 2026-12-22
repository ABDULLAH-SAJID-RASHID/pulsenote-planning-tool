const FACTORS = {
  Internal: ["Production and unit cost", "Business objectives", "Marketing mix", "Brand positioning", "Product life cycle stage"],
  External: ["Competitor prices", "Customer demand and price sensitivity", "Economic conditions", "Laws and regulations", "Reseller margins"]
};
const CHANNELS = {
  direct: ["Direct", "You keep the full price and the customer relationship, but pay for your own selling and delivery (not included here)."],
  indirect: ["Indirect", "Resellers give you reach and support, but take a cut and control the customer experience."],
  dual: ["Dual", "Reach plus some direct margin, but your own store and your resellers can end up competing."]
};

function plan() {
  state.plans ??= {};
  const p = state.plans[state.selectedId] ??= {
    fixed: 0, variable: 0, volume: 0, price: 0, competitor: 0,
    rival: "Competitor", channel: "direct", cut: 30, share: 50, factors: {}
  };
  p.factors ??= {};
  return p;
}

const money = (v) => "$" + v.toLocaleString("en-US", { maximumFractionDigits: 2 });

function factorSummaryText(factors) {
  const groups = Object.entries(FACTORS).map(([group, list]) => {
    const count = list.filter((name) => Boolean(factors[name])).length;
    return `${group}: ${count}/${list.length}`;
  });
  const totalChecked = Object.values(FACTORS).flat().filter((name) => Boolean(factors[name])).length;
  const totalAll = Object.values(FACTORS).flat().length;
  return `${totalChecked} of ${totalAll} pricing factors checked (${groups.join(" · ")})`;
}

function renderResults() {
  const p = plan(), r = Pricing.calc(p), gap = p.price - p.competitor;
  const compare = !p.price || !p.competitor ? "Enter both prices to compare."
    : gap === 0 ? `Same price as ${p.rival}.`
    : `${money(Math.abs(gap))} (${Math.abs(gap / p.competitor * 100).toFixed(1)}%) ${gap < 0 ? "cheaper" : "dearer"} than ${p.rival} at ${money(p.competitor)}.`;
  const items = [
    ["Full unit cost", money(r.unitCost)],
    ["Margin on retail price", r.margin.toFixed(1) + "%"],
    ["Average revenue per unit", money(r.net)],
    ["Break-even units", r.units === null ? "Never" : r.units.toLocaleString("en-US")]
  ];
  $("#results").replaceChildren(...items.map(([label, value]) => el("p", {}, label, el("strong", { textContent: value }))));
  $("#compare").textContent = compare;
  $("#channel-note").textContent = CHANNELS[p.channel][1];
  $("#chart").innerHTML = breakEvenSVG(p, r);
}

function renderPricing() {
  const p = plan();
  const field = (key, label, max = 1e9) => {
    const input = el("input", { type: "number", min: 0, max, value: p[key] });
    input.addEventListener("input", () => {
      p[key] = Math.min(max, Math.max(0, Number(input.value) || 0));
      renderResults();
      persist();
    });
    return el("label", {}, label, input);
  };
  const channel = el("select", {}, ...Object.entries(CHANNELS).map(([id, [name]]) => new Option(name, id, false, id === p.channel)));
  channel.addEventListener("change", () => {
    p.channel = channel.value;
    renderPricing();
    persist();
  });
  const extra = p.channel === "direct" ? [] : [field("cut", "Reseller cut (%)", 100)];
  if (p.channel === "dual") extra.push(field("share", "Sold through resellers (%)", 100));

  $("#inputs").replaceChildren(
    field("fixed", "Fixed costs ($)"),
    field("variable", "Variable cost per unit ($)"),
    field("volume", "Expected volume (units)"),
    field("price", "Your retail price ($)"),
    field("competitor", `${p.rival} price ($)`),
    el("label", {}, "Distribution", channel),
    ...extra
  );

  const statusLine = el("p", { id: "factor-status", role: "status", textContent: factorSummaryText(p.factors) });

  $("#factors").replaceChildren(
    statusLine,
    ...Object.entries(FACTORS).map(([group, list]) => {
      const countBadge = el("span", { className: "factor-group-count" });
      const legend = el("legend", {}, group, " ", countBadge);

      const updateGroupCount = () => {
        const checked = list.filter((name) => Boolean(p.factors[name])).length;
        countBadge.textContent = `(${checked}/${list.length})`;
        statusLine.textContent = factorSummaryText(p.factors);
      };
      updateGroupCount();

      const labels = list.map((name) => {
        const checked = Boolean(p.factors[name]);
        const box = el("input", { type: "checkbox", checked });
        const row = el("label", { className: checked ? "checked" : "" }, box, " " + name);
        box.addEventListener("change", () => {
          p.factors[name] = box.checked;
          row.classList.toggle("checked", box.checked);
          updateGroupCount();
          persist();
        });
        return row;
      });

      return el("fieldset", {}, legend, ...labels);
    })
  );

  renderResults();
}

$("#reset").addEventListener("click", () => {
  if (!confirm("Replace all your changes with the demo data?")) return;
  const fresh = structuredClone(SAMPLE_DATA);
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, fresh);
  if (typeof Store !== "undefined" && "canSave" in Store) Store.canSave = true;
  resetForm();
  refresh();
});