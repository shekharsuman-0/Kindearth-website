/* Motion and playful touches. The page reads and works fine without this file. */
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s) { return document.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---- toggle squash: the knob stretches while it travels, then lands round ---- */
  function squash(t) {
    t.classList.remove('is-moving');
    void t.offsetWidth;
    t.classList.add('is-moving');
  }
  window.keSquash = squash;

  /* ---- night mode: the new theme spreads out from the switch like ink ---- */
  var sw = $('.theme-switch');
  if (sw) {
    var isNight = function () { return root.getAttribute('data-theme') === 'night'; };
    var paint = function () { sw.setAttribute('aria-checked', String(isNight())); };
    sw.hidden = false;
    paint();
    sw.addEventListener('click', function () {
      var next = !isNight();
      var apply = function () {
        if (next) root.setAttribute('data-theme', 'night'); else root.removeAttribute('data-theme');
        try { localStorage.setItem('ke-theme', next ? 'night' : 'day'); } catch (e) {}
        paint();
        squash(sw);
      };
      if (calm || !document.startViewTransition) { apply(); return; }
      var r = sw.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(apply).ready.then(function () {
        root.animate(
          { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + far + 'px at ' + x + 'px ' + y + 'px)'] },
          { duration: 650, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' }
        );
      }).catch(function () {});
    });
  }

  /* ---- magnetic buttons (mouse only) ---- */
  if (finePointer && !calm) {
    all('[data-magnetic]').forEach(function (btn) {
      var label = document.createElement('span');
      label.className = 'btn-label';
      while (btn.firstChild) label.appendChild(btn.firstChild);
      btn.appendChild(label);
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.style.transform = 'translate(' + dx * 7 + 'px,' + dy * 5 + 'px)';
        label.style.transform = 'translate(' + dx * 4 + 'px,' + dy * 3 + 'px)';
      });
      btn.addEventListener('pointerleave', function () { btn.style.transform = ''; label.style.transform = ''; });
    });
  }

  /* ---- menu highlight: the front edge moves first, the back catches up ---- */
  var links = $('.nav-links');
  var glide = $('.nav-glide');
  if (links && glide) {
    var anchors = all('.nav-links a');
    var current = null, last = 0;
    var move = function (a) {
      if (!a) { glide.style.opacity = '0'; return; }
      var left = a.offsetLeft, right = links.offsetWidth - left - a.offsetWidth;
      glide.classList.toggle('go-left', left < last);
      glide.style.left = left + 'px';
      glide.style.right = right + 'px';
      glide.style.opacity = '1';
      last = left;
    };
    anchors.forEach(function (a) {
      a.addEventListener('pointerenter', function () { move(a); });
      a.addEventListener('focus', function () { move(a); });
    });
    links.addEventListener('pointerleave', function () { move(current); });
    var sections = anchors.map(function (a) { return document.getElementById(a.hash.slice(1)); });
    var spy = function () {
      var line = innerHeight * 0.4, found = null;
      sections.forEach(function (s, i) {
        if (!s) return;
        var r = s.getBoundingClientRect();
        if (r.top <= line && r.bottom > line) found = anchors[i];
      });
      if (found !== current) { current = found; move(current); }
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
  }

  /* ---- phone menu: grows out of the button that opened it ---- */
  var mb = $('.menu-button'), menu = $('.phone-menu');
  if (mb && menu) {
    mb.hidden = false;
    var setOpen = function (open) {
      if (open) menu.style.transformOrigin = (mb.offsetLeft + mb.offsetWidth / 2 - menu.offsetLeft) + 'px 0';
      mb.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    };
    mb.addEventListener('click', function () { setOpen(!menu.classList.contains('open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setOpen(false); mb.focus(); }
    });
  }

  /* ---- headline: letters scramble once, then settle. Widths are locked so nothing jumps ---- */
  var h1 = $('[data-decode]');
  if (h1 && !calm) {
    var start = function () {
      var text = h1.textContent;
      var cells = [];
      h1.setAttribute('aria-label', text);
      h1.textContent = '';
      text.split(' ').forEach(function (word, i) {
        if (i) h1.appendChild(document.createTextNode(' '));
        var w = document.createElement('span');
        w.className = 'word';
        w.setAttribute('aria-hidden', 'true');
        word.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.textContent = ch;
          w.appendChild(s);
          cells.push({ el: s, ch: ch });
        });
        h1.appendChild(w);
      });
      var widths = cells.map(function (c) { return c.el.getBoundingClientRect().width; });
      cells.forEach(function (c, i) { c.el.className = 'cell'; c.el.style.width = widths[i] + 'px'; });
      var pool = 'abcdefghikmnorstuvwy';
      var t0 = performance.now(), tick = 0;
      var finish = function () { h1.textContent = text; h1.removeAttribute('aria-label'); };
      var frame = function (now) {
        var done = (now - t0) / 1100;
        if (done >= 1) return;
        if (tick++ % 3 === 0) {
          cells.forEach(function (c, i) {
            c.el.textContent = i / cells.length < done ? c.ch : pool[Math.floor(Math.random() * pool.length)];
          });
        }
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      setTimeout(finish, 1200); // runs even if the tab is in the background
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  }

  /* ---- liquid heart: purely for delight, nothing is sent or counted ---- */
  var heart = $('.heart-button');
  if (heart) {
    var note = $('.heart-note');
    heart.hidden = false;
    heart.addEventListener('click', function () {
      var full = heart.getAttribute('aria-pressed') !== 'true';
      heart.setAttribute('aria-pressed', String(full));
      note.textContent = full ? 'The planet felt that. Now go say hello to a tree.' : 'Tap to send a little love to the planet.';
    });
  }
})();
