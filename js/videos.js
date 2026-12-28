/* All video lessons, read from the lecture texts. A new video in a lecture appears here by itself. No page access, so it can be tested in Node. */
(function (DL) {
  const FIGURE = /<figure class="lesson-video"><video [^>]*poster="([^"]+)" src="([^"]+)" aria-label="Video lesson: ([^"]+)"[^>]*><\/video><figcaption>Video lesson, (\d+) minutes?[\s\S]*?<\/figure>\s*(?:<details><summary>Solution of the practice task in the video<\/summary>([\s\S]*?)<\/details>)?/g;

  /* The text of a video starts at the heading above it and ends at the heading of the next video */
  const inLesson = (lesson) => {
    const { body } = lesson, found = [...body.matchAll(FIGURE)].map((m) => ({ m, start: Math.max(body.lastIndexOf('<h2>', m.index), body.lastIndexOf('<h3>', m.index)) }));
    return found.map(({ m, start }, i) => {
      const [whole, poster, src, about, minutes, solution] = m, close = body.indexOf('>', body.indexOf('</h', start)) + 1, open = body.lastIndexOf('<h2>', m.index);
      return {
        lesson, poster, src, about, solution, minutes: Number(minutes), name: src.replace(/^.*\/|\.mp4$/g, ''),
        title: body.slice(start + 4, close - 5), section: body.slice(open + 4, body.indexOf('</h2>', open)),
        text: (body.slice(close, m.index) + body.slice(m.index + whole.length, found[i + 1]?.start)).trim(),
      };
    });
  };
  DL.videos = () => DL.lessons.flatMap(inLesson);
})(globalThis.DL);
