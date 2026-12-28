/* All video lessons on one page. Below each video: the solution of its practice task and the text of the same topic */
(function (DL) {
  const { h } = DL.ui, W = DL.site;

  /* The text is long and has animations, so it is built when it is opened for the first time. Its headings stand below the name of the video. */
  const explanation = (v) => {
    const text = h('div', { class: 'video-text' });
    return h('details', { ontoggle: () => {
      if (text.childElementCount) return;
      text.append(W.html(v.text.replace(/(<\/?)h[23]>/g, '$1h4>'))); W.addBoxIcons(text); DL.mountWidgets(text); DL.renderMath(text);
    } }, h('summary', {}, 'Read the explanation'), text);
  };
  const entry = (v) => h('section', { class: 'video-entry' }, h('h3', { id: 'v-' + v.name, html: v.title }),
    h('figure', { class: 'lesson-video' }, h('video', { controls: '', preload: 'none', poster: v.poster, src: v.src, 'aria-label': 'Video lesson: ' + v.about }),
      h('figcaption', {}, `${v.about[0].toUpperCase()}${v.about.slice(1)}. ${v.minutes} minutes.`)),
    v.solution ? h('details', { class: 'solution' }, h('summary', {}, 'Solution of the practice task in the video'), W.html(v.solution)) : null,
    explanation(v),
    h('p', { class: 'video-more' }, h('a', { href: `#/l/${v.lesson.id}/${DL.search.headId(v.section)}` }, `Open in lecture ${v.lesson.id}`)));

  DL.pages.videos = () => {
    const videos = DL.videos(), groups = [...new Set(videos.map((v) => v.lesson))].map((l) => ({ l, title: h('h2', { id: 'lecture-' + l.id }, `${l.id} ${l.title}`), own: videos.filter((v) => v.lesson === l) }));
    const page = W.withToc('videos', '#/videos',
      h('header', { class: 'head' }, h('h1', {}, 'Videos'), h('p', { class: 'lead' }, 'All video lessons in the order of the lectures. Hindi with English maths, spoken by an AI voice.'),
        h('p', { class: 'facts' }, `${videos.length} videos, together ${W.time(videos.reduce((n, v) => n + v.minutes, 0))}`)),
      h('div', { class: 'content' }, groups.map(({ title, own }) => h('section', {}, title, own.map(entry)))),
      groups.map(({ l, title }) => [title, `${l.id} ${l.title}`]));
    /* Only one video speaks at a time */
    page.addEventListener('play', (e) => page.querySelectorAll('video').forEach((v) => { if (v !== e.target) v.pause(); }), true);
    return page;
  };
})(globalThis.DL);
