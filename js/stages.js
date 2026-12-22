const STAGES = ["Idea generation", "Screening", "Concept development", "Commercial feasibility", "Product development", "Test marketing", "Commercialization"];

// The current stage is the first one without a Go; 7 means all are passed.
function stageProgress(id) {
  state.stages[id] ??= { gates: [] };
  const gates = state.stages[id].gates;
  let current = 0;
  while (current < STAGES.length && gates[current]?.decision === "Go") current++;
  return { gates, current, decision: gates[current]?.decision || "" };
}

function pulseSVG({ current, decision }) {
  const x = (i) => 30 + i * 110;
  const lines = STAGES.slice(1).map((_, i) =>
    `<path d="M${x(i)} 45h38l8-9 9 37 11-56 9 28h35" fill="none" stroke="${i < current ? "#1F3BD6" : "#c5cdee"}" stroke-width="4" stroke-linejoin="round"/>`);
  const nodes = STAGES.map((_, i) => {
    const fill = i < current ? "#D7F205" : i > current ? "#fff" : decision === "Stop" ? "#C4005A" : "#FF5A1F";
    return `<circle cx="${x(i)}" cy="45" r="16" fill="${fill}" stroke="#1F3BD6" stroke-width="3"/><text x="${x(i)}" y="100" text-anchor="middle" font-size="18" fill="#101A4A">${i + 1}</text>`;
  });
  return `<svg viewBox="0 0 720 108" role="img" aria-label="${current} of 7 stages passed">${lines.join("")}${nodes.join("")}</svg>`;
}

function stageStatus({ current, decision }) {
  if (current === STAGES.length) return "All seven gates passed.";
  const status = decision === "Stop" ? "Stopped at" : decision === "Hold" ? "On hold at" : "Now at";
  return `${status} stage ${current + 1}: ${STAGES[current]}`;
}

function renderPulse() {
  const progress = stageProgress(state.selectedId);
  $("#pulse").innerHTML = pulseSVG(progress);
  $("#stage-status").textContent = stageStatus(progress);
}

function renderStages() {
  const { gates, current } = stageProgress(state.selectedId);
  renderPulse();
  $("#gates").replaceChildren(...STAGES.map((name, i) => {
    const gate = gates[i] ?? {};
    const note = el("textarea", { value: gate.note || "", placeholder: "What evidence supports your decision?", ariaLabel: `${name} evidence` });
    note.addEventListener("input", () => { gates[i] = { ...gates[i], note: note.value }; persist(); });
    const buttons = ["Go", "Hold", "Stop"].map((choice) => el("button", {
      type: "button", textContent: choice, className: choice.toLowerCase(),
      disabled: i > current, ariaPressed: String(i <= current && gate.decision === choice),
      onclick: () => { gates[i] = { ...gates[i], decision: gate.decision === choice ? "" : choice }; renderStages(); persist(); }
    }));
    return el("li", { className: i === current ? "now" : "" }, el("h3", { textContent: name }), note, ...buttons);
  }));
}

