const $ = (selector) => document.querySelector(selector);

const SAMPLE_DATA = {
  selectedId: "pulsenote",
  motion: null,
  pinAdded: true,
  ideas: [
    { id: "pulsenote", name: "PulseNote", description: "Offline-first AI smartwatch for voice shift notes and hands-free safety alerts.", scores: { need: 5, market: 4, feasibility: 3, profit: 4, edge: 4 } },
    { id: "snapnote", name: "SnapNote (note pin)", description: "Clip-on AI voice recorder pin for students, founders and sales reps: hands-free meeting notes and instant summaries.", scores: { need: 4, market: 4, feasibility: 5, profit: 3, edge: 2 } },
    { id: "calmnest", name: "CalmNest", description: "Acoustic desk pod for focused work.", scores: { need: 3, market: 3, feasibility: 4, profit: 4, edge: 2 } }
  ],
  stages: {
    pulsenote: { gates: [
      { decision: "Go", note: "Idea came from the need for hands-free shift notes and safety alerts." },
      { decision: "Go", note: "Ranked first on the weighted scorecard (sample data)." },
      { note: "To do: test the concept with technicians, warehouse leads and nurses." }
    ] }
  },
  criteria: [
    { id: "need", name: "Customer need", weight: 30 },
    { id: "market", name: "Market size", weight: 20 },
    { id: "feasibility", name: "Feasibility", weight: 20 },
    { id: "profit", name: "Profit potential", weight: 20 },
    { id: "edge", name: "Competitive edge", weight: 10 }
  ],
  plans: {
    pulsenote: { fixed: 180000, variable: 96, volume: 3000, price: 249, competitor: 299, rival: "Rugged smartwatch", channel: "direct", cut: 30, share: 50, factors: {} },
    snapnote: { fixed: 90000, variable: 52, volume: 5000, price: 129, competitor: 159, rival: "Plaud NotePin", channel: "direct", cut: 30, share: 50, factors: {} },
    calmnest: { fixed: 120000, variable: 210, volume: 1500, price: 449, competitor: 549, rival: "Desk pod competitor", channel: "direct", cut: 30, share: 50, factors: {} }
  }
};
