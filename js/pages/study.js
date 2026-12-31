/* The study view of a lecture: the videos stand on the left, their text scrolls on the right. Every video goes up with its text until the next one pushes it out.
   The browser moves them by itself (position: sticky), so they are as smooth as the text. Only a video that plays is kept at the top. The line between both sides can be moved.
   Without room for two sides (phone) every video stands above its heading in the text and stays at the top in the same way.
   The videos are not copied: they move between the text and the stage. */
(function (DL) {
  const { h, icon, button, store } = DL.ui, W = DL.site, S = DL.study;
  const toggle = document.getElementById('study'), header = document.querySelector('.top'), root = document.documentElement;
  const twoSides = matchMedia('(min-width: 53.5rem), (min-width: 35rem) and (max-height: 30rem)'); /* The same condition is in css/study.css */
  const noMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const READ_AT = 0.35; /* You read about here: a third of the way down the visible text */
  const KEY_STEP = 2; /* Percent for one press of an arrow key */
  const SLIDE = { duration: 450, easing: 'cubic-bezier(.4, 0, .2, 1)' };
  /* A video that plays or fills the screen is not taken away. The last word is for iPhones, they have a full screen of their own */
  const inUse = (video) => !video.paused || document.fullscreenElement === video || !!video.webkitDisplayingFullscreen;
  const pixels = (node, name) => parseFloat(getComputedStyle(node)[name]);
  /* Can something be seen that stands at these places in the window, or by = so many pixels below them? */
  const onScreen = ({ top, bottom }, by = 0) => bottom + by > header.getBoundingClientRect().bottom && top + by < innerHeight;

  /* The videos of a lecture with everything that belongs to them. place remembers where a video stood in the text */
  const videosOf = (lesson, article) => {
    const facts = DL.videos().filter((v) => v.lesson === lesson);
    return [...article.querySelectorAll('.lesson-video')].map((figure, i) => {
      const { title, minutes, solution } = facts[i], place = document.createComment('video'), heading = figure.previousElementSibling;
      figure.before(place); if (i) heading.dataset.film = ''; /* On a phone there is room for the video above this heading (css/study.css) */
      return { figure, place, minutes, heading, title: DL.search.title(title), video: figure.querySelector('video'), solution: solution ? figure.nextElementSibling : null };
    });
  };

  /* One video with everything that belongs to it. way = the part of the page on which it stays at the top */
  const makeFilm = (videos, i, { go, accept }) => {
    const { figure, solution, place, title, minutes } = videos[i], count = `Video ${i + 1} of ${videos.length}`;
    const arrow = (label, to) => h('button', { type: 'button', class: 'btn icon-btn', 'aria-label': label, title: label, disabled: !videos[to], onclick: () => go(to) }, icon(to < i ? 'prev' : 'next'));
    const back = arrow('Previous video', i - 1), next = arrow('Next video', i + 1), offered = button('', () => accept(offers), 'main offer');
    const info = h('p', { class: 'meta' }, `${minutes} minutes. Hindi with English maths, spoken by an AI voice.`);
    const node = h('section', { class: 'film', 'aria-label': count }, h('div', { class: 'film-head' }, h('p', {}, h('span', { class: 'film-count' }, count), h('strong', {}, title)), back, next), offered, info);
    let offers = null; offered.hidden = true; /* The number of the video on the button */

    /* On a phone the solution stays in the text, because the room at the top is small. A turned phone calls this again: then the video stays where it is, because moving it ends its full screen */
    const take = () => {
      if (figure.parentNode !== node) offered.before(figure);
      if (solution && twoSides.matches) info.before(solution); else if (solution) place.after(solution);
    };
    const giveBack = () => place.after(...[figure, solution].filter(Boolean));
    const focus = (forward) => { const [first, other] = forward ? [next, back] : [back, next]; (first.disabled ? other : first).focus({ preventScroll: true }); };
    /* Offers another video below this one, or nothing (null) */
    const offer = (to) => {
      if (to === offers) return;
      const focused = node.contains(document.activeElement) ? document.activeElement : null;
      offers = to; offered.hidden = to === null; node.classList.toggle('offers', to !== null);
      if (to !== null) offered.replaceChildren(h('span', {}, to === i + 1 ? 'Next video' : `Video ${to + 1}`, h('span', { class: 'offer-name' }, `: ${videos[to].title}`)), icon('next'));
      /* What is hidden now must not take the keyboard focus with it. In a narrow window "Next video" takes the place of the speed */
      if (to === null && focused === offered) focus(true);
      if (to !== null && focused && !focused.getClientRects().length) offered.focus({ preventScroll: true });
    };
    return { node, way: h('div', { class: 'way' }, node), take, giveBack, focus, offer };
  };

  /* Lets one video slide to its new place. was, is = { top, bottom, seen } before and after the change. If it would appear or vanish in the middle of the screen, it fades. One that leaves is in front of the others */
  const slide = (node, { from, to }, was, is) => node.animate({
    transform: [from, to].map((y) => `translateY(${y}px)`), visibility: ['visible', 'visible'], ...(!is.seen && { zIndex: [2, 2] }),
    opacity: [!was.seen && onScreen(is, from) ? 0 : 1, 1, !is.seen && onScreen(is, to) ? 0 : 1],
  }, SLIDE);

  /* The left side with all videos. kept = the video that stays at the top because it plays, or null */
  const makeStage = (article, videos, actions) => {
    const films = videos.map((_, i) => makeFilm(videos, i, actions)), nodes = films.map((f) => f.node);
    const node = h('aside', { class: 'stage', id: 'study-video', 'aria-label': 'Videos' }, films.map((f) => f.way));
    const NEAR = 2; /* Pixels. Half pixels must not decide whether a video is at the top */
    let kept = null, top = 0, lead = 0, slides = [];

    /* Where the videos have their place now, in the window. When the page has scrolled to a heading, its video is exactly at the top. The first one is there from the beginning */
    const starts = () => videos.map(({ heading }, i) => (i ? heading.getBoundingClientRect().top - lead : article.getBoundingClientRect().top));
    const setWays = () => {
      top = pixels(nodes[0], 'top'); lead = pixels(root, 'scrollPaddingTop') - top;
      const all = article.getBoundingClientRect(), ways = S.ways({ starts: starts().map((y) => y - all.top), heights: nodes.map((e) => e.offsetHeight), end: all.height });
      films.forEach(({ way }, i) => { const { top: from, height } = i === kept ? { top: 0, height: all.height } : ways[i]; Object.assign(way.style, { top: `${from}px`, height: `${height}px` }); });
    };
    /* The place of a video is on the screen, but it has not come to the top yet */
    const coming = (i) => { const start = starts()[i]; return start > top + NEAR && start < innerHeight; };

    /* What you see of every video. On two sides you see only the kept one, on a phone the others go on behind it */
    const look = () => {
      const all = nodes.map((e) => e.getBoundingClientRect()), free = ({ bottom }) => kept === null || (!twoSides.matches && bottom > all[kept].bottom + NEAR);
      return all.map((r, i) => ({ top: r.top, bottom: r.bottom, seen: i === kept || (onScreen(r) && free(r)) }));
    };
    /* The number of the video that stands at the top */
    const atTop = (places = look()) => kept ?? Math.max(0, places.findLastIndex((p) => p.top <= top + NEAR));
    /* The Tab key must not jump to videos out of sight. If the focus was on one of them, the next Tab goes on with the visible one */
    const rest = (places) => places.forEach(({ seen }, i) => { if (nodes[i].inert === seen) nodes[i].inert = !seen; });
    /* When nothing slides. Until then a video that leaves keeps its "Next video", because without it everything below would jump */
    const tidy = () => { if (slides.some((one) => one.playState === 'running')) return; rest(look()); films.forEach((film, i) => { if (i !== kept) film.offer(null); }); };

    /* change() moves the videos. This shows the movement, so that nothing changes in one moment */
    const glide = (change) => {
      const before = look(); slides.forEach((one) => one.cancel()); /* A new slide goes on from the middle of an old one */
      const out = atTop(look()); change();
      const after = look(), moves = noMotion.matches ? null : S.slides({ before, after, out, into: atTop(after) });
      rest(after); slides = (moves || []).flatMap((move, i) => (move ? [slide(nodes[i], move, before[i], after[i])] : []));
      slides.forEach((one) => one.addEventListener('finish', tidy)); tidy();
    };
    const show = (now) => {
      kept = now.kept; node.classList.toggle('keeps', kept !== null); nodes.forEach((e, i) => e.classList.toggle('kept', i === kept));
      if (kept !== null) films[kept].offer(now.offer);
      setWays();
    };
    return {
      node, nodes, setWays, show, glide, tidy, coming, atTop,
      height: () => nodes[0].offsetHeight, focus: (i, forward) => films[i].focus(forward),
      take: () => films.forEach((f) => f.take()), giveBack: () => films.forEach((f) => f.giveBack()),
    };
  };

  /* The line between both sides. hold() remembers the text that is read now and returns a function that puts it back to its place.
     lighten() makes the page fast while the line moves and returns a function that ends this */
  const makeLine = (article, { hold, lighten }) => {
    const node = h('div', { class: 'split', role: 'separator', tabindex: 0, 'aria-orientation': 'vertical', 'aria-controls': 'study-video', 'aria-label': 'Width of the video', title: 'Move this line to change both sides. Double-click: both sides equal' });
    const total = () => article.clientWidth - node.offsetWidth;
    let percent = S.HALF, stop = () => {}; /* stop ends a movement of the line */
    const set = (wanted) => {
      percent = S.fit(wanted, total()); article.style.setProperty('--video', percent);
      Object.entries({ min: 0, now: percent, max: 100 }).forEach(([name, value]) => node.setAttribute(`aria-value${name}`, Math.round(S.fit(value, total()))));
    };
    const fit = () => { if (twoSides.matches) set(store.get('split', S.HALF)); };
    const move = (wanted) => { const back = hold(); set(wanted); back(); store.set('split', percent); };

    const KEYS = { ArrowLeft: () => percent - KEY_STEP, ArrowRight: () => percent + KEY_STEP, Home: () => 0, End: () => 100 };
    /* Alt + arrow and the like belong to the browser */
    node.addEventListener('keydown', (e) => { if (KEYS[e.key] && !e.altKey && !e.ctrlKey && !e.metaKey) { e.preventDefault(); move(KEYS[e.key]()); } });
    node.addEventListener('dblclick', () => move(S.HALF));
    node.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      stop();
      const start = percent, back = hold(), taken = e.clientX - node.getBoundingClientRect().left, left = article.getBoundingClientRect().left, done = new AbortController(), whole = lighten();
      stop = () => { stop = () => {}; done.abort(); whole(); back(); root.classList.remove('dragging'); if (percent !== start) store.set('split', percent); };
      node.setPointerCapture(e.pointerId); root.classList.add('dragging'); back();
      node.addEventListener('pointermove', ({ clientX }) => { set((100 * (clientX - taken - left)) / total()); back(); }, { signal: done.signal });
      node.addEventListener('lostpointercapture', () => stop(), { signal: done.signal });
    });
    return { node, fit, stop: () => stop() };
  };

  /* The text on the right: what you read now, and how it keeps its place. covered() = the height of the video that stands over the text on a phone, otherwise 0 */
  const makeText = (article, videos, covered) => {
    const taken = new Set(videos.flatMap(({ figure, solution }) => [figure, solution]));
    /* Where the visible text begins, and the line at which you read */
    const textTop = () => header.getBoundingClientRect().bottom + covered();
    const readingLine = () => { const from = textTop(); return from + READ_AT * (innerHeight - from); };
    /* The number of the video whose text is read now */
    const reading = () => { const line = readingLine(); return Math.max(0, videos.findLastIndex((v) => v.heading.getBoundingClientRect().top <= line)); };

    const rows = () => [...article.querySelectorAll('.head > *, .content > *, .content > :first-child > *')].filter((e) => !taken.has(e));
    const hold = () => {
      if (scrollY < 1) return () => scrollTo(0, 0);
      const line = readingLine(), from = textTop(), GAP = 20;
      const row = rows().findLast((e) => e.getClientRects().length && e.getBoundingClientRect().top <= line);
      if (!row) return () => {};
      /* The row is not visible when only a video follows it. Then it moves to the top of the text */
      const { top, bottom } = row.getBoundingClientRect(), below = bottom < from + GAP ? GAP : top - from;
      return () => scrollBy(0, row.getBoundingClientRect().top - textTop() - below);
    };
    /* A whole lecture is too much work for every step of the line. So only the text near the window follows at once, the rest keeps its old height until the end */
    const lighten = () => {
      const far = rows().map((e) => [e, e.getBoundingClientRect()]).filter(([, { top, bottom }]) => bottom < 0 || top > innerHeight);
      far.forEach(([e, { height }]) => { e.style.containIntrinsicHeight = `${height}px`; e.classList.add('far'); });
      return () => far.forEach(([e]) => { e.style.containIntrinsicHeight = ''; e.classList.remove('far'); });
    };
    return { reading, hold, lighten };
  };

  const makeView = (lesson, article) => {
    const videos = videosOf(lesson, article), { reading, hold, lighten } = makeText(article, videos, () => (open && !twoSides.matches ? stage.height() : 0));
    let now = { kept: null, offer: null }, open = null;

    const show = (next) => { now = next; stage.show(now); };
    const follow = () => {
      const playing = videos.findIndex(({ video }) => !video.paused);
      /* On a phone a video can start further down in the text. It is kept as soon as it has come to the top */
      const kept = playing < 0 || (!twoSides.matches && stage.coming(playing)) ? now.kept : playing;
      const next = kept === null ? now : S.choose({ kept, reading: reading(), used: inUse(videos[kept].video), near: twoSides.matches && stage.coming(kept) });
      if (next.kept !== now.kept) stage.glide(() => show(next)); else if (next.offer !== now.offer) show(next);
      stage.tidy();
    };
    /* Somebody chooses a video. along = the text goes to its heading. If they were watching, the new one plays at once. A browser may refuse that, then its play button is still there */
    const change = (i, along) => {
      const old = videos.find(({ video }) => !video.paused), focused = stage.node.contains(document.activeElement), forward = i > stage.atTop();
      stage.glide(() => { old?.video.pause(); if (along) videos[i].heading.scrollIntoView(); stage.nodes[i].scrollTop = 0; show({ kept: old || !along ? i : null, offer: null }); });
      if (old) videos[i].video.play().catch(() => {});
      if (focused) stage.focus(i, forward);
    };

    /* With an arrow the text goes along, with "Next video" it stays where you read. But on a phone a video has its place in the text. If this is still coming up, the text goes along, too:
       otherwise the place would be empty, and after a stop the video would fall back into it */
    const stage = makeStage(article, videos, { go: (i) => change(i, true), accept: (i) => change(i, !twoSides.matches && stage.coming(i)) });
    const line = makeLine(article, { hold, lighten });
    const settle = () => { stage.take(); line.fit(); stage.show(now); };

    let waiting = false;
    const later = () => { if (waiting) return; waiting = true; requestAnimationFrame(() => { waiting = false; if (open) follow(); }); };
    const enter = () => {
      const back = hold(), playing = videos.findIndex((v) => !v.video.paused);
      now = { kept: playing < 0 ? null : playing, offer: null }; open = new AbortController();
      const { signal } = open, size = new ResizeObserver(() => { stage.setWays(); later(); });
      article.prepend(stage.node, line.node); root.classList.add('studying'); settle(); back(); follow();
      addEventListener('scroll', later, { passive: true, signal }); addEventListener('resize', () => { line.fit(); later(); }, { signal });
      twoSides.addEventListener('change', settle, { signal });
      /* Also for the play button of headphones: it starts the last video again, even if it is out of sight. Then its picture comes back, too */
      videos.forEach(({ video }) => video.addEventListener('play', follow, { signal }));
      /* The text gets longer or shorter, for example when a solution is opened: then the headings have a new place */
      [article, ...stage.nodes].forEach((e) => size.observe(e)); signal.addEventListener('abort', () => size.disconnect());
    };
    const end = () => { open?.abort(); open = null; root.classList.remove('studying', 'dragging'); };
    const leave = () => { line.stop(); const back = hold(); stage.giveBack(); stage.node.remove(); line.node.remove(); end(); back(); };
    return { enter, leave, end };
  };

  let view = null; /* The lecture that is open now, or null if it has no study view */
  const label = () => {
    const on = root.classList.contains('studying'), text = on ? 'Normal view' : 'Study view';
    toggle.replaceChildren(icon(on ? 'page' : 'split'), h('span', {}, text)); toggle.setAttribute('aria-label', text);
  };
  toggle.addEventListener('click', () => {
    const on = !root.classList.contains('studying');
    store.set('study', on); if (on) view.enter(); else view.leave(); label();
  });

  /* app.js calls this after every change of the page. lesson = the lecture that is open, or nothing */
  W.study = (lesson) => {
    view?.end(); view = lesson && S.has(lesson) ? makeView(lesson, document.querySelector('.lesson')) : null;
    toggle.hidden = !view; root.classList.toggle('can-study', !!view);
    if (view && store.get('study', false) === true) view.enter();
    label();
  };
})(globalThis.DL);
