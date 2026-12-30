/* All video lessons on one page. Below each video: the solution of its practice task and the text of the same topic */
(function (DL) {
  const { h, icon } = DL.ui, W = DL.site;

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

  /* All videos of one lecture at a glance: name, length, and how far you are */
  const row = (v) => h('li', { 'data-video': v.name }, h('a', { href: '#/videos/v-' + v.name }, W.html(v.title, 'span'), h('span', { class: 'video-state' }), h('span', { class: 'mins' }, `${v.minutes} min`)));
  const goOn = (now) => {
    if (!now) return h('p', {}, 'You have watched all videos.');
    const { video, at } = now, begun = Object.keys(W.watched()).length > 0;
    return h('a', { class: 'go-on', href: '#/videos/v-' + video.name }, h('img', { src: video.poster, alt: '', width: 1280, height: 720 }),
      h('span', {}, h('span', { class: 'kind' }, at ? `Continue at ${DL.watch.clock(at)}` : begun ? 'Next video' : 'Start here'), W.html(video.title, 'strong'), h('span', { class: 'mins' }, `Lecture ${video.lesson.id}, ${video.minutes} min`)), icon('next'));
  };

  DL.pages.videos = () => {
    const videos = DL.videos(), groups = [...new Set(videos.map((v) => v.lesson))].map((l) => ({ l, title: h('h2', { id: 'lecture-' + l.id }, `${l.id} ${l.title}`), own: videos.filter((v) => v.lesson === l) }));
    const count = h('span'), next = h('div', { class: 'next-video' });
    const page = W.withToc('videos', '#/videos',
      h('header', { class: 'head' }, h('h1', {}, 'Videos'), h('p', { class: 'lead' }, 'All video lessons in the order of the lectures. Hindi with English maths, spoken by an AI voice.'),
        h('p', { class: 'facts' }, h('span', {}, `${videos.length} videos, together ${W.time(videos.reduce((n, v) => n + v.minutes, 0))}`), count), next),
      h('div', { class: 'content' }, groups.map(({ title, own }) => h('section', {}, title, h('ol', { class: 'skills video-list' }, own.map(row)), own.map(entry)))),
      groups.map(({ l, title }) => [title, `${l.id} ${l.title}`]));
    const rows = new Map([...page.querySelectorAll('[data-video]')].map((li) => [li.dataset.video, li.querySelector('.video-state')]));
    /* Made again only when it changes, so the link does not lose the focus */
    let shown = null;
    const showNext = () => { const now = W.nextVideo(), key = now ? `${now.video.name} ${now.at}` : 'end'; if (key !== shown) { shown = key; next.replaceChildren(goOn(now)); } };
    const overview = () => { const n = videos.filter((v) => W.watched()[v.name]?.done).length; count.textContent = n ? `${n} of ${videos.length} watched` : ''; };
    W.players(page, (name) => {
      const state = rows.get(name), { at, done } = W.watched()[name] || {};
      state.replaceChildren(...[W.videoState(name) || ''].flat()); state.classList.toggle('ok', !!done && !at); overview(); if (shown) showNext();
    });
    showNext();
    return page;
  };
})(globalThis.DL);
