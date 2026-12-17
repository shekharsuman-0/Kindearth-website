/* Grow Mode: the hills become a small world you can plant. Nothing is saved or sent. */
(function () {
  var hero = document.querySelector('.hero');
  var svg = document.querySelector('.landscape');
  var box = document.querySelector('.grow-switch');
  if (!hero || !svg || !box) return;
  var NS = 'http://www.w3.org/2000/svg';
  var byId = function (id) { return document.getElementById(id); };
  var back = byId('grown-back'), front = byId('grown-front'), ripples = byId('ripples'), birds = byId('new-birds');
  var panel = document.querySelector('.grow-panel'), status = document.querySelector('.grow-status');
  var toggle = box.querySelector('.toggle');
  var trees = 0, MAX = 60, on = false;

  function make(tag, attrs, parent) {
    var el = document.createElementNS(NS, tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  // In Grow Mode the picture gets taller, so widen the view upwards into the sky
  function fit() {
    if (!on) { svg.setAttribute('viewBox', '0 0 1440 240'); return; }
    var cw = svg.clientWidth, ch = svg.clientHeight;
    if (!cw || !ch) return;
    var w = Math.min(1440, Math.max(cw < 640 ? 440 : 600, cw)), h = w * ch / cw;
    svg.setAttribute('viewBox', (720 - w / 2) + ' ' + (240 - h) + ' ' + w + ' ' + h);
  }

  function say() {
    status.textContent = trees === 0 ? 'Tap a hill to plant a tree, the river to make ripples, or the sky to call a bird.'
      : trees >= MAX ? 'Your forest is full and happy.'
      : trees + (trees === 1 ? ' tree' : ' trees') + ' planted' + (trees >= 3 ? '. The birds are coming back.' : '. Keep going.');
  }

  function bird(x, y) {
    var g = make('g', { transform: 'translate(' + x + ' ' + y + ')' }, birds);
    make('path', { d: 'M-14 0 q7 -8 14 0 q7 -8 14 0', 'class': 'bird' }, g);
    while (birds.childNodes.length > 24) birds.removeChild(birds.firstChild);
  }

  function plant(x, y) {
    if (trees >= MAX) return say();
    var near = y > 210; // front bank trees sit over the river
    var s = near ? rand(1, 1.35) : rand(0.7, 1.05);
    var g = make('g', { transform: 'translate(' + x + ' ' + y + ') scale(' + s + ')' }, near ? front : back);
    var t = make('g', { 'class': 'tree' }, g);
    make('rect', { x: -2, y: -22, width: 4, height: 22, 'class': 'trunk' }, t);
    if (Math.random() < 0.35) {
      make('path', { d: 'M0 -62 L16 -18 L-16 -18 Z', 'class': 'leaf' }, t);
    } else {
      make('circle', { cx: 0, cy: -34, r: 18, 'class': 'leaf' }, t);
      if (Math.random() < 0.3) make('circle', { cx: 7, cy: -38, r: 3.5, 'class': 'fruit' }, t);
    }
    trees++;
    if (trees % 3 === 0) bird(rand(420, 1020), rand(-20, 70));
    say();
  }

  function ripple(x, y) {
    var c = make('ellipse', { cx: x, cy: y, rx: 26, ry: 6, 'class': 'ripple' }, ripples);
    setTimeout(function () { c.remove(); }, 1300);
  }

  svg.addEventListener('click', function (e) {
    if (!on) return;
    var p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    if (p.y < 95) bird(p.x, p.y);
    else if (p.y > 184 && p.y < 218) ripple(p.x, p.y);
    else plant(p.x, Math.min(236, Math.max(p.y, 138)));
  });

  // Buttons do the same things for keyboard and screen-reader users
  panel.querySelector('[data-grow="tree"]').addEventListener('click', function () {
    var v = svg.viewBox.baseVal;
    plant(rand(v.x + 30, v.x + v.width - 30), Math.random() < 0.5 ? rand(145, 180) : rand(226, 236));
  });
  panel.querySelector('[data-grow="ripple"]').addEventListener('click', function () {
    var v = svg.viewBox.baseVal;
    ripple(rand(v.x + 40, v.x + v.width - 40), rand(196, 210));
  });
  panel.querySelector('[data-grow="reset"]').addEventListener('click', function () {
    [back, front, ripples, birds].forEach(function (g) { g.textContent = ''; });
    trees = 0; say();
  });

  box.hidden = false;
  toggle.addEventListener('click', function () {
    on = !on;
    toggle.setAttribute('aria-checked', String(on));
    if (window.keSquash) window.keSquash(toggle);
    hero.classList.toggle('growing', on);
    panel.hidden = !on;
    fit();
    if (on) { say(); svg.scrollIntoView({ block: 'nearest' }); }
  });
  addEventListener('resize', fit);
})();
