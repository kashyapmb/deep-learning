/* Your progress as a file, to keep it or to take it to another device. No page access, so it can be tested in Node. */
(function (DL) {
  const B = DL.backup = {}, SITE = 'deep-learning-step-by-step', VERSION = 1;
  const isObject = (x) => typeof x === 'object' && x !== null && !Array.isArray(x), positive = (x) => Number.isFinite(x) && x >= 0;
  const each = (test) => (x) => isObject(x) && Object.values(x).every(test), flag = (x) => x === undefined || typeof x === 'boolean';
  /* What belongs to the progress, and how a correct value looks. The file comes from outside, so every value is checked */
  const PARTS = {
    progress: each((x) => isObject(x) && flag(x.done) && (x.quiz === undefined || /^\d+\/\d+$/.test(x.quiz))),
    levels: each(positive),
    exams: each((x) => Array.isArray(x) && x.every((p) => p === null || positive(p))),
    cards: each((x) => Array.isArray(x) && x.length === 2 && x.every(positive)),
    mistakes: (x) => Array.isArray(x) && x.every((k) => typeof k === 'string'),
    examDate: (x) => x === '' || (typeof x === 'string' && DL.plan.parseDay(x) !== null),
    videos: each((x) => isObject(x) && positive(x.at) && positive(x.seen) && flag(x.done)),
    speed: positive,
  };
  B.keys = Object.keys(PARTS);

  B.write = (get, now = new Date()) => JSON.stringify({ site: SITE, version: VERSION, saved: now.toISOString().slice(0, 10), data: Object.fromEntries(B.keys.map((key) => [key, get(key)])) });
  /* The parts of the file, or null if it is not a correct file of this site */
  B.read = (text) => {
    let file; try { file = JSON.parse(text); } catch { return null; }
    if (!isObject(file) || file.site !== SITE || file.version !== VERSION || !isObject(file.data)) return null;
    const own = B.keys.filter((key) => key in file.data);
    return own.every((key) => PARTS[key](file.data[key])) ? Object.fromEntries(own.map((key) => [key, file.data[key]])) : null;
  };
})(globalThis.DL);
