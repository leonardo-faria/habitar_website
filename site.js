// --- Modo claro / escuro ---
(function () {
  var root = document.documentElement, header = document.querySelector('.site-header');
  if (!header) return;
  var LUA = '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>';
  var SOL = '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M5.3 18.7l1.5-1.5M17.2 6.8l1.5-1.5"/>';
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'tema-btn';
  header.appendChild(b);

  function guardado() { try { return localStorage.getItem('tema'); } catch (e) { return null; } }
  function aplicar(t) {
    root.setAttribute('data-tema', t);
    var escuro = t === 'escuro', nome = escuro ? 'Mudar para modo claro' : 'Mudar para modo escuro';
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (escuro ? SOL : LUA) + '</svg>';
    b.setAttribute('aria-label', nome); b.title = nome;
  }
  aplicar(root.getAttribute('data-tema') === 'escuro' ? 'escuro' : 'claro');

  b.addEventListener('click', function () {
    var t = root.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
    aplicar(t);
    try { localStorage.setItem('tema', t); } catch (e) {}
  });

  // sem escolha feita, acompanha o aparelho
  var mq = window.matchMedia && matchMedia('(prefers-color-scheme: dark)');
  if (mq && mq.addEventListener) mq.addEventListener('change', function (e) {
    if (!guardado()) aplicar(e.matches ? 'escuro' : 'claro');
  });
})();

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

// --- Lightbox com galeria: clicar numa foto abre-a em grande; setas, teclado
//     ou deslizar o dedo passam à seguinte/anterior dentro do mesmo grupo ---
(function () {
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var lbImg = lb.querySelector('img');

  function btn(cls, label, text) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = text;
    lb.appendChild(b); return b;
  }
  var prevBtn = btn('lb-prev', 'Foto anterior', '&#8249;');
  var nextBtn = btn('lb-next', 'Foto seguinte', '&#8250;');
  var closeBtn = btn('lb-close', 'Fechar', '&times;');
  var counter = document.createElement('p');
  counter.className = 'lb-counter'; lb.appendChild(counter);

  var group = [], index = 0;
  function srcOf(img) { return img.dataset.full || img.currentSrc || img.src; }

  function show(i) {
    index = (i + group.length) % group.length;
    var img = group[index];
    lbImg.src = srcOf(img);
    lbImg.alt = img.alt || '';
    var many = group.length > 1;
    prevBtn.hidden = nextBtn.hidden = counter.hidden = !many;
    counter.textContent = (index + 1) + ' / ' + group.length;
    if (many) { // pré-carregar as vizinhas
      [index + 1, index - 1].forEach(function (j) {
        new Image().src = srcOf(group[(j + group.length) % group.length]);
      });
    }
  }

  function open(img) {
    var grid = img.closest('.evento-fotos-grid');
    group = grid ? Array.prototype.slice.call(grid.querySelectorAll('.zoomable')) : [img];
    show(group.indexOf(img));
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
    img.addEventListener('click', function () { open(img); });
  });

  prevBtn.addEventListener('click', function (e) { e.stopPropagation(); show(index - 1); });
  nextBtn.addEventListener('click', function (e) { e.stopPropagation(); show(index + 1); });
  closeBtn.addEventListener('click', function (e) { e.stopPropagation(); close(); });
  // clicar na própria foto passa à seguinte; clicar no fundo escuro fecha
  lbImg.addEventListener('click', function (e) {
    e.stopPropagation();
    if (group.length > 1) show(index + 1); else close();
  });
  lb.addEventListener('click', close);

  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight' && group.length > 1) show(index + 1);
    else if (e.key === 'ArrowLeft' && group.length > 1) show(index - 1);
  });

  // deslizar o dedo (telemóvel)
  var x0 = null, y0 = null;
  lb.addEventListener('touchstart', function (e) {
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null || group.length < 2) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      e.preventDefault(); // não fechar com o "clique" do fim do gesto
      show(dx < 0 ? index + 1 : index - 1);
    }
  });
})();
