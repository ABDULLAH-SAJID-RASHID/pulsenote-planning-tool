const state = Store.load();
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function persist() {
  renderSummary();
  $("#status").textContent = Store.save(state) ? "" : "Changes are not being saved in this browser.";
}

function showTab() {
  const target = document.getElementById(location.hash.slice(1));
  const id = target && target.tagName === "SECTION" ? target.id : "ideas";
  document.querySelectorAll("section").forEach((s) => s.classList.toggle("active", s.id === id));
  document.querySelectorAll("nav a").forEach((a) =>
    a.hash === "#" + id ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}

function renderHeader() {
  $("#product").replaceChildren(...state.ideas.map((i) => new Option(i.name, i.id, false, i.id === state.selectedId)));
  const paused = state.motion === null ? reduceMotion : !state.motion;
  document.body.classList.toggle("paused", paused);
  $("#motion").textContent = paused ? "Play motion" : "Pause motion";
}

$("#product").addEventListener("change", (e) => { state.selectedId = e.target.value; renderStages(); renderPricing(); persist(); });
$("#motion").addEventListener("click", () => {
  state.motion = document.body.classList.contains("paused");
  renderHeader();
  persist();
});
$("#export").addEventListener("click", () => Store.exportJSON(state));
addEventListener("hashchange", showTab);

showTab();
refresh();
