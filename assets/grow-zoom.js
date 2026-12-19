/* Grow Mode: a close-up lens for the town and the forest.
   Zoom in with + and -, drag to look around, or switch on Close-up and the camera visits whatever is happening:
   a litterer, someone shooing a stray, a poacher, a bulldozer, sand being dredged, a timber truck being loaded,
   and every placard the volunteers hold. A caption says what you are looking at. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, panel = core.panel, T = core.T;
  var stage = svg.parentNode;
  var inBtn = panel.querySelector('[data-zoom="in"]'), outBtn = panel.querySelector('[data-zoom="out"]'), watchBtn = panel.querySelector('[data-zoom="watch"]');
  var cap = panel.querySelector('.zoom-cap');
  if (!inBtn || !outBtn || !watchBtn) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var D = { W: 800, H: 560 }, z = 1, cx = 400, cy = 380, cur = null, goal = null, follow = false, poiAt = 0, poiIdx = 0, lastEl = null, raf = 0;
  var Z_MAX = 4, Z_WATCH = 2.6;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  var ACT = { dozer: 'A bulldozer is clearing the forest', digger: 'A digger is tearing up the land', dredger: 'A dredger is mining sand from the river' };
  function box() {
    var w = D.W / z, h = D.H / z;
    return { x: clamp(cx - w / 2, 0, D.W - w), y: clamp(cy - h / 2, 0, D.H - h), w: w, h: h };
  }
  function paint() {
    if (!cur) return;
    svg.setAttribute('viewBox', cur.x.toFixed(1) + ' ' + cur.y.toFixed(1) + ' ' + cur.w.toFixed(1) + ' ' + cur.h.toFixed(1));
  }
  function tick() {
    raf = 0;
    if (!cur || !goal) return;
    var f = 0.14, done = true;
    ['x', 'y', 'w', 'h'].forEach(function (p) { cur[p] += (goal[p] - cur[p]) * f; if (Math.abs(goal[p] - cur[p]) > 0.4) done = false; });
    if (done) cur = { x: goal.x, y: goal.y, w: goal.w, h: goal.h };
    paint();
    if (!done) raf = requestAnimationFrame(tick);
  }
  function go(instant) {
    goal = box();
    if (!cur || instant || reduce) cur = { x: goal.x, y: goal.y, w: goal.w, h: goal.h };
    paint();
    if (!raf && (cur.x !== goal.x || cur.w !== goal.w || cur.y !== goal.y)) raf = requestAnimationFrame(tick);
    outBtn.disabled = z <= 1; inBtn.disabled = z >= Z_MAX;
    panel.classList.toggle('is-zoomed', z > 1.01);
  }
  function reset() { var d = core.dims(); D.W = d.W; D.H = d.H; z = 1; cx = D.W / 2; cy = D.H * 0.62; cur = null; go(true); }

  /* ---------- what is happening, right now, in the view you are looking at ---------- */
  function visible(el) {
    var r = el.getBoundingClientRect(), s = svg.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return null;
    var mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2;
    if (mx < s.left || mx > s.right || my < s.top || my > s.bottom) return null;
    var p = svg.createSVGPoint(); p.x = mx; p.y = my;
    // the point in the scene's own coordinates, whatever the zoom is now
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    return { x: p.x, y: p.y };
  }
  function placardText(el) {
    var t = [].map.call(el.querySelectorAll('text'), function (n) { return (n.textContent || '').trim(); }).filter(Boolean).join(' ');
    return t.replace(/\s+/g, ' ');
  }
  function pois() {
    var out = [], seen = [];
    var push = function (el, label, pri, extra) {
      if (!el || seen.indexOf(el) >= 0) return;
      var c = visible(el); if (!c) return;
      seen.push(el); out.push({ el: el, label: label, pri: pri, x: c.x, y: c.y, extra: extra });
    };
    [].forEach.call(svg.querySelectorAll('.spot:not(.spot-out)'), function (e) { push(e, e.__act || 'A volunteer at work', 0); });
    [].forEach.call(svg.querySelectorAll('.machine'), function (e) {
      if (e.classList.contains('gone') || e.style.display === 'none') return;
      push(e, ACT[e.id] || 'Heavy machinery at work', 1);
    });
    [].forEach.call(svg.querySelectorAll('.fartruck.loading'), function (e) { push(e, e.__act || 'A truck is being loaded', 1); });
    [].forEach.call(svg.querySelectorAll('.van'), function (e) { push(e, e.__act || 'A garbage van at work', 1); });
    [].forEach.call(svg.querySelectorAll('.wsite.dump'), function (e) { push(e, 'An open dump is washing rubbish into the river', 2); });
    [].forEach.call(svg.querySelectorAll('.wsite.plant'), function (e) { push(e, 'The recycling plant sorts the town\'s rubbish', 2); });
    [].forEach.call(svg.querySelectorAll('#sew'), function (e) { if (parseFloat(e.style.opacity || '1') > 0.3) push(e, 'Sewage is pouring into the river from the drains', 2); });
    // every group of volunteers with placards
    [].forEach.call(svg.querySelectorAll('g.held'), function (e) {
      var t = placardText(e); if (!t) return;
      var host = e.parentNode && e.parentNode.classList && e.parentNode.classList.contains('arrive') ? e.parentNode : e;
      push(host, 'Volunteers are holding a placard', 3, t);
    });
    return out.sort(function (a, b) { return a.pri - b.pri; });
  }
  function caption(p) {
    if (!cap) return;
    if (!p) { cap.hidden = true; return; }
    cap.hidden = false;
    cap.textContent = '';
    var b = document.createElement('strong'); b.textContent = T(p.label); cap.appendChild(b);
    if (p.extra) { var s = document.createElement('span'); s.textContent = ' · ' + T('Placard') + ': ' + p.extra; cap.appendChild(s); }
  }
  function visit() {
    var list = pois();
    if (!list.length) { caption(null); return; }
    // what someone is doing right now comes first; otherwise visit each thing in turn
    var urgent = list.filter(function (p) { return p.pri === 0; });
    var pick = urgent.length ? urgent[0] : list[poiIdx++ % list.length];
    if (pick.el === lastEl && !urgent.length && list.length > 1) pick = list[poiIdx++ % list.length];
    lastEl = pick.el;
    z = Z_WATCH; cx = pick.x; cy = pick.y - 12;
    caption(pick); go();
  }
  setInterval(function () {
    if (!follow || !(window.keGrow && window.keGrow.isOpen())) return;
    var now = Date.now();
    var urgent = svg.querySelector('.spot:not(.spot-out)');
    if (urgent && urgent !== lastEl) { poiAt = 0; }
    if (now < poiAt) return;
    poiAt = now + 6500; visit();
  }, 700);

  /* ---------- buttons, dragging ---------- */
  function manual() { follow = false; watchBtn.setAttribute('aria-pressed', 'false'); watchBtn.classList.remove('on'); caption(null); }
  inBtn.addEventListener('click', function () { manual(); z = clamp(z * 1.6, 1, Z_MAX); go(); });
  outBtn.addEventListener('click', function () { manual(); z = clamp(z / 1.6, 1, Z_MAX); if (z < 1.08) { z = 1; cx = D.W / 2; } go(); });
  watchBtn.addEventListener('click', function () {
    follow = !follow;
    watchBtn.setAttribute('aria-pressed', String(follow)); watchBtn.classList.toggle('on', follow);
    if (follow) { poiAt = 0; lastEl = null; visit(); poiAt = Date.now() + 6500; if (!cap || cap.hidden) { z = 1.8; go(); } }
    else { caption(null); z = 1; cx = D.W / 2; go(); }
  });
  var drag = null, moved = false;
  svg.addEventListener('pointerdown', function (e) { if (z <= 1.01) return; drag = { x: e.clientX, y: e.clientY, cx: cx, cy: cy }; moved = false; });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) { moved = true; manual(); }
    var r = svg.getBoundingClientRect(), scale = (D.W / z) / r.width;
    cx = drag.cx - dx * scale; cy = drag.cy - dy * scale; go(true);
  });
  window.addEventListener('pointerup', function () { drag = null; });
  // a drag is not a tap: it must not plant a tree or clean the river
  svg.addEventListener('click', function (e) { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  // saving a picture always takes the whole scene
  var share = panel.querySelector('[data-grow="share"]');
  if (share) share.addEventListener('click', function () { var was = z; z = 1; cx = D.W / 2; go(true); setTimeout(function () { z = was; go(true); }, 400); }, true);

  core.on('built', reset);
  core.on('restart', function () { manual(); });
  // changing between the town and the forest: the lens follows (and keeps close-up on if it was on)
  var lastView = '';
  setInterval(function () {
    var v = window.keTown ? window.keTown.view() : '';
    if (v !== lastView) { lastView = v; if (!follow) { z = 1; cx = D.W / 2; go(); } else { poiAt = Date.now() + 2500; } caption(null); }
  }, 400);
})();
