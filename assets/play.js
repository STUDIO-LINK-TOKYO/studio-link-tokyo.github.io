(() => {
  const toys = Array.from(document.querySelectorAll('.grid li'));
  const filters = document.querySelector('.switches');
  filters.hidden = false;
  for (const choice of filters.children) {
    choice.addEventListener('click', () => {
      const group = choice.dataset.group;
      for (const button of filters.children) button.setAttribute('aria-pressed', String(button === choice));
      for (const toy of toys) toy.hidden = group !== 'all' && toy.dataset.set !== group;
      document.querySelector('#results').textContent = toys.filter(toy => !toy.hidden).length + ' toys shown';
    });
  }

  const screen = document.querySelector('#screen');
  if (typeof screen.showModal !== 'function') return;
  const clip = screen.querySelector('video');
  const notice = screen.querySelector('#notice');
  const head = screen.querySelector('h2');
  const launch = Array.from(document.querySelectorAll('.toy'));
  const captions = clip.addTextTrack('captions', 'English', 'en');
  let chosen, session = 0;
  function stop() {
    ++session;
    clip.pause();
    clip.removeAttribute('src');
    clip.load();
  }
  function play() {
    stop();
    const current = session;
    const single = chosen.dataset.play !== 'all';
    head.textContent = single ? chosen.querySelector('h3').textContent : 'Everyday Fidgets';
    notice.textContent = single ? chosen.querySelector('.toy-id').textContent + ' · ' + chosen.querySelector('p').textContent
      : 'Flip Phone, Music Player and Click Pen are free. The other nine require one purchase.';
    clip.src = chosen.getAttribute('href');
    if (typeof VTTCue !== 'undefined') {
      captions.mode = 'hidden';
      for (const cue of Array.from(captions.cues || [])) captions.removeCue(cue);
      const shots = single ? [chosen] : launch;
      shots.forEach((link, j) => captions.addCue(new VTTCue(j*2 + 0.025, j*2 + 1.97, link.dataset.caption)));
      captions.mode = 'showing';
    }
    clip.play().catch(error => {
      if (current !== session || error.name === 'AbortError') return;
      notice.textContent = error.name === 'NotAllowedError' ? 'Press play in the video to start.'
        : 'This video could not load. Try Replay or open the page in Safari.';
    });
  }
  for (const button of document.querySelectorAll('[data-play]')) {
    button.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      chosen = button;
      screen.showModal();
      play();
    });
  }
  screen.querySelector('.close').addEventListener('click', () => screen.close());
  screen.querySelector('.again').addEventListener('click', play);
  screen.addEventListener('close', stop);
  screen.addEventListener('click', e => {
    const area = screen.getBoundingClientRect();
    if (e.target === screen && (e.clientX < area.left || e.clientX > area.right || e.clientY < area.top || e.clientY > area.bottom)) screen.close();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) clip.pause(); });
})();
