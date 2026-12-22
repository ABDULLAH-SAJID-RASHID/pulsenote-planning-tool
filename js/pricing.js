const Pricing = {
  calc(p) {
    const share = { direct: 0, indirect: 1, dual: p.share / 100 }[p.channel];
    const net = p.price * (1 - share * p.cut / 100); // average revenue per unit
    const unitCost = p.volume ? p.variable + p.fixed / p.volume : 0;
    const margin = p.price ? (p.price - unitCost) / p.price * 100 : 0;
    const exact = net > p.variable ? p.fixed / (net - p.variable) : null;
    return { net, unitCost, margin, exact, units: exact === null ? null : Math.ceil(exact - 1e-9) };
  }
};
