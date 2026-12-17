/* Living scenery for the home page: rolling waves between sections and a little
   life down both sides of each one. Decoration only; the page reads fine without it. */
(function () {
  var home = document.body.classList.contains('home');
  var art = window.keArt;
  if (!home || !art) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    node.className = cls;
    node.setAttribute('aria-hidden', 'true');
    if (html) node.innerHTML = html;
    return node;
  }
  // one of the drawings (feet at 0,0) framed in its own little picture
  function pic(name, box, cls, style) {
    return '<svg class="bit ' + cls + '" viewBox="' + box + '" style="' + style + '" focusable="false"><g>' + art[name] + '</g></svg>';
  }
  var many = function (n, make) { var out = ''; for (var i = 0; i < n; i++) out += make(i); return out; };
  var rand = function (a, b) { return (a + Math.random() * (b - a)).toFixed(1); };

  var tree = function (name, side, x, w, delay) { return pic(name, '-28 -82 56 82', 'sway', side + ':' + x + ';bottom:0;width:' + w + 'px;animation-delay:-' + delay + 's'); };
  var tufts = function () { return many(14, function (i) { return pic('tuft', '-12 -19 26 20', 'sway', (i % 2 ? 'right' : 'left') + ':' + (Math.floor(i / 2) * 2.3) + '%;bottom:-2px;width:' + rand(26, 46) + 'px;animation-delay:-' + rand(0, 4) + 's'); }); };

  /* ---------- each section has its own world ---------- */
  var WORLDS = {
    // a meadow: trees at both edges, grass, butterflies
    mission: tree('round', 'left', '1%', 130, 0) + tree('pine', 'left', '8%', 80, 2) + tree('blossom', 'right', '2%', 120, 1) + tree('round', 'right', '9%', 74, 3) + tufts() +
      pic('butterfly', '-13 -12 26 20', 'flit', 'left:7%;top:26%;width:34px') + pic('butterfly', '-13 -12 26 20', 'flit', 'right:9%;top:42%;width:28px;animation-delay:-3s'),
    // a forest edge with birds overhead
    care: tree('pine', 'left', '0', 96, 1) + tree('pine', 'left', '4%', 66, 3) + tree('pine', 'right', '0', 100, 2) + tree('pine', 'right', '4.5%', 60, 0) +
      pic('bird', '-15 -12 30 16', 'soar', 'top:9%;width:40px') + pic('bird', '-15 -12 30 16', 'soar', 'top:15%;width:28px;animation-delay:-9s'),
    // evening: fireflies and blossom petals rising down the sides
    belief: many(26, function (i) { return '<i class="spark" style="' + (i % 2 ? 'right' : 'left') + ':' + rand(1, 22) + '%;animation-delay:-' + rand(0, 12) + 's;animation-duration:' + rand(9, 16) + 's"></i>'; }) +
      tree('blossom', 'left', '2%', 150, 0) + tree('blossom', 'right', '2%', 130, 2),
    // under the water: fish crossing and bubbles rising
    notify: ['fish', 'silver', 'goldfish', 'bluefish', 'silver', 'rohu', 'fish'].map(function (name, i) {
      return pic(name, '-26 -14 44 28', 'dart', 'top:' + (8 + i * 13) + '%;width:' + (34 + (i % 3) * 14) + 'px;animation-duration:' + (19 + i * 4) + 's;animation-delay:-' + i * 5 + 's');
    }).join('') + many(18, function (i) { return '<i class="bubble" style="left:' + rand(1, 98) + '%;width:' + (5 + i % 4 * 3) + 'px;height:' + (5 + i % 4 * 3) + 'px;animation-delay:-' + rand(0, 10) + 's"></i>'; })
  };

  /* ---------- waves ---------- */
  // one wave shape, repeated; sliding it by a whole wavelength loops without a seam
  var shape = 'M0 40' + many(8, function (i) { return ' Q' + (i * 360 + 90) + ' 8 ' + (i * 360 + 180) + ' 40 T' + (i * 360 + 360) + ' 40'; }) + ' V80 H0Z';
  function waves(into) {
    into.insertBefore(el('div', 'waves', '<svg viewBox="0 0 2880 80" preserveAspectRatio="none" focusable="false">' +
      ['back', 'mid', 'front'].map(function (n) { return '<g class="roll ' + n + '"><path d="' + shape + '"/></g>'; }).join('') + '</svg>'), into.firstChild);
  }

  var sections = [];
  var found = {
    mission: document.getElementById('mission'),
    care: document.getElementById('care'),
    belief: (document.querySelector('.belief') || {}).parentNode,
    notify: document.getElementById('notify')
  };
  Object.keys(found).forEach(function (name) {
    var section = found[name];
    if (!section) return;
    section.classList.add('world', 'world-' + name);
    section.insertBefore(el('div', 'scene', WORLDS[name]), section.firstChild);
    waves(section);
    sections.push(section);
  });
  var footer = document.querySelector('.site-footer');
  if (footer) { footer.classList.add('world', 'world-footer'); waves(footer); sections.push(footer); }

  // cards get their own weather
  var cards = document.querySelectorAll('.care-card');
  [
    many(5, function (i) { return '<i class="leaf" style="left:' + (8 + i * 21) + '%;animation-delay:-' + i * 1.7 + 's"></i>'; }),
    '<svg viewBox="0 0 400 90" preserveAspectRatio="none" focusable="false">' + many(3, function (i) { return '<path class="tide t' + i + '" d="M-200 ' + (34 + i * 16) + many(8, function () { return ' q25 -16 50 0 t50 0'; }) + ' V90 H-200Z"/>'; }) + '</svg>',
    pic('rabbit', '-22 -48 46 48', 'wander', 'width:46px;bottom:6px') + pic('deer', '-34 -92 90 92', 'wander', 'width:70px;bottom:6px;animation-delay:-9s')
  ].forEach(function (html, i) { if (cards[i]) cards[i].appendChild(el('div', 'card-life card-life-' + i, html)); });

  if (calm) return;

  // only animate what is on screen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.classList.toggle('awake', e.isIntersecting); }); }, { rootMargin: '80px' });
    sections.forEach(function (s) { io.observe(s); });
  } else sections.forEach(function (s) { s.classList.add('awake'); });

  // the waves swell while you scroll and settle when you stop
  var last = window.scrollY, swell = 0, running = false;
  function settle() {
    var now = window.scrollY;
    swell = Math.min(1, swell * 0.93 + Math.abs(now - last) / 260);
    last = now;
    document.documentElement.style.setProperty('--swell', swell.toFixed(3));
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      // the side scenery drifts a little slower than the page
      s.style.setProperty('--drift', ((r.top + r.height / 2 - window.innerHeight / 2) * 0.05).toFixed(1) + 'px');
    });
    if (swell > 0.004) requestAnimationFrame(settle); else running = false;
  }
  window.addEventListener('scroll', function () { if (!running) { running = true; requestAnimationFrame(settle); } }, { passive: true });
  settle();
})();
