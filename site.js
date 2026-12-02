/* Otonagi site: small touches, following the UI principles in the app repo's UI-PRINCIPLES.md.
   Everything here respects prefers-reduced-motion and works without it. */
(function () {
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mood cards turn over. A short pulse confirms the tap (1), and the other cards step back (6) via CSS.
  document.querySelectorAll('.flip').forEach(function (c) {
    c.addEventListener('click', function () {
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      if (still) return;
      c.classList.remove('pulse'); void c.offsetWidth; c.classList.add('pulse');
    });
    c.addEventListener('animationend', function () { c.classList.remove('pulse'); });
  });

  // Sleep video: the poster answers at once (10), then YouTube crossfades in over it with a soft blur (3)
  // in the same box (2), instead of a hard swap to a black frame.
  document.querySelectorAll('.yt').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      if (a.classList.contains('loading')) return;
      a.classList.add('loading');
      var f = document.createElement('iframe');
      f.className = 'yt-frame';
      f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0&modestbranding=1';
      f.title = a.dataset.title;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      var done = false;
      function show() {
        if (done) return; done = true;
        f.classList.add('on');
        setTimeout(function () { a.remove(); f.classList.add('settled'); }, still ? 0 : 450);
      }
      f.addEventListener('load', show);
      setTimeout(show, 4000);
      a.insertAdjacentElement('afterend', f);
    });
  });

  // Content wipes up into view once as you scroll to it (5). Off with Reduce Motion.
  if (still || !('IntersectionObserver' in window)) return;
  var items = document.querySelectorAll('.feature, .phone, .plan, .video, .doc .summary');
  if (!items.length) return;
  document.documentElement.classList.add('reveals');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach(function (el, i) {
    // Already on screen at load: show right away, no wipe.
    if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
    else io.observe(el);
  });
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('ready'); }); });
})();
