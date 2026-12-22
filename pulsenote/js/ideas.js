let editingId = null;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function numberInput(value, min, max, label, onValue) {
  const input = el("input", { type: "number", value, min, max, ariaLabel: label });
  input.addEventListener("change", () => {
    const n = Math.min(max, Math.max(min, Number(input.value) || min));
    input.value = n;
    onValue(n);
    persist();
    renderRanking();
  });
  return input;
}

function renderIdeas() {
  $("#idea-list").replaceChildren(...state.ideas.map((idea) => el("article", {},
    el("h3", { textContent: idea.name }),
    el("p", { textContent: idea.description }),
    el("button", { type: "button", textContent: "Edit", onclick: () => startEdit(idea) }),
    el("button", { type: "button", textContent: "Delete", className: "danger", disabled: state.ideas.length === 1, onclick: () => deleteIdea(idea) })
  )));
}

function startEdit(idea) {
  editingId = idea.id;
  $("#idea-name").value = idea.name;
  $("#idea-desc").value = idea.description;
  $("#idea-save").textContent = "Save changes";
  $("#idea-cancel").hidden = false;
  $("#idea-name").focus();
}

function resetForm() {
  editingId = null;
  $("#idea-form").reset();
  $("#idea-save").textContent = "Add idea";
  $("#idea-cancel").hidden = true;
}

function deleteIdea(idea) {
  if (!confirm(`Delete ${idea.name}?`)) return;
  state.ideas = state.ideas.filter((i) => i !== idea);
  if (!state.ideas.some((i) => i.id === state.selectedId)) {
    state.selectedId = state.ideas[0]?.id ?? "";
  }
  resetForm();
  refresh();
}

function renderScores() {
  $("#criteria").replaceChildren(...state.criteria.map((c) => {
    const name = el("input", { value: c.name, ariaLabel: "Criterion name" });
    name.addEventListener("change", () => { c.name = name.value.trim() || c.name; refresh(); });
    return el("div", { className: "row" }, name,
      numberInput(c.weight, 0, 100, `${c.name} weight`, (n) => { c.weight = n; }),
      el("button", { type: "button", textContent: "Remove", className: "danger", disabled: state.criteria.length === 1,
        onclick: () => { state.criteria = state.criteria.filter((x) => x !== c); refresh(); } }));
  }));
  const head = el("tr", {}, el("th", { textContent: "Idea" }), ...state.criteria.map((c) => el("th", { textContent: c.name })));
  const rows = state.ideas.map((idea) => el("tr", {}, el("th", { textContent: idea.name }),
    ...state.criteria.map((c) => el("td", {},
      numberInput(idea.scores[c.id] ?? 3, 1, 5, `${idea.name}: ${c.name}`, (n) => { idea.scores[c.id] = n; })))));
  $("#score-table").replaceChildren(head, ...rows);
  renderRanking();
}

function renderRanking() {
  const total = state.criteria.reduce((sum, c) => sum + c.weight, 0);
  $("#weight-total").textContent = `Weights total ${total}. Scores adjust to this total, so it need not be 100.`;
  $("#ranking").replaceChildren(...Scorecard.rank(state.ideas, state.criteria).map((r) =>
    el("li", { className: r.rank === 1 ? "winner" : "" },
      el("span", { textContent: `${r.rank}. ${r.idea.name}` }), el("strong", { textContent: r.score.toFixed(2) }))));
  $("#robustness").textContent = total ? Scorecard.robustness(state.ideas, state.criteria) : "Give at least one criterion a weight.";
}

function refresh() {
  renderHeader();
  renderIdeas();
  renderScores();
  renderStages();
  renderPricing();
  persist();
}

$("#idea-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const name = $("#idea-name").value.trim();
  const description = $("#idea-desc").value.trim();
  if (!name) return;
  const idea = state.ideas.find((i) => i.id === editingId);
  if (idea) Object.assign(idea, { name, description });
  else state.ideas.push({ id: "idea-" + Date.now(), name, description, scores: {} });
  resetForm();
  refresh();
});
$("#idea-cancel").addEventListener("click", resetForm);
$("#add-criterion").addEventListener("click", () => {
  state.criteria.push({ id: "c-" + Date.now(), name: "New criterion", weight: 10 });
  refresh();
});