/* Grow Mode: the two roads that run parallel to the river, and what happens on the far one.
   Near road: cars, in both lanes (the town's road, which runs under the forest too).
   Far road: a timber yard and a sand mine stand behind it. Empty trucks pull in, stop at the yard, are loaded
   (logs lifted on by a crane, sand poured in by a conveyor while bag carriers pile sandbags), then drive off.
   Everything standing on the ground is sorted by its feet, so what is nearer to you always hides what is behind it.
   Figures here are small models of the real thing, so the whole scene fits on screen. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, rand = core.rand, at = core.at, T = core.T;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var W = 800, H = 560, k = 1, M = 0.62, clock = 0, heldUntil = 0, sortIn = 0, nextWord = 0;
  var veh = [], far = [], yard = {}, carTimer = [3, 6], honkAt = 0, waitSaid = 0;

  var SAY = {
    log: 'A timber truck is being loaded with felled logs, one by one.',
    sand: 'A sand truck is being filled with sand dug from the river, load by load.',
    held: 'The trucks are held outside the yards. Nothing is loaded while the volunteers stand there.',
    gate: 'Volunteers are standing at the yard gates. The trucks cannot be loaded.',
    wait: 'A truck waits while a stray crosses. Everyone gets where they are going.'
  };
  var inForest = function () { return window.keTown && window.keTown.view() === 'forest'; };
  var sayF = function (t) { if (inForest()) core.say(T(t)); };
  var say = function (t) { core.say(T(t)); };

  // fractions of the scene height: the far road, with its pavements, lay-by and lanes
  var F = { yardTop: 0.64, padN: 0.64, tarTop: 0.652, tarBot: 0.7, padS: 0.702, layby: 0.664, laneL: 0.677, laneR: 0.692 };
  var KIND = {
    log: { id: 'truck', gauge: 'land', x: 0.56, cargo: 31, steps: 9 },
    sand: { id: 'sandtruck', gauge: 'water', x: 0.18, cargo: 27, steps: 1 }
  };
  var SIGNS = [['NO ENTRY', 'FOR TRUCKS'], ['STOP ILLEGAL', 'FELLING'], ['STOP ILLEGAL', 'MINING'], ['SAVE OUR', 'RIVER AND FOREST']];

  /* ---------- the drawings (art units; facing right; feet at 0,0) ---------- */
  var BASE = function (cab) {
    return '<ellipse cy="0" rx="62" ry="4" fill="rgba(0,0,0,.18)"/><rect x="-76" y="-24" width="126" height="10" rx="3" fill="#3a332d"/>' +
      '<path d="M18 -24 V-60 H38 L52 -40 V-24Z" fill="' + cab + '"/><rect x="25" y="-55" width="14" height="13" fill="#cfe0e0"/>' +
      '<g fill="#2b2622"><circle cx="-56" cy="-12" r="11"/><circle cx="-32" cy="-12" r="11"/><circle cx="26" cy="-12" r="11"/><circle cx="44" cy="-12" r="9"/></g><g fill="#8a8078"><circle cx="-56" cy="-12" r="4"/><circle cx="-32" cy="-12" r="4"/><circle cx="26" cy="-12" r="4"/><circle cx="44" cy="-12" r="3.5"/></g>' +
      '<circle class="hl" cx="51" cy="-30" r="3"/><g class="smoke" fill="#8d857c"><circle cx="30" cy="-66" r="5"/><circle cx="34" cy="-80" r="8"/></g>';
  };
  var LOGS = (function () {
    var s = '';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) s += '<rect x="' + (-72 + c * 27.5) + '" y="' + (-50 - r * 14) + '" width="27" height="13" rx="6" style="opacity:0"/>';
    return s;
  })();
  var TRUCK = {
    log: BASE('#b8532e') + '<rect x="-74" y="-36" width="86" height="12" fill="#6b5a41"/><rect x="-76" y="-72" width="4" height="36" fill="#4a3728"/><rect x="8" y="-72" width="4" height="36" fill="#4a3728"/><g class="cg" fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.4">' + LOGS + '</g>',
    sand: BASE('#c4881f') + '<path d="M-68 -24 H20 L12 -52 H-62Z" fill="#6f7a50"/><g class="cg"><path class="mound" d="M-64 -52 q26 -26 74 0Z" fill="#d8b98a" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0.05)"/></g>'
  };
  var CAR = function (c) {
    return '<ellipse cy="0" rx="48" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M-48 -8 L-48 -20 Q-46 -24 -38 -25 L-24 -26 L-14 -38 Q-12 -40 -6 -40 L16 -40 Q22 -40 26 -34 L34 -26 L44 -24 Q50 -22 50 -16 L50 -8Z" fill="' + c + '"/>' +
      '<path d="M-12 -35 L-19 -27 L-4 -27 L-4 -35Z M0 -35 L0 -27 L23 -27 L17 -35Z" fill="#cfe0e0"/><rect x="-48" y="-12" width="98" height="3" fill="rgba(0,0,0,.18)"/>' +
      '<circle cx="-28" cy="-7" r="7.5" fill="#2b2622"/><circle cx="-28" cy="-7" r="3" fill="#9a948a"/><circle cx="28" cy="-7" r="7.5" fill="#2b2622"/><circle cx="28" cy="-7" r="3" fill="#9a948a"/>' +
      '<circle class="hl" cx="48" cy="-17" r="3.4"/><rect x="-49" y="-19" width="3" height="6" fill="#c0392b"/>';
  };
  var CAR_COLOURS = ['#c9552b', '#26686C', '#e0b84e', '#7E9266', '#d9d2c3', '#4a5f8a', '#b86a8a'];

  var BOARD = function (x) {
    return '<g class="gate t-hit"><rect x="' + (x - 32) + '" y="-52" width="64" height="62" fill="transparent"/><rect x="' + (x - 2) + '" y="-18" width="4" height="22" fill="#4a3728"/>' +
      '<rect x="' + (x - 30) + '" y="-50" width="60" height="34" rx="3" fill="#fff" stroke="#c9552b" stroke-width="3"/><circle cx="' + (x - 17) + '" cy="-33" r="7" fill="#c9552b"/><rect x="' + (x - 21) + '" y="-35" width="8" height="4" fill="#fff"/>' +
      '<text x="' + (x + 11) + '" y="-36" text-anchor="middle" font-size="6.6" font-weight="800" font-family="sans-serif" fill="#c9552b">ENTRY IS</text><text x="' + (x + 11) + '" y="-27" text-anchor="middle" font-size="6.6" font-weight="800" font-family="sans-serif" fill="#c9552b">PROHIBITED</text></g>';
  };
  var FENCE = function (a, b) {
    var s = '<path d="M' + a + ' -16 H' + b + ' M' + a + ' -9 H' + b + '" stroke="#6b4b30" stroke-width="2.2" fill="none"/>';
    for (var x = a; x <= b; x += 36) s += '<rect x="' + (x - 1.6) + '" y="-24" width="3.2" height="24" fill="#4a3728"/>';
    return s;
  };

  /* ---------- the roads, the yards, and the people who work in them ---------- */
  var X = function (kind, u) { return W * KIND[kind].x + u * M; };
  function draw() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k; M = 0.62 * k;
    var tl = $('traffic'); if (tl) [].slice.call(tl.querySelectorAll('.truck')).forEach(function (e) { e.remove(); });
    var fs = $('farstreet'); if (fs) fs.innerHTML = '';
    veh = []; far = []; yard = {};
    var rd = $('road-far'); if (!rd) return;
    var slabs = '';
    for (var x = 0; x < W; x += 30 * k) slabs += 'M' + x.toFixed(0) + ' ' + H * F.padS + ' V' + H * 0.716 + 'M' + x.toFixed(0) + ' ' + H * 0.64 + ' V' + H * 0.652;
    var bay = function (kind) { var x0 = X(kind, -70), x1 = X(kind, 70); return 'M' + x0 + ' ' + H * 0.659 + ' H' + x1; };
    var yardGround = function (kind) { return '<rect x="' + X(kind, -285) + '" y="' + H * 0.585 + '" width="' + 570 * M + '" height="' + (H * 0.055) + '" rx="10" fill="#a3875f" opacity=".92"/>'; };
    rd.innerHTML = yardGround('log') + yardGround('sand') +
      '<rect y="' + H * F.padN + '" width="' + W + '" height="' + H * 0.012 + '" fill="#b9ab97"/><rect y="' + H * F.tarTop + '" width="' + W + '" height="' + H * (F.tarBot - F.tarTop) + '" fill="#6b6760"/>' +
      '<rect y="' + (H * F.tarTop - 1) + '" width="' + W + '" height="2" fill="#8f8270"/><rect y="' + (H * F.tarBot - 1) + '" width="' + W + '" height="2" fill="#8f8270"/><rect y="' + H * F.padS + '" width="' + W + '" height="' + H * 0.014 + '" fill="#b9ab97"/>' +
      '<path d="' + slabs + '" stroke="#a89d8b" stroke-width="1.2" fill="none"/><path d="M0 ' + H * 0.676 + ' H' + W + '" stroke="#d9d2c3" stroke-width="1.6" stroke-dasharray="14 12"/>' +
      '<path d="' + bay('log') + bay('sand') + '" stroke="#e8c14e" stroke-width="1.8" stroke-dasharray="8 6" fill="none"/>' +
      // the timber yard: fence, a stack of logs, a sawmill shed and the gate board
      '<g transform="translate(' + X('log', 0) + ' ' + H * F.yardTop + ') scale(' + M + ')">' + FENCE(-260, 260) +
      '<g fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.2">' + [0, 1, 2, 3].map(function (r) { return '<rect x="-186" y="' + (-11 * (r + 1)) + '" width="72" height="11" rx="5.5"/>'; }).join('') + '</g><g fill="#d2a874" stroke="#5e3f27" stroke-width="1"><circle cx="-184" cy="-5.5" r="4.5"/><circle cx="-184" cy="-16.5" r="4.5"/><circle cx="-184" cy="-27.5" r="4.5"/><circle cx="-184" cy="-38.5" r="4.5"/></g>' +
      '<rect x="118" y="-52" width="92" height="52" fill="#8a6b4a"/><path d="M110 -52 L164 -76 L218 -52Z" fill="#6b4b30"/><rect x="135" y="-30" width="20" height="30" fill="#4a3728"/><rect x="172" y="-40" width="22" height="16" fill="#cfe0e0"/><rect x="190" y="-92" width="10" height="26" fill="#7a6a5a"/><circle class="puff" cx="195" cy="-98" r="7"/>' +
      BOARD(70) + '</g>' +
      // the sand mine: heaps, a conveyor up to a hopper, and a pile of sandbags
      '<g transform="translate(' + X('sand', 0) + ' ' + H * F.yardTop + ') scale(' + M + ')">' + FENCE(-260, 260) +
      '<path d="M-262 0 Q-232 -58 -196 -64 Q-160 -56 -132 0Z" fill="#d8b98a"/><path d="M-236 -14 q18 -10 36 -6 M-206 -34 q16 -6 30 -2" stroke="#bf9f6e" stroke-width="2" fill="none"/>' +
      '<path d="M150 0 Q166 -34 190 -38 Q212 -32 226 0Z" fill="#d2b27e"/>' +
      '<path class="belt" d="M-190 -46 L-26 -90" stroke="#4a5560" stroke-width="7" stroke-linecap="round"/><path d="M-190 -46 L-26 -90" stroke="#b0b8bb" stroke-width="2" stroke-dasharray="7 7" class="beltdash"/>' +
      '<path d="M-10 0 V-70 M-44 0 V-70" stroke="#4a5560" stroke-width="5"/><path d="M-58 -70 H18 L4 -52 H-44Z" fill="#7d8a90" stroke="#4a5560" stroke-width="2"/><rect x="-14" y="-52" width="8" height="12" fill="#4a5560"/>' +
      '<path class="stream" d="M-10 -40 V-30" stroke="#d8b98a" stroke-width="4" stroke-dasharray="3 4" fill="none" style="opacity:0"/>' +
      '<rect x="118" y="-46" width="84" height="46" fill="#9aa08a"/><path d="M110 -46 L160 -66 L210 -46Z" fill="#6f7a50"/><rect x="136" y="-26" width="18" height="26" fill="#4a3728"/>' +
      BOARD(70) + '</g>';
    buildYards();
    reorder();
  }

  // workers and machines stand in the shared depth-sorted layer
  function actor(kind, u, yf, markup, flip, cls) {
    // people are drawn a little smaller than the trucks beside them, so a lorry is about twice as tall as a person
    var g = core.add('farstreet', '<g class="walkflip" transform="scale(' + (flip || 1) + ' 1)">' + markup + '</g>', 'yardfolk ' + (cls || ''));
    g.setAttribute('transform', 'translate(' + X(kind, u).toFixed(1) + ' ' + (H * yf).toFixed(1) + ') scale(' + (M * 0.65).toFixed(3) + ')');
    g.__y = H * yf; g.__kind = kind; return g;
  }
  function buildYards() {
    // the timber yard: a log loader with a boom that reaches the stack and the truck, and two workers
    var y = F.yardTop + 0.003, ly = H * y;
    var lg = core.add('farstreet', '<g class="gate t-hit" transform="translate(' + X('log', -60) + ' ' + ly + ') scale(' + M + ')">' +
      '<rect x="-34" y="-70" width="70" height="78" fill="transparent"/><circle cx="-18" cy="-9" r="10" fill="#2b2622"/><circle cx="16" cy="-9" r="10" fill="#2b2622"/><circle cx="-18" cy="-9" r="4" fill="#8a8078"/><circle cx="16" cy="-9" r="4" fill="#8a8078"/>' +
      '<rect x="-30" y="-34" width="62" height="22" rx="4" fill="#e0b84e"/><rect x="-28" y="-58" width="24" height="26" rx="3" fill="#c4881f"/><rect x="-24" y="-53" width="16" height="14" fill="#cfe0e0"/><rect x="6" y="-52" width="10" height="20" fill="#4a5560"/>' +
      '<line class="boom" x1="11" y1="-50" x2="11" y2="-100" stroke="#4a5560" stroke-width="5" stroke-linecap="round"/><g class="claw" transform="translate(11 -100)"><rect class="held" x="-14" y="-3" width="28" height="7" rx="3.5" fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.2" style="opacity:0"/><circle r="4" fill="#4a5560"/></g></g>', 'yardmach');
    lg.__y = ly; lg.__kind = 'log';
    yard.log = { loader: lg, boom: lg.querySelector('.boom'), claw: lg.querySelector('.claw'), held: lg.querySelector('.held'), ph: 0, steps: 0, rest: true };
    actor('log', -150, y + 0.004, core.worker('axe'), 1);
    actor('log', 110, y + 0.01, core.worker('saw'), -1);
    // the sand mine: a worker at the heap, and two carriers who walk sandbags to a pile by the road
    yard.sand = { ph: 0, bags: 0, belt: null, stream: null, carriers: [], pile: null };
    actor('sand', -205, y + 0.005, core.worker('shovel'), 1);
    var pileY = y + 0.012;
    yard.sand.pile = core.add('farstreet', '<g class="bags"></g>', 'yardfolk');
    yard.sand.pile.setAttribute('transform', 'translate(' + X('sand', -78).toFixed(1) + ' ' + (H * pileY).toFixed(1) + ') scale(' + (M * 0.95).toFixed(3) + ')');
    yard.sand.pile.__y = H * pileY; yard.sand.pile.__kind = 'sand';
    [0, 1].forEach(function (i) {
      var g = actor('sand', -150, pileY + 0.004 + i * 0.006, core.person('bag'), 1, 'carrier');
      yard.sand.carriers.push({ g: g, off: i * 0.5, y: pileY + 0.004 + i * 0.006 });
    });
    yard.sand.belt = svg.querySelector('#road-far .beltdash'); yard.sand.stream = svg.querySelector('#road-far .stream');
  }

  /* ---------- depth order ---------- */
  function sortLayer(id) {
    var tl = $(id); if (!tl) return;
    var sorted = [].slice.call(tl.children).map(function (e, i) { return { e: e, i: i, y: e.__y || 0 }; })
      .sort(function (a, b) { return a.y - b.y || a.i - b.i; }).map(function (o) { return o.e; });
    var ref = null;
    for (var i = sorted.length - 1; i >= 0; i--) { if (sorted[i].nextSibling !== ref) tl.insertBefore(sorted[i], ref); ref = sorted[i]; }
  }
  function reorder() { sortLayer('traffic'); sortLayer('farstreet'); }

  /* ---------- cars on the near road ---------- */
  var laneY = function (dir) { return H * (dir > 0 ? 0.99 : 0.955); };
  var animalsOnRoad = function () { return window.keTown && window.keTown.roadAnimals ? window.keTown.roadAnimals() : []; };
  var inTown = function (x) { return x > -40 && x < W + 40; };
  function spawnCar(dir) {
    var c = CAR_COLOURS[Math.floor(Math.random() * CAR_COLOURS.length)];
    var t = { dir: dir, x: dir > 0 ? -120 * k : 2 * W + 120 * k, y: laneY(dir), v: 0, vmax: rand(70, 96) * k, len: 96 * k, wait: 0, side: 0.95 * k };
    t.el = core.add('traffic', '<g class="sd"><rect x="-52" y="-42" width="104" height="48" fill="transparent"/>' + CAR(c) + '</g><text class="honk" y="-50" text-anchor="middle" font-size="' + 12 * k + '" font-weight="800" fill="#c9552b" opacity="0">BEEP</text>', 'truck car');
    t.sd = t.el.querySelector('.sd'); t.honk = t.el.querySelector('.honk');
    veh.push(t); drawCar(t); reorder();
  }
  function drawCar(t) {
    t.el.__y = t.y;
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    t.sd.setAttribute('transform', 'scale(' + (t.dir * t.side).toFixed(3) + ' ' + t.side.toFixed(3) + ')');
  }
  function carStep(t, dt) {
    var gap = 1e9, byAnimal = false;
    veh.forEach(function (o) { if (o === t || o.dir !== t.dir) return; var d = (o.x - t.x) * t.dir; if (d > 0) gap = Math.min(gap, d - (o.len + t.len) / 2); });
    animalsOnRoad().forEach(function (a) { var d = (a.x - t.x) * t.dir; if (d > 0 && d < 400 * k) { var g = d - t.len / 2 - 34 * k; if (g < gap) { gap = g; byAnimal = true; } } });
    var want = gap < 18 * k ? 0 : gap < 130 * k ? t.vmax * (gap - 18 * k) / (112 * k) : t.vmax;
    t.v += (want - t.v) * Math.min(1, dt * 3.2);
    if (t.v < 1.5 && want === 0) t.v = 0;
    t.waiting = t.v < 3 && byAnimal && gap < 150 * k;
    if (t.waiting) {
      t.wait += dt;
      if (t.wait > 1.4 && clock > honkAt && inTown(t.x)) { honkAt = clock + 5; t.honk.setAttribute('opacity', '1'); setTimeout(function () { t.honk.setAttribute('opacity', '0'); }, 1100); }
      if (t.wait > 2 && clock > waitSaid && inTown(t.x)) { waitSaid = clock + 60; say(SAY.wait); }
    } else t.wait = 0;
    t.x += t.dir * t.v * dt;
  }

  /* ---------- the far road: trucks come, are loaded, and leave ---------- */
  var S_ = function () { return 0.62 * k; };
  var blocked = function (kind) { return clock < heldUntil || core.blockedBy(KIND[kind].gauge); };
  var working = function (kind) { return !core.away(KIND[kind].id) && !blocked(kind); };
  var farLane = function (dir) { return H * (dir > 0 ? F.laneR : F.laneL); };
  var smooth = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function spawnFar(kind) {
    var dir = Math.random() < 0.5 ? 1 : -1, d = KIND[kind], s = S_();
    var stop = W * d.x + d.cargo * s * dir;
    var t = { kind: kind, dir: dir, x: dir > 0 ? -90 * k : W + 90 * k, y: farLane(dir), v: 0, vmax: 42 * k, st: 'in', stop: stop, len: 100 * k, prog: 0, steps: 0, side: s, wait: 0 };
    t.el = core.add('farstreet', '<g class="sd gate t-hit"><rect x="-80" y="-86" width="140" height="92" fill="transparent"/>' + TRUCK[kind] + '</g><text class="honk" y="-70" text-anchor="middle" font-size="' + 11 * k + '" font-weight="800" fill="#c9552b" opacity="0">BEEP</text>', 'truck fartruck');
    t.sd = t.el.querySelector('.sd'); t.honk = t.el.querySelector('.honk'); t.cg = t.el.querySelector('.cg'); t.mound = t.el.querySelector('.mound');
    far.push(t); drawFar(t);
  }
  function drawFar(t) {
    t.el.__y = t.y;
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    t.sd.setAttribute('transform', 'scale(' + (t.dir * t.side).toFixed(3) + ' ' + t.side.toFixed(3) + ')');
    // the part of the road past the left edge of the forest must not show up at the edge of the town
    t.el.style.display = window.keTown && window.keTown.view() === 'town' && t.x < 70 * k ? 'none' : '';
  }
  function setCargo(t) {
    if (t.kind === 'log') { var n = Math.round(t.steps); [].forEach.call(t.cg.children, function (c, i) { c.style.opacity = i < n ? '1' : '0'; }); }
    else t.mound.style.transform = 'scaleY(' + (0.05 + 0.95 * t.prog).toFixed(3) + ')';
  }
  function farStep(t, dt) {
    var d = KIND[t.kind], dir = t.dir, lane = farLane(dir), parkY = H * F.layby;
    if (t.st === 'in') {
      if (core.away(d.id)) { t.st = 'out'; t.pass = true; return; }
      var remain = (t.stop - t.x) * dir;
      var gap = 1e9;
      far.forEach(function (o) { if (o === t || o.dir !== dir || o.st === 'load') return; var dd = (o.x - t.x) * dir; if (dd > 0) gap = Math.min(gap, dd - (o.len + t.len) / 2); });
      var want = t.vmax;
      if (gap < 120 * k) want = Math.min(want, t.vmax * Math.max(0, gap - 14 * k) / (106 * k));
      if (remain < 130 * k) want = Math.min(want, Math.max(7 * k, t.vmax * remain / (130 * k)));
      t.v += (want - t.v) * Math.min(1, dt * 3);
      t.x += dir * t.v * dt;
      t.y = lane + (parkY - lane) * smooth(1 - (t.stop - t.x) * dir / (120 * k));
      if ((t.stop - t.x) * dir <= 1.5) { t.x = t.stop; t.y = parkY; t.v = 0; t.st = 'load'; sayF(SAY[t.kind]); }
    } else if (t.st === 'load') {
      if (core.away(d.id)) { t.st = 'out'; t.v = 0; return; }
      if (t.prog >= 1) { t.st = 'out'; t.v = 0; t.honk.setAttribute('opacity', '1'); setTimeout(function () { t.honk.setAttribute('opacity', '0'); }, 1200); return; }
      if (t.kind === 'sand' && working('sand')) { t.prog = Math.min(1, t.prog + dt / 24); setCargo(t); }
    } else {
      // leaving, the way it was facing: a little acceleration, back into the lane, and off the edge of the screen
      var run = (t.x - t.stop) * dir;
      t.v += (t.vmax * 1.1 - t.v) * Math.min(1, dt * 1.6);
      t.x += dir * t.v * dt;
      t.y = t.pass ? lane : parkY + (lane - parkY) * smooth(run / (90 * k));
    }
  }

  // the loader's boom, driven by one phase per log: back to the stack, grab, over to the truck, release
  var BOOM = { stack: [-100, 12], truck: [60, -12] };
  function loaderStep(dt) {
    var Y = yard.log, t = far.filter(function (o) { return o.kind === 'log' && o.st === 'load'; })[0];
    if (!Y) return;
    var go = t && working('log');
    if (go) Y.ph += dt / 2.7;
    var ph = Y.ph % 1, tipx, tipy, holding = false;
    var ang = function (p) { var a = Math.atan2(p[1], p[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
    var aS = ang(BOOM.stack), aT = ang(BOOM.truck), lS = Math.hypot(BOOM.stack[0], BOOM.stack[1]), lT = Math.hypot(BOOM.truck[0], BOOM.truck[1]);
    var u;   // 0 at the stack, 1 at the truck
    if (!t) u = 0.5;
    else if (ph < 0.25) u = 1 - smooth(ph / 0.25);
    else if (ph < 0.4) u = 0;
    else if (ph < 0.75) { u = smooth((ph - 0.4) / 0.35); holding = true; }
    else u = 1;
    if (ph >= 0.25 && ph < 0.4) holding = ph > 0.31;
    var a = (aS + (aT + 360 - aS) * u) * Math.PI / 180, l = lS + (lT - lS) * u;
    if (t && u > 0.97 && ph >= 0.75) holding = false;
    tipx = l * Math.cos(a); tipy = l * Math.sin(a);
    Y.boom.setAttribute('x2', (11 + tipx).toFixed(1)); Y.boom.setAttribute('y2', (-50 + tipy).toFixed(1));
    Y.claw.setAttribute('transform', 'translate(' + (11 + tipx).toFixed(1) + ' ' + (-50 + tipy).toFixed(1) + ')');
    Y.held.style.opacity = holding ? '1' : '0';
    // one more log on the truck each time the boom lets go
    if (t && go && ph >= 0.8 && !Y.dropped) { Y.dropped = true; t.steps = Math.min(9, t.steps + 1); t.prog = t.steps / 9; setCargo(t); }
    if (ph < 0.5) Y.dropped = false;
    if (!t) { Y.ph = 0; Y.dropped = false; }
  }
  function sandStep(dt) {
    var Z = yard.sand; if (!Z) return;
    var t = far.filter(function (o) { return o.kind === 'sand' && o.st === 'load'; })[0], go = t && working('sand');
    Z.belt.style.animation = go ? 'ke-belt .7s linear infinite' : 'none';
    Z.stream.style.opacity = go ? '1' : '0';
    if (go) Z.ph += dt / 3.2;
    Z.carriers.forEach(function (c) {
      var p = (Z.ph + c.off) % 1, from = -150, to = -92, u = p < 0.45 ? p / 0.45 : p < 0.55 ? 1 : p < 0.9 ? 1 - (p - 0.55) / 0.35 : 0;
      var x = X('sand', from + (to - from) * smooth(u));
      c.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + (H * c.y).toFixed(1) + ') scale(' + (M * 0.65).toFixed(3) + ')');
      var carrying = p < 0.5;
      c.g.firstChild.setAttribute('transform', 'scale(' + (p < 0.5 ? 1 : -1) + ' 1)');
      c.g.style.opacity = carrying || p < 0.9 ? '1' : '1';
      if (go && p >= 0.5 && p < 0.58 && c.last !== Math.floor(Z.ph + c.off)) { c.last = Math.floor(Z.ph + c.off); Z.bags = Math.min(7, Z.bags + 1); drawBags(); }
    });
    if (!t && Z.bags > 0) { Z.bags = 0; drawBags(); }
  }
  function drawBags() {
    var Z = yard.sand, s = '';
    for (var i = 0; i < Z.bags; i++) s += '<ellipse cx="' + ((i % 4) * 13 - 18 + (i > 3 ? 6 : 0)) + '" cy="' + (-4 - Math.floor(i / 4) * 8) + '" rx="8" ry="4.6" fill="#c8b89a" stroke="#9c8c6c" stroke-width="1"/>';
    Z.pile.querySelector('.bags').innerHTML = s;
  }
  // yards that have been closed (the forest or river has recovered) stand empty
  function yardsAlive() {
    ['log', 'sand'].forEach(function (kd) {
      var on = !core.away(KIND[kd].id);
      [].forEach.call(svg.querySelectorAll('#farstreet .yardfolk, #farstreet .yardmach'), function (e) { if (e.__kind === kd) e.style.display = on ? '' : 'none'; });
    });
  }

  var yardTick = 0;
  function frame(dt) {
    clock += dt;
    if (!$('traffic')) return;
    sortIn -= dt; if (sortIn <= 0) { sortIn = 0.2; reorder(); }
    yardTick -= dt; if (yardTick <= 0) { yardTick = 1; yardsAlive(); }
    // near road
    veh.slice().forEach(function (t) {
      carStep(t, dt);
      if (t.x > 2 * W + 200 * k || t.x < -200 * k) { t.el.remove(); veh.splice(veh.indexOf(t), 1); return; }
      drawCar(t);
    });
    // far road
    far.slice().forEach(function (t) {
      farStep(t, dt);
      if (t.st === 'out' && ((t.x > W + 130 * k && t.dir > 0) || (t.x < -130 * k && t.dir < 0))) { t.el.remove(); far.splice(far.indexOf(t), 1); yard['gap' + t.kind] = clock; return; }
      drawFar(t);
    });
    loaderStep(dt); sandStep(dt);
    var held = far.some(function (t) { return t.st === 'load' && blocked(t.kind) && !core.away(KIND[t.kind].id); });
    if (held && clock > nextWord) { nextWord = clock + 30; sayF(SAY.held); }
    if (core.still()) return;
    ['log', 'sand'].forEach(function (kd) {
      if (far.some(function (t) { return t.kind === kd; })) return;
      if (!working(kd)) return;
      if (clock - (yard['gap' + kd] || -99) < (kd === 'log' ? 7 : 9)) return;
      if (clock < 2.5 + (kd === 'sand' ? 5 : 0)) return;
      spawnFar(kd);
    });
    // cars come and go along the near road, in both lanes, all day
    [1, -1].forEach(function (dir, i) {
      carTimer[i] -= dt;
      if (carTimer[i] > 0) return;
      carTimer[i] = rand(5, 10);
      var cars = veh.filter(function (o) { return o.dir === dir; });
      if (cars.length >= (core.lite() ? 2 : 4)) return;
      var entry = dir > 0 ? -120 * k : 2 * W + 120 * k;
      if (cars.some(function (o) { return Math.abs(o.x - entry) < 260 * k; })) return;
      spawnCar(dir);
    });
  }
  function tap() {
    heldUntil = clock + 60;
    core.standGroup('land'); core.standGroup('water');
    say(SAY.gate);
  }

  window.keRoad = { tap: tap, vehicles: function () { return veh.map(function (v) { return { x: v.x, dir: v.dir, len: v.len }; }); } };
  core.on('built', draw);
  core.on('restart', function () { heldUntil = 0; clock = 0; carTimer = [3, 6]; });
  core.on('frame', frame);
})();
