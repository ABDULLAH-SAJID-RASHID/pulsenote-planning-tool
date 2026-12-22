const FACTOR_NAMES = [
  "Production and unit cost",
  "Business objectives",
  "Marketing mix",
  "Brand positioning",
  "Product life cycle stage",
  "Competitor prices",
  "Customer demand and price sensitivity",
  "Economic conditions",
  "Laws and regulations",
  "Reseller margins"
];

function normalizeFactors(factors = {}) {
  return Object.fromEntries(
    FACTOR_NAMES.map((name) => [name, Boolean(factors && factors[name])])
  );
}

function cleanPlans(plans = {}, fallbackPlans = {}) {
  const ids = new Set([...Object.keys(fallbackPlans), ...Object.keys(plans)]);
  return Object.fromEntries(
    [...ids].map((id) => {
      const merged = { ...(fallbackPlans[id] ?? {}), ...(plans[id] ?? {}) };
      return [id, { ...merged, factors: normalizeFactors(merged.factors) }];
    })
  );
}

function sanitizePayload(state = {}) {
  const payload = structuredClone(state);
  delete payload.pinAdded;
  delete payload.pricing;
  payload.plans = cleanPlans(payload.plans, SAMPLE_DATA.plans);
  return payload;
}

const Store = {
  key: "pulsenote-v1",
  canSave: true,
  load() {
    const fresh = structuredClone(SAMPLE_DATA);
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) {
        fresh.plans = cleanPlans(fresh.plans, SAMPLE_DATA.plans);
        return fresh;
      }
      const saved = JSON.parse(raw);
      if (!saved || typeof saved !== "object") {
        fresh.plans = cleanPlans(fresh.plans, SAMPLE_DATA.plans);
        return fresh;
      }

      const ideas = Array.isArray(saved.ideas) && saved.ideas.length ? saved.ideas : fresh.ideas;
      const normalizedIdeas = ideas
        .map((i) => (i && i.id === "ecosieve" ? fresh.ideas.find((n) => n.id === "snapnote") : i))
        .filter(Boolean)
        .map((i) => (i.name === "SnapNote" ? { ...i, name: "SnapNote (note pin)" } : i));

      if (!saved.pinAdded && !normalizedIdeas.some((i) => i.id === "snapnote")) {
        const snap = fresh.ideas.find((i) => i.id === "snapnote");
        if (snap) normalizedIdeas.push(structuredClone(snap));
      }

      const selectedId =
        saved.selectedId === "ecosieve"
          ? "snapnote"
          : normalizedIdeas.some((i) => i.id === saved.selectedId)
            ? saved.selectedId
            : normalizedIdeas[0]?.id ?? fresh.selectedId;

      const state = {
        ...fresh,
        ...saved,
        selectedId,
        ideas: normalizedIdeas,
        criteria: Array.isArray(saved.criteria) && saved.criteria.length ? saved.criteria : fresh.criteria,
        stages: { ...fresh.stages, ...(saved.stages && typeof saved.stages === "object" ? saved.stages : {}) },
        plans: cleanPlans(
          saved.plans && typeof saved.plans === "object" ? saved.plans : {},
          fresh.plans
        )
      };
      delete state.pinAdded;
      delete state.pricing;
      return state;
    } catch {
      this.canSave = false; // never overwrite data we could not read
      fresh.plans = cleanPlans(fresh.plans, SAMPLE_DATA.plans);
      return fresh;
    }
  },
  save(state) {
    if (!this.canSave) return false;
    try {
      const payload = sanitizePayload(state);
      localStorage.setItem(this.key, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  },
  clear() {
    try {
      localStorage.removeItem(this.key);
    } catch {
      // ignore storage errors on clear
    }
  },
  exportJSON(state) {
    const payload = sanitizePayload(state);
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "pulsenote-plan.json";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
};