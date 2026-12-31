/* Study view: the videos stand on the left while their text scrolls on the right. These are the rules, js/pages/study.js draws it.
   No page access, so it can be tested in Node. */
(function (DL) {
  const S = DL.study = {
    PARTS: ['Foundations'], /* The parts of the course that have this view. It works for every lecture with videos */
    VIDEO: 360, TEXT: 420, /* The smallest width of each side in pixels */
    HALF: 50, /* Where the line stands at first, in percent */
    FREE: 0.15, /* This part of the width always stays free for moving the line. In a narrow window both smallest widths shrink for it */
  };
  S.has = (lesson) => S.PARTS.includes(lesson.part) && DL.videos().some((v) => v.lesson === lesson);

  /* The width of the video in percent, so that no side gets too small. total = the pixels of both sides together */
  S.fit = (percent, total) => {
    const shrink = Math.min(1, ((1 - S.FREE) * total) / (S.VIDEO + S.TEXT)), share = (pixels) => (100 * pixels * shrink) / total;
    return Math.max(share(S.VIDEO), Math.min(100 - share(S.TEXT), Number.isFinite(percent) ? percent : S.HALF));
  };

  /* The way of every video down the page, in pixels: it starts at the heading of its topic and ends where the next one starts. There the next video pushes it out.
     If a topic has less text than its video is high, the next video waits. starts = where the topics start, heights = of the videos, end = of the lecture */
  S.ways = ({ starts, heights, end }) => {
    const tops = starts.reduce((done, start, i) => [...done, i ? Math.max(start, done[i - 1] + heights[i - 1]) : 0], []);
    return tops.map((top, i) => ({ top, height: Math.max(heights[i], (tops[i + 1] ?? end) - top) }));
  };

  /* A video that nobody uses goes up with its text. A video that plays is kept at the top, and the video of the text is only offered.
     kept = the video that is kept now, or null. reading = the video of the text that is read now. used = the kept video plays or fills the screen.
     near = the heading of the kept video is on the screen. Then it belongs to the text there, and it stays until this heading has come to the top */
  S.choose = ({ kept, reading, used, near }) => (used || near ? { kept, offer: near || reading === kept ? null : reading } : { kept: null, offer: null });

  /* The movement when a video is kept, let go or chosen: all videos slide like one strip, nothing changes in one moment.
     before, after = { top, bottom, seen } of every video. out = the one that stood at the top, into = the one that stands there now.
     The answer: how far every video is away from its new place at the start and at the end of the slide. null = it does not move */
  S.slides = ({ before, after, out, into }) => {
    const old = before[into], place = after[into], away = into > out ? before[out].bottom - place.top : before[out].top - place.bottom;
    const by = old.seen || into === out ? old.top - place.top : away; /* A video that comes from outside starts directly beside the old one */
    if (Math.abs(by) < 1) return null;
    return before.map(({ top, seen }, i) => {
      const from = seen ? top - after[i].top : by;
      return seen || after[i].seen ? { from, to: after[i].seen ? 0 : from - (into === out ? by : away) } : null;
    });
  };
})(globalThis.DL);
