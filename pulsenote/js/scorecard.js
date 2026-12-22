const Scorecard = {
  score(idea, criteria) {
    const total = criteria.reduce((sum, c) => sum + c.weight, 0);
    if (!total) return 0;
    return criteria.reduce((sum, c) => sum + (idea.scores[c.id] ?? 3) * c.weight, 0) / total;
  },
  rank(ideas, criteria) {
    const rows = ideas.map((idea) => ({ idea, score: Math.round(this.score(idea, criteria) * 100) / 100 }))
      .sort((a, b) => b.score - a.score);
    rows.forEach((row, i) => { row.rank = i && row.score === rows[i - 1].score ? rows[i - 1].rank : i + 1; });
    return rows;
  },
  // Does the winner stay first when any single weight moves 10 points up or down?
  robustness(ideas, criteria) {
    const rows = this.rank(ideas, criteria);
    if (rows.length < 2) return "Add a second idea to test the ranking.";
    if (rows[1].rank === 1) return "There is a tie for first place.";
    const winner = rows[0].idea;
    const flips = criteria.filter((c) => [-10, 10].some((change) => {
      const changed = criteria.map((x) => x === c ? { ...x, weight: Math.max(0, x.weight + change) } : x);
      const result = this.rank(ideas, changed);
      return result[0].idea !== winner || result[1].rank === 1;
    }));
    return flips.length
      ? `${winner.name} can lose first place if this weight moves by 10 points: ${flips.map((c) => c.name).join(", ")}.`
      : `${winner.name} stays first if any one weight changes by 10 points.`;
  }
};
