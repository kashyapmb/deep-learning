/* One training step of one neuron, rounded like on paper: weights to 2 decimals, the answer to 3.
   So everybody can check it with the numbers on the page. No page access, so it can be tested in Node. */
(function (DL) {
  const S = DL.step = { X: [2, 1], TARGET: 1, RATE: 0.5, START: { w: [0.5, -1], b: 0.5 } };
  const round = (v, d) => Number(v.toFixed(d));
  const forward = ({ w, b }) => { const z = round(w[0] * S.X[0] + w[1] * S.X[1] + b, 2); return { z, y: round(DL.math.sigmoid(z), 3) }; };
  /* Cross-entropy with a sigmoid: the error at z is simply y - target */
  S.calc = (now) => {
    const { z, y } = forward(now), error = round(y - S.TARGET, 3), move = (v, x) => round(v - S.RATE * error * x, 2);
    const next = { w: now.w.map((w, i) => move(w, S.X[i])), b: move(now.b, 1) };
    return { z, y, error, next, after: forward(next).y };
  };
})(globalThis.DL);
