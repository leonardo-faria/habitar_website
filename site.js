(function () {
  var hero = document.querySelector('.hero');
  var cue = document.querySelector('.scroll-cue');
  if (!hero) return; // páginas sem capa
  var ticking = false;

  // cached so the fade rate doesn't shift when mobile chrome hides
  var fadeOver = window.innerHeight * 0.8;
  window.addEventListener('orientationchange', function () {
    setTimeout(function () { fadeOver = window.innerHeight * 0.8; update(); }, 200);
  });

  function update() {
    var progress = Math.min(window.scrollY / fadeOver, 1);
    // fade from full down to a faint watermark (0.06), staying pinned
    hero.style.opacity = (1 - progress * 0.94).toFixed(3);
    // once scrolled, stop the faded cue from catching clicks over content
    if (cue) cue.style.pointerEvents = progress > 0.2 ? 'none' : 'auto';
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();

// --- Lightbox: click a zoomable image (or the poster) to view it large ---
(function () {
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var lbImg = lb.querySelector('img');

  function open(src, alt) {
    lbImg.src = src;
    lbImg.alt = alt || '';
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    lbImg.removeAttribute('src');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.zoomable').forEach(function (img) {
    img.addEventListener('click', function () {
      open(img.dataset.full || img.currentSrc || img.src, img.alt);
    });
  });

  lb.addEventListener('click', close);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && lb.classList.contains('open')) close();
  });
})();
