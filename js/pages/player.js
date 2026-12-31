/* Everything around a video: go on where you stopped, the speed, and the mark "watched" */
(function (DL) {
  const { h, icon, store, button, select } = DL.ui, V = DL.watch, W = DL.site;
  const SPEEDS = [0.75, 1, 1.15, 1.25, 1.5, 1.75, 2], SAVE_EVERY = 5000;
  const setSaved = (saved) => store.set('videos', saved), nameOf = (video) => video.getAttribute('src').replace(/^.*\/|\.mp4$/g, '');
  const speed = () => { const v = store.get('speed', 1); return SPEEDS.includes(v) ? v : 1; };

  W.watched = () => store.get('videos', {});
  W.nextVideo = () => V.next(DL.videos(), W.watched());
  W.videoState = (name) => {
    const { at, done } = W.watched()[name] || {};
    return at ? `Stopped at ${V.clock(at)}` : done ? [icon('check'), 'Watched'] : null;
  };

  /* Pictures of videos further down are loaded when you come near them */
  const lazyPosters = (videos) => {
    const near = new IntersectionObserver((entries) => entries.filter((e) => e.isIntersecting).forEach(({ target }) => { target.poster = target.dataset.poster; near.unobserve(target); }), { rootMargin: '800px 0px' });
    videos.forEach((v) => { v.dataset.poster = v.getAttribute('poster'); v.removeAttribute('poster'); near.observe(v); });
  };

  const setup = (video, all, onchange) => {
    const name = nameOf(video), text = h('span', { class: 'video-state' }); let last = 0;
    const paint = () => {
      const { at, done } = W.watched()[name] || {};
      text.replaceChildren(...[W.videoState(name) || 'Not watched yet'].flat()); text.classList.toggle('ok', !!done && !at);
      mark.textContent = done ? 'Mark as not watched' : 'Mark as watched'; onchange(name);
    };
    const note = () => { last = Date.now(); setSaved(V.note(W.watched(), name, video.currentTime, video.duration, last)); paint(); };
    const mark = button('', () => { setSaved(V.mark(W.watched(), name, !W.watched()[name]?.done, Date.now())); paint(); }, 'quiet');
    const rate = select('Speed', SPEEDS.map((v) => [v, `${v}×`]), speed(), (v) => { store.set('speed', +v); all.forEach((x) => x.setSpeed(+v)); });
    video.setSpeed = (v) => { video.defaultPlaybackRate = v; video.playbackRate = v; rate.querySelector('select').value = v; };
    video.setSpeed(speed());
    video.addEventListener('loadedmetadata', () => { const at = W.watched()[name]?.at; if (at && at < video.duration) video.currentTime = at; });
    video.addEventListener('timeupdate', () => { if (!video.paused && Date.now() - last > SAVE_EVERY) note(); });
    video.addEventListener('pause', note);
    /* The menu of the player can change the speed, too */
    video.addEventListener('ratechange', () => { const v = video.playbackRate; if (v !== speed() && SPEEDS.includes(v)) { store.set('speed', v); all.forEach((x) => x.setSpeed(v)); } });
    /* Only one video speaks at a time */
    video.addEventListener('play', () => all.forEach((v) => { if (v !== video) v.pause(); }));
    video.closest('figure').append(h('div', { class: 'video-bar' }, text, rate, mark));
    paint();
  };
  W.players = (root, onchange = () => {}) => {
    const videos = [...root.querySelectorAll('.lesson-video video')];
    lazyPosters(videos); videos.forEach((v) => setup(v, videos, onchange));
  };
})(globalThis.DL);
