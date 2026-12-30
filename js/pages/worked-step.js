/* The sheet on the start page: one neuron learns, worked out line by line on squared paper */
(function (DL) {
  const { h, s, svg, button } = DL.ui, S = DL.step;
  const num = (v, d = 2) => v.toFixed(d), par = (v, d) => (v < 0 ? `(${num(v, d)})` : num(v, d));

  const picture = ({ w, b }, { y }) => {
    const text = (x, at, value, cls = '', more = {}) => s('text', { x, y: at, class: 'wt ' + cls, ...more }, value), end = { 'text-anchor': 'end' }, mid = { 'text-anchor': 'middle' };
    return svg(480, 160, `One neuron with the inputs ${S.X.join(' and ')}, the weights ${num(w[0])} and ${num(w[1])} and the bias ${num(b)}. Its answer is ${num(y, 3)}, the target is ${S.TARGET}.`,
      [[40, 60], [120, 100]].map(([y1, y2]) => s('line', { x1: 60, y1, x2: 220, y2, class: 'wire' })), s('line', { x1: 260, y1: 80, x2: 380, y2: 80, class: 'wire' }),
      [40, 120].map((cy) => s('circle', { cx: 40, cy, r: 20, class: 'ring' })), s('circle', { cx: 240, cy: 80, r: 28, class: 'ring' }), s('circle', { cx: 400, cy: 80, r: 20, class: 'ring out' }),
      text(40, 46, S.X[0], '', mid), text(40, 126, S.X[1], '', mid), text(240, 87, 'σ', 'big', mid),
      text(140, 38, num(w[0]), 'fwd', mid), text(140, 136, num(w[1]).replace('-', '−'), 'fwd', mid), text(240, 136, `+ ${num(b)}`, 'fwd', mid),
      text(320, 70, num(y, 3), 'fwd', mid), text(400, 87, S.TARGET, 'ok', mid), text(400, 124, 'target', 'small', mid));
  };
  const lines = ({ w, b }, { z, y, error, next, after }) => [
    ['Forward', 'fwd', [`z = ${num(w[0])}\\cdot ${S.X[0]} + ${par(w[1])}\\cdot ${S.X[1]} + ${num(b)} = ${num(z)}`, `\\hat y = \\sigma(${num(z)}) = ${num(y, 3)}`]],
    ['Error', 'back', [`\\hat y - y = ${num(y, 3)} - ${S.TARGET} = ${num(error, 3)}`]],
    ['Update', 'back', [`w = (${num(w[0])},\\,${num(w[1])}) - ${S.RATE}\\cdot ${par(error, 3)}\\cdot (${S.X.join(',\\,')}) = (${num(next.w[0])},\\,${num(next.w[1])})`, `b = ${num(b)} - ${S.RATE}\\cdot ${par(error, 3)} = ${num(next.b)}`]],
    ['Again', 'ok', [`\\hat y = ${num(after, 3)}`]],
  ];

  DL.site.workedStep = () => {
    let now = S.START, count = 1;
    const title = h('span', { class: 'worked-count', 'aria-live': 'polite' }), area = h('div'), again = button('Start again', () => { now = S.START; count = 1; draw(); });
    const draw = () => {
      const r = S.calc(now);
      title.textContent = `Step ${count}: the answer moves from ${num(r.y, 3)} to ${num(r.after, 3)}`;
      area.replaceChildren(picture(now, r), h('dl', {}, lines(now, r).map(([name, cls, math]) => h('div', { class: cls }, h('dt', {}, name), h('dd', {}, math.map((tex) => h('span', { html: katex.renderToString(tex) })))))));
      again.disabled = count === 1;
    };
    draw();
    return h('figure', { class: 'worked' }, h('figcaption', {}, h('b', {}, 'A neuron learns, worked out by hand'), title), area,
      h('div', { class: 'steps' }, button('Calculate the next step', () => { now = S.calc(now).next; count += 1; draw(); }), again));
  };
})(globalThis.DL);
