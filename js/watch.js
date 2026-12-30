/* Which videos are watched, and where you stopped. No page access, so it can be tested in Node.
   Saved as { name: { at: seconds, seen: time of the last use, done: true } } */
(function (DL) {
  const V = DL.watch = {};
  const START = 5, END = 15; /* The first seconds are no start. The last seconds are only the end of the last sentence */

  V.note = (saved, name, at, length, now) => {
    const old = saved[name], end = length - at <= END;
    if (at < START && !end) return saved;
    return { ...saved, [name]: { at: end ? 0 : Math.floor(at), seen: now, ...(end || old?.done ? { done: true } : {}) } };
  };
  V.mark = (saved, name, done, now) => {
    const { [name]: _, ...rest } = saved;
    return done ? { ...rest, [name]: { at: 0, seen: now, done: true } } : rest;
  };
  /* The video to open now: { video, at }, or null when all are watched */
  V.next = (videos, saved) => {
    const begun = videos.filter((v) => saved[v.name]?.at > 0).sort((a, b) => saved[b.name].seen - saved[a.name].seen)[0];
    if (begun) return { video: begun, at: saved[begun.name].at };
    const open = (v) => !saved[v.name]?.done, last = videos.findLastIndex((v) => !open(v)), video = videos.slice(last + 1).find(open) || videos.find(open);
    return video ? { video, at: 0 } : null;
  };
  V.clock = (seconds) => {
    const two = (n) => String(n).padStart(2, '0'), h = Math.floor(seconds / 3600), m = Math.floor(seconds / 60) % 60, s = Math.floor(seconds % 60);
    return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
  };
})(globalThis.DL);
