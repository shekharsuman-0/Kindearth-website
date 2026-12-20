/* Grow Mode: one road runs parallel to the river under both the town and the forest.
   Front to back: river, the bank and its pavement, the road, then houses or forest.
   Cars and lorries share it in two lanes. A timber yard stands behind the road in the forest and a sand mine on the bank in front of it:
   an empty lorry pulls into the bay at its yard, is loaded, and drives off through the town. Everything is a small model, and
   everything that stands on the ground is sorted by its feet, so what is nearer to you hides what is behind it. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, rand = core.rand, T = core.T, B = core.BAND, dp = core.depth;
  var $ = function (id) { return svg.querySelector('#' + id); };
  // depth sorting re-inserts nodes, and a re-inserted node replays its CSS animation: drop the slide-in once it has played, so standing volunteers never slide in again
  svg.addEventListener('animationend', function (e) { if (e.animationName === 'stride' && e.target.classList) e.target.classList.remove('arrive'); });
  var W = 800, H = 560, k = 1, clock = 0, heldUntil = 0, sortIn = 0, nextWord = 0, yardTick = 0;
  var veh = [], yard = {}, cartTimer = 8, carTimer = [3, 6], honkAt = 0, waitSaid = 0, gapAt = { log: -99, sand: -99 };

  var SAY = {
    log: 'A timber truck is being loaded with felled logs, one by one.',
    sand: 'A sand truck is being filled with sand dug from the river, load by load.',
    held: 'The trucks are held outside the yards. Nothing is loaded while the volunteers stand there.',
    gate: 'Volunteers are standing at the yard gates. The trucks cannot be loaded.',
    wait: 'A truck waits while a stray crosses. Everyone gets where they are going.',
    vanAt: 'The garbage van reaches the waste site at the river bank and tips its load.',
    downLog: 'The timber yard is shut down for good. The saws, the loader and the logs are taken away.',
    downSand: 'The sand mine is shut down for good. The conveyor, the hopper and the sand heap are taken away.'
  };
  var inForest = function () { return window.keTown && window.keTown.view() === 'forest'; };
  var sayF = function (t) { if (inForest()) core.say(T(t)); };
  var say = function (t) { core.say(T(t)); };

  // the two industries: timber behind the road (its lorries use the far lane, going left), sand on the bank in front of it (near lane, going right)
  var KIND = {
    log: { id: 'truck', gauge: 'land', x: 0.56, dir: -1, bay: B.bayN, off: 31, mult: 1.9, cab: '#b8532e' },
    sand: { id: 'sandtruck', gauge: 'water', x: 0.18, dir: 1, bay: B.bayS, off: 22, mult: 1.7, cab: '#c4881f' }
  };
  var laneY = function (dir) { return H * (dir > 0 ? B.laneNear : B.laneFar); };
  var vs = function (y, m) { return k * dp(y) * m; };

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
    log: function () { return BASE(KIND.log.cab) + '<rect x="-74" y="-36" width="86" height="12" fill="#6b5a41"/><rect x="-76" y="-72" width="4" height="36" fill="#4a3728"/><rect x="8" y="-72" width="4" height="36" fill="#4a3728"/><g class="cg" fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.4">' + LOGS + '</g>'; },
    sand: function () { return BASE(KIND.sand.cab) + '<path d="M-68 -24 H20 L12 -52 H-62Z" fill="#6f7a50"/><g class="cg"><path class="mound" d="M-64 -52 q26 -26 74 0Z" fill="#d8b98a" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0.05)"/></g>'; }
  };
  // the garbage van: green, with a recycling mark, and a rear hatch that spills its load when it tips
  var VAN = function () {
    return BASE('#3f8a52') + '<path d="M-72 -24 H18 V-58 Q-20 -66 -72 -54Z" fill="#6f9a5c"/><rect x="-72" y="-56" width="6" height="32" fill="#4d7a45"/>' +
      '<circle cx="-30" cy="-42" r="10" fill="#fff"/><path d="M-35 -44 l4 -6 l4 6 M-25 -40 l-4 6 h-9 M-36 -38 l-3 6" stroke="#3f8a52" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<g class="spill" fill="#c9b79a"><circle cx="-76" cy="-30" r="3"/><circle cx="-80" cy="-26" r="2.6" fill="#8fb8c0"/><circle cx="-74" cy="-24" r="2.4" fill="#b5623f"/></g>';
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
      '<rect x="' + (x - 34) + '" y="-52" width="68" height="38" rx="3" fill="#fff" stroke="#c9552b" stroke-width="3"/><circle cx="' + x + '" cy="-42" r="5.5" fill="#c9552b"/><rect x="' + (x - 3.6) + '" y="-43.6" width="7.2" height="3.2" fill="#fff"/>' +
      '<text x="' + x + '" y="-30" text-anchor="middle" textLength="44" lengthAdjust="spacingAndGlyphs" font-size="6.2" font-weight="800" font-family="sans-serif" fill="#c9552b">ENTRY IS</text><text x="' + x + '" y="-21" text-anchor="middle" textLength="56" lengthAdjust="spacingAndGlyphs" font-size="6.2" font-weight="800" font-family="sans-serif" fill="#c9552b">PROHIBITED</text></g>';
  };
  var FENCE = function (a, b) {
    var s = '<path d="M' + a + ' -16 H' + b + ' M' + a + ' -9 H' + b + '" stroke="#6b4b30" stroke-width="2.2" fill="none"/>';
    for (var x = a; x <= b; x += 36) s += '<rect x="' + (x - 1.6) + '" y="-24" width="3.2" height="24" fill="#4a3728"/>';
    return s;
  };

  /* ---------- the forest half of the road, and the timber yard behind it ---------- */
  var MN = function () { return k * 0.78; };
  var xl = function (kind, u, m) { return W * KIND[kind].x + u * m; };
  var xw = function (kind, u, m) { return W + xl(kind, u, m); };
  function drawRoad() {
    var rd = $('road-far'); if (!rd) return;
    var slabs = '', mn = MN();
    for (var x = 0; x < W; x += 34 * k) slabs += 'M' + x.toFixed(0) + ' ' + H * B.padS + ' V' + H * 0.735 + 'M' + x.toFixed(0) + ' ' + H * B.padN + ' V' + H * B.tarTop;
    var bay = function (kind) { var d = KIND[kind], m = k * 0.9; return 'M' + (xl(kind, -150, m)) + ' ' + H * d.bay + ' H' + (xl(kind, 120, m)); };
    rd.innerHTML =
      '<rect y="' + H * 0.585 + '" width="' + W + '" height="' + H * (B.bayN + 0.004 - 0.585) + '" fill="#a3875f" opacity=".0"/>' +
      '<rect y="' + H * B.padN + '" width="' + W + '" height="' + H * (B.tarTop - B.padN) + '" fill="#b9ab97"/>' +
      '<rect y="' + H * B.tarTop + '" width="' + W + '" height="' + H * (B.tarBot - B.tarTop) + '" fill="#6b6760"/><rect y="' + (H * B.tarTop - 1) + '" width="' + W + '" height="3" fill="#8f8270"/>' +
      '<path d="M0 ' + H * 0.6825 + ' H' + W + '" stroke="#d9d2c3" stroke-width="1.8" stroke-dasharray="16 14"/>' +
      '<rect y="' + H * B.padS + '" width="' + W + '" height="' + H * 0.028 + '" fill="#b9ab97"/><rect y="' + H * 0.735 + '" width="' + W + '" height="' + H * 0.17 + '" fill="#8d9a6b"/><path d="' + slabs + '" stroke="#a89d8b" stroke-width="1.2" fill="none"/>' +
      '<rect y="' + (H * B.padS - 1) + '" width="' + W + '" height="3" fill="#8f8270"/><rect y="' + (H * B.edge - 0.004 * H) + '" width="' + W + '" height="5" fill="#8a7e6c"/>' +
      '<path d="' + bay('log') + bay('sand') + '" stroke="#e8c14e" stroke-width="1.6" stroke-dasharray="7 5" fill="none"/>' +
      // the timber yard: fence at the back, a stack of logs, a sawmill shed, and the gate board
      '<g id="yard-log" class="yarddecor">' +
      '<rect x="' + xl('log', -300, mn) + '" y="' + H * 0.598 + '" width="' + 640 * mn + '" height="' + H * (0.652 - 0.598) + '" rx="8" fill="#a3875f" opacity=".95"/>' +
      '<g transform="translate(' + xl('log', 0, mn) + ' ' + H * 0.604 + ') scale(' + mn + ')">' + FENCE(-300, 300) + '</g>' +
      '<g transform="translate(' + xl('log', 0, mn) + ' ' + H * 0.628 + ') scale(' + mn + ')">' +
      '<g fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.2">' + [0, 1, 2, 3].map(function (r) { return '<rect x="-170" y="' + (-11 * (r + 1)) + '" width="72" height="11" rx="5.5"/>'; }).join('') + '</g><g fill="#d2a874" stroke="#5e3f27" stroke-width="1"><circle cx="-168" cy="-5.5" r="4.5"/><circle cx="-168" cy="-16.5" r="4.5"/><circle cx="-168" cy="-27.5" r="4.5"/><circle cx="-168" cy="-38.5" r="4.5"/></g>' +
      '<rect x="150" y="-52" width="92" height="52" fill="#8a6b4a"/><path d="M142 -52 L196 -76 L250 -52Z" fill="#6b4b30"/><rect x="167" y="-30" width="20" height="30" fill="#4a3728"/><rect x="204" y="-40" width="22" height="16" fill="#cfe0e0"/><rect x="222" y="-92" width="10" height="26" fill="#7a6a5a"/><circle class="puff" cx="227" cy="-98" r="7"/>' +
      BOARD(98) + '</g></g>';
  }

  /* ---------- the people and machines of the yards, all in the one sorted layer ---------- */
  function actor(kind, u, yf, markup, flip, cls) {
    var y = H * yf, g = core.add('traffic', '<g class="walkflip" transform="scale(' + (flip || 1) + ' 1)">' + markup + '</g>', 'yardfolk ' + (cls || ''));
    g.setAttribute('transform', 'translate(' + xw(kind, u, MN()).toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (k * dp(y)).toFixed(3) + ')');
    g.__y = y; g.__kind = kind; g.__bx = xw(kind, u, MN()); g.__by = y; g.__bs = k * dp(y); g.__off = 0; g.__dir = kind === 'log' ? 1 : -1; g.classList.add('yardworker'); return g;
  }
  function buildYards() {
    var mn = MN(), ly = H * 0.617, ls = k * dp(ly) * 1.9;
    // the timber yard: a loader whose boom reaches the stack of logs and the truck, and two workers
    var lg = core.add('traffic', '<g class="gate t-hit" transform="translate(' + xw('log', -62, mn).toFixed(1) + ' ' + ly.toFixed(1) + ') scale(' + ls.toFixed(3) + ')">' +
      '<rect x="-34" y="-110" width="80" height="118" fill="transparent"/><circle cx="-18" cy="-9" r="10" fill="#2b2622"/><circle cx="16" cy="-9" r="10" fill="#2b2622"/><circle cx="-18" cy="-9" r="4" fill="#8a8078"/><circle cx="16" cy="-9" r="4" fill="#8a8078"/>' +
      '<rect x="-30" y="-34" width="62" height="22" rx="4" fill="#e0b84e"/><rect x="-28" y="-58" width="24" height="26" rx="3" fill="#c4881f"/><rect x="-24" y="-53" width="16" height="14" fill="#cfe0e0"/><rect x="6" y="-52" width="10" height="20" fill="#4a5560"/>' +
      '<line class="boom" x1="11" y1="-50" x2="11" y2="-100" stroke="#4a5560" stroke-width="5" stroke-linecap="round"/><g class="claw" transform="translate(11 -100)"><rect class="held" x="-14" y="-3" width="28" height="7" rx="3.5" fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.2" style="opacity:0"/><circle r="4" fill="#4a5560"/></g></g>', 'yardfolk yardmach');
    lg.__y = ly; lg.__kind = 'log'; lg.classList.add('yardgear');
    yard.log = { loader: lg, boom: lg.querySelector('.boom'), claw: lg.querySelector('.claw'), held: lg.querySelector('.held'), ph: 0, dropped: false, ls: ls };
    actor('log', -215, 0.628, core.worker('axe'), 1);
    actor('log', 150, 0.632, core.worker('saw'), -1);
    // the sand mine, on the bank in front of the road: a heap, a conveyor up to a hopper that stands over the lorry, a worker, and two carriers with sandbags
    var sy = H * 0.762, ss = k * dp(sy) * 1.1;
    var heap = core.add('traffic', '<g class="gate t-hit"><rect x="-120" y="-60" width="140" height="64" fill="transparent"/><path d="M-120 0 Q-84 -50 -50 -56 Q-14 -48 18 0Z" fill="#d8b98a"/><path d="M-96 -12 q18 -10 36 -6 M-66 -30 q16 -6 30 -2" stroke="#bf9f6e" stroke-width="2" fill="none"/></g>', 'yardfolk');
    heap.setAttribute('transform', 'translate(' + xw('sand', -190, ss).toFixed(1) + ' ' + sy.toFixed(1) + ') scale(' + ss.toFixed(3) + ')'); heap.__y = sy; heap.__kind = 'sand'; heap.classList.add('yardgear');
    var hy = H * 0.752, hs = k * dp(hy) * 1.25;
    var hop = core.add('traffic', '<g class="gate t-hit"><rect x="-40" y="-110" width="150" height="118" fill="transparent"/>' +
      '<path class="beltbg" d="M-110 -26 L-6 -96" stroke="#4a5560" stroke-width="7" stroke-linecap="round"/><path class="beltdash" d="M-110 -26 L-6 -96" stroke="#b0b8bb" stroke-width="2" stroke-dasharray="7 7" fill="none"/>' +
      '<path d="M-34 0 V-92 M52 0 V-92" stroke="#4a5560" stroke-width="3.5"/><path d="M-24 -92 H62 L40 -70 H-2Z" fill="#7d8a90" stroke="#4a5560" stroke-width="2"/><path d="M-12 -92 H50" stroke="#4a5560" stroke-width="2"/>' +
      '<path class="stream" d="M9 -70 V-30" stroke="#d8b98a" stroke-width="5" stroke-dasharray="3 4" fill="none" style="opacity:0"/>' + BOARD(112) + '</g>', 'yardfolk');
    hop.setAttribute('transform', 'translate(' + xw('sand', 0, hs).toFixed(1) + ' ' + hy.toFixed(1) + ') scale(' + hs.toFixed(3) + ')'); hop.__y = hy; hop.__kind = 'sand'; hop.classList.add('yardgear');
    yard.sand = { ph: 0, bags: 0, belt: hop.querySelector('.beltdash'), stream: hop.querySelector('.stream'), carriers: [], pile: null, hs: hs };
    actor('sand', -150, 0.758, core.worker('shovel'), 1);
    var py = H * 0.766;
    yard.sand.pile = core.add('traffic', '<g class="bags"></g>', 'yardfolk');
    yard.sand.pile.setAttribute('transform', 'translate(' + xw('sand', -260, ss).toFixed(1) + ' ' + py.toFixed(1) + ') scale(' + (ss * 1.1).toFixed(3) + ')'); yard.sand.pile.__y = py; yard.sand.pile.__kind = 'sand'; yard.sand.pile.classList.add('yardgear');
    [0, 1].forEach(function (i) {
      var yf = 0.757 + i * 0.007, g = actor('sand', -200, yf, core.person('bag'), 1, 'carrier');
      yard.sand.carriers.push({ g: g, off: i * 0.5, yf: yf, last: -1 });
    });
  }
  function draw() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k;
    [].slice.call(svg.querySelectorAll('#traffic .truck, #traffic .yardfolk')).forEach(function (e) { e.remove(); });
    veh = []; yard = {};
    drawRoad(); buildYards(); reorder();
  }

  /* ---------- depth order ---------- */
  function reorder() {
    var tl = $('traffic'); if (!tl) return;
    var sorted = [].slice.call(tl.children).map(function (e, i) { return { e: e, i: i, y: e.__y || 0 }; })
      .sort(function (a, b) { return a.y - b.y || a.i - b.i; }).map(function (o) { return o.e; });
    var ref = null;
    for (var i = sorted.length - 1; i >= 0; i--) { if (sorted[i].nextSibling !== ref) tl.insertBefore(sorted[i], ref); ref = sorted[i]; }
  }

  /* ---------- vehicles: cars and lorries on the shared road ---------- */
  var animalsOnRoad = function () { return window.keTown && window.keTown.roadAnimals ? window.keTown.roadAnimals() : []; };
  var inView = function (x) { return x > -40 && x < W + 40 || x > W - 40 && x < 2 * W + 40; };
  var blocked = function (kd) { return clock < heldUntil || core.blockedBy(KIND[kd].gauge); };
  var working = function (kd) { return !core.away(KIND[kd].id) && !blocked(kd); };
  var smooth = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function add(t, art, honkY) {
    t.el = core.add('traffic', '<g class="sd"><rect x="-80" y="-90" width="150" height="96" fill="transparent"/>' + art + '</g><text class="honk" y="' + honkY + '" text-anchor="middle" font-size="' + 11 * k + '" font-weight="800" fill="#c9552b" opacity="0">BEEP</text>', 'truck ' + t.cls);
    t.sd = t.el.querySelector('.sd'); t.honk = t.el.querySelector('.honk'); t.cg = t.el.querySelector('.cg'); t.mound = t.el.querySelector('.mound');
    veh.push(t); place(t); reorder();
  }
  function place(t) {
    var s = vs(t.y, t.mult); t.s = s;
    t.el.__y = t.y;
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    t.sd.setAttribute('transform', 'scale(' + (t.dir * s).toFixed(3) + ' ' + s.toFixed(3) + ')');
    t.len = (t.kind ? 126 : t.cart ? 120 : 98) * s;
  }
  var VAN_BAY = 0.762;
  function spawnVan() {
    var site = window.keWaste ? window.keWaste.x() : W * 1.3;
    var t = { cls: 'van', van: true, dir: 1, x: -110 * k, y: laneY(1), v: 0, vmax: 36 * k, wait: 0, mult: 1.7, st: 'drive', pause: 0, load: 0, run: 0, done: false,
      stops: window.keBins ? window.keBins.stops() : [] };
    add(t, VAN(), -76);
    t.el.__act = 'A garbage van is collecting rubbish from the bins';
    t.stop = site;
    return t;
  }
  function callVan() { if (veh.some(function (o) { return o.van; })) return false; spawnVan(); return true; }
  function vanStep(t, dt) {
    var lane = laneY(1), bay = H * VAN_BAY;
    if (t.st === 'drive') {
      if (t.pause > 0) {
        t.pause -= dt; t.v += (0 - t.v) * Math.min(1, dt * 4); t.x += t.v * dt;
        if (t.pause <= 0) t.el.classList.remove('collecting');
        return;
      }
      t.y = lane;
      var next = t.done ? null : t.stops.filter(function (x) { return x >= t.x - 6 * k; })[0];
      if (next != null) {
        drive(t, dt, next);
        if (next - t.x <= 2 * k) {
          t.stops = t.stops.filter(function (x) { return x !== next; });
          t.pause = 2.6; t.v = 0; t.el.classList.add('collecting');
          var n = window.keBins ? window.keBins.empty(next) : 0; t.load += n;
          core.hearts(next, H * 0.69);
        }
        return;
      }
      if (t.done) { drive(t, dt, null); return; }
      var gap = (t.stop - t.x);
      drive(t, dt, t.stop);
      t.y = lane + (bay - lane) * smooth(1 - gap / (100 * k));
      if (gap <= 1.5) { t.x = t.stop; t.y = bay; t.v = 0; t.st = 'unload'; t.unload = 8; t.el.classList.add('tipping'); sayF(SAY.vanAt); }
    } else if (t.st === 'unload') {
      t.unload -= dt;
      if (t.unload <= 0) {
        t.el.classList.remove('tipping'); t.st = 'leave'; t.run = 0; t.done = true;
        if (window.keWaste) window.keWaste.deliver(Math.max(1, t.load));
        t.honk.setAttribute('opacity', '1'); setTimeout(function () { t.honk.setAttribute('opacity', '0'); }, 1200);
      }
    } else {
      t.v += (t.vmax - t.v) * Math.min(1, dt * 1.5);
      t.run += t.v * dt; t.x += t.v * dt;
      t.y = bay + (lane - bay) * smooth(t.run / (90 * k));
      if (t.run >= 90 * k) { t.y = lane; t.st = 'drive'; }
    }
  }
  function spawnCar(dir) {
    var c = CAR_COLOURS[Math.floor(Math.random() * CAR_COLOURS.length)];
    add({ cls: 'car', dir: dir, x: dir > 0 ? -90 * k : 2 * W + 90 * k, y: laneY(dir), v: 0, vmax: rand(44, 62) * k, wait: 0, mult: 1.5, st: 'drive' }, CAR(c), -56);
  }
  // a horse or a donkey pulling a cart, slowly, with its driver
  var CART = function (horse) {
    var body = horse ? '#8a5a2c' : '#9a9aa0', dark = horse ? '#5e3d1f' : '#6f6f76';
    var leg = function (x, d) { return '<rect class="cartleg" style="animation-delay:-' + d + 's" x="' + x + '" y="-26" width="4" height="26" rx="1.6" fill="' + dark + '"/>'; };
    return '<ellipse cy="0" rx="58" ry="3.5" fill="rgba(0,0,0,.16)"/>' + leg(18, 0) + leg(32, .25) + leg(22, .25) + leg(36, 0) +
      '<g class="cartbob"><rect x="-64" y="-36" width="54" height="16" rx="2" fill="#8a6b4a"/><rect x="-64" y="-42" width="54" height="4" fill="#6b4b30"/><path d="M-10 -28 L10 -33" stroke="#6b4b30" stroke-width="3"/>' +
      '<circle cx="-46" cy="-12" r="13" fill="#4a3728"/><circle cx="-46" cy="-12" r="4.5" fill="#c9b79a"/><path d="M-46 -25 V1 M-59 -12 H-33" stroke="#c9b79a" stroke-width="1.4"/>' +
      '<ellipse cx="-52" cy="-45" rx="9" ry="6" fill="#d8c9a0"/><ellipse cx="-36" cy="-45" rx="9" ry="6" fill="#c8b890"/>' +
      '<g transform="translate(-22 -36) scale(.62)">' + core.person('') + '</g>' +
      '<ellipse cx="28" cy="-34" rx="21" ry="10" fill="' + body + '"/><path d="M42 -38 L54 -52 L62 -47 L56 -34Z" fill="' + body + '"/><path d="M52 -52 L50 -60 M58 -50 L60 -58" stroke="' + dark + '" stroke-width="3" stroke-linecap="round"/><circle cx="58" cy="-46" r="1.3" fill="#2b2622"/><path d="M8 -34 q-8 4 -6 16" stroke="' + dark + '" stroke-width="3" fill="none"/></g>';
  };
  function spawnCart(dir) {
    add({ cls: 'cart', cart: true, dir: dir, x: dir > 0 ? -100 * k : 2 * W + 100 * k, y: laneY(dir), v: 0, vmax: 30 * k, wait: 0, mult: 1.35, st: 'drive' }, CART(Math.random() < 0.5), -66);
  }
  function spawnTruck(kd) {
    var d = KIND[kd], t = { cls: 'fartruck', kind: kd, dir: d.dir, x: d.dir > 0 ? -110 * k : 2 * W + 110 * k, y: laneY(d.dir), v: 0, vmax: 40 * k, wait: 0, mult: d.mult, st: 'drive', prog: 0, steps: 0, loaded: false };
    add(t, TRUCK[kd](), -76);
    t.el.__act = kd === 'log' ? 'A timber truck is being loaded with felled logs' : 'A sand truck is being filled with sand from the river mine';
    t.stop = W + W * d.x + d.off * t.s * d.dir;
  }
  function follow(t, dt) {
    var gap = 1e9, byAnimal = false;
    veh.forEach(function (o) { if (o === t || o.dir !== t.dir || o.st === 'bay' || o.st === 'unload') return; var d = (o.x - t.x) * t.dir; if (d > 0) gap = Math.min(gap, d - (o.len + t.len) / 2); });
    animalsOnRoad().forEach(function (a) {
      var d = (a.x - t.x) * t.dir;
      if (d > 0 && d < 300 * k) { var g = d - t.len / 2 - 20 * k; if (g < gap) { gap = g; byAnimal = true; } }
    });
    return { gap: gap, byAnimal: byAnimal };
  }
  function drive(t, dt, target) {
    var f = follow(t, dt), want = t.vmax, near = 70 * k;
    if (f.gap < 14 * k) want = 0; else if (f.gap < 100 * k) want = t.vmax * (f.gap - 14 * k) / (86 * k);
    if (target != null) {
      var remain = (target - t.x) * t.dir;
      if (remain < 110 * k) want = Math.min(want, Math.max(6 * k, t.vmax * remain / (110 * k)));
    }
    t.v += (want - t.v) * Math.min(1, dt * 3);
    if (t.v < 1.2 && want === 0) t.v = 0;
    t.waiting = t.v < 2.5 && f.byAnimal && f.gap < 130 * k;
    if (t.waiting) {
      t.wait += dt;
      if (t.wait > 1.4 && clock > honkAt && inView(t.x)) { honkAt = clock + 5; t.honk.setAttribute('opacity', '1'); setTimeout(function () { t.honk.setAttribute('opacity', '0'); }, 1100); }
      if (t.wait > 2 && clock > waitSaid && inView(t.x)) { waitSaid = clock + 60; say(SAY.wait); }
    } else t.wait = 0;
    t.x += t.dir * t.v * dt;
  }
  function setCargo(t) {
    if (t.kind === 'log') { var n = Math.round(t.steps); [].forEach.call(t.cg.children, function (c, i) { c.style.opacity = i < n ? '1' : '0'; }); }
    else t.mound.style.transform = 'scaleY(' + (0.05 + 0.95 * t.prog).toFixed(3) + ')';
  }
  function step(t, dt) {
    if (t.van) { vanStep(t, dt); return; }
    if (!t.kind) { drive(t, dt, null); return; }
    var d = KIND[t.kind], lane = laneY(t.dir), bay = H * d.bay;
    if (t.st === 'drive') {
      if (t.loaded || core.away(d.id)) { t.y = lane; drive(t, dt, null); return; }
      var gapToStop = (t.stop - t.x) * t.dir;
      drive(t, dt, t.stop);
      t.y = lane + (bay - lane) * smooth(1 - gapToStop / (100 * k));
      if (gapToStop <= 1.5) { t.x = t.stop; t.y = bay; t.v = 0; t.st = 'bay'; sayF(SAY[t.kind]); }
    } else if (t.st === 'bay') {
      if (core.away(d.id) || t.prog >= 1) {
        t.st = 'leave'; t.run = 0;
        if (t.prog >= 1) { t.loaded = true; t.honk.setAttribute('opacity', '1'); setTimeout(function () { t.honk.setAttribute('opacity', '0'); }, 1200); }
        return;
      }
      if (t.kind === 'sand' && working('sand')) { t.prog = Math.min(1, t.prog + dt / 24); setCargo(t); }
    } else {
      // pull out of the bay, back into the lane and away, the way it was facing
      t.v += (t.vmax - t.v) * Math.min(1, dt * 1.5);
      t.run += t.v * dt;
      t.x += t.dir * t.v * dt;
      t.y = bay + (lane - bay) * smooth(t.run / (90 * k));
      if (t.run >= 90 * k) { t.y = lane; t.st = 'drive'; t.loaded = true; }
    }
  }

  // the loader's boom: one slow, continuous swing per log. Grab at the stack, lift, swing to the lorry, let go, swing back.
  var BOOM = { stack: [-72, 8], truck: [70, 16] };
  function loaderStep(dt) {
    var Y = yard.log, t = veh.filter(function (o) { return o.kind === 'log' && o.st === 'bay'; })[0];
    if (!Y) return;
    var go = t && working('log');
    if (go) Y.ph += dt / 4.2;
    var ph = Y.ph % 1, target, holding = false;
    if (!t) target = 0.5;
    else { target = smooth(smooth(0.5 - 0.5 * Math.cos(2 * Math.PI * ph))); holding = ph > 0.07 && ph < 0.47; }
    if (Y.cu == null) Y.cu = target;
    Y.cu += (target - Y.cu) * Math.min(1, dt * 5);
    var u = Y.cu;
    var ang = function (p) { var a = Math.atan2(p[1], p[0]) * 180 / Math.PI; return a < 0 ? a + 360 : a; };
    var aS = ang(BOOM.stack), aT = ang(BOOM.truck), lS = Math.hypot(BOOM.stack[0], BOOM.stack[1]), lT = Math.hypot(BOOM.truck[0], BOOM.truck[1]);
    // the arm swings over the top (up), not through the ground
    var a1 = (aS + (aT + 360 - aS) * u) * Math.PI / 180, l = lS + (lT - lS) * u, lift = Math.sin(Math.PI * u) * 22;
    var tx = l * Math.cos(a1), ty = l * Math.sin(a1) - lift * 0.0;
    Y.boom.setAttribute('x2', (11 + tx).toFixed(1)); Y.boom.setAttribute('y2', (-50 + ty).toFixed(1));
    Y.claw.setAttribute('transform', 'translate(' + (11 + tx).toFixed(1) + ' ' + (-50 + ty).toFixed(1) + ')');
    Y.held.style.opacity = holding ? '1' : '0';
    // one more log on the lorry each time the arm lets go
    if (t && go && ph >= 0.5 && !Y.dropped) { Y.dropped = true; t.steps = Math.min(9, t.steps + 1); t.prog = t.steps / 9; setCargo(t); }
    if (ph < 0.5) Y.dropped = false;
    if (!t) { Y.ph = 0; Y.dropped = false; }
  }
  function sandStep(dt) {
    var Z = yard.sand; if (!Z) return;
    var t = veh.filter(function (o) { return o.kind === 'sand' && o.st === 'bay'; })[0], go = t && working('sand');
    Z.belt.style.animation = go ? 'ke-belt .7s linear infinite' : 'none';
    Z.stream.style.opacity = go ? '1' : '0';
    if (go) Z.ph += dt / 3.2;
    Z.carriers.forEach(function (c) {
      var p = (Z.ph + c.off) % 1, from = -200, to = -262, u = p < 0.45 ? p / 0.45 : p < 0.55 ? 1 : p < 0.9 ? 1 - (p - 0.55) / 0.35 : 0, y = H * c.yf;
      var x = xw('sand', from + (to - from) * smooth(u), MN()) + (c.g.__off || 0) * c.g.__dir;
      c.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (k * dp(y)).toFixed(3) + ')');
      c.g.firstChild.setAttribute('transform', 'scale(' + (p < 0.5 ? -1 : 1) + ' 1)');
      var round = Math.floor(Z.ph + c.off);
      if (go && p >= 0.5 && p < 0.6 && c.last !== round) { c.last = round; Z.bags = Math.min(8, Z.bags + 1); drawBags(); }
    });
    if (!t && Z.bags > 0) { Z.bags = 0; drawBags(); }
  }
  function drawBags() {
    var Z = yard.sand, s = '';
    for (var i = 0; i < Z.bags; i++) s += '<ellipse cx="' + ((i % 4) * 14 - 20 + (i > 3 ? 7 : 0)) + '" cy="' + (-4 - Math.floor(i / 4) * 8) + '" rx="8" ry="4.6" fill="#c8b89a" stroke="#9c8c6c" stroke-width="1"/>';
    Z.pile.querySelector('.bags').innerHTML = s;
  }
  // While volunteers stand at a yard the workers walk off and the lorry driver leaves, but the machines, the logs and the sand stay where they are.
  // Only when the forest or river has really healed does the whole industry come down.
  var downSaid = { log: false, sand: false };
  function yardsAlive() {
    ['log', 'sand'].forEach(function (kd) {
      var id = KIND[kd].id, rec = core.recovered(id), wk = core.walked(id) || rec;
      [].forEach.call(svg.querySelectorAll('#traffic .yardfolk'), function (e) {
        if (e.__kind !== kd) return;
        if (e.classList.contains('yardworker')) e.__leaving = wk; else e.classList.toggle('gone', rec);
      });
      var dg = kd === 'log' ? $('yard-log') : null; if (dg) dg.classList.toggle('gone', rec);
      if (rec && !downSaid[kd]) { downSaid[kd] = true; sayF(kd === 'log' ? SAY.downLog : SAY.downSand); }
      if (!rec) downSaid[kd] = false;
    });
  }
  // workers walk away along the road side, and walk back when the volunteers leave and the place is still unhealthy
  function workersStep(dt) {
    [].forEach.call(svg.querySelectorAll('#traffic .yardworker'), function (e) {
      if (e.__off == null || e.classList.contains('carrier')) {
        if (e.__off != null) { e.__off += (e.__leaving ? 1 : -1.6) * 30 * dt; e.__off = Math.max(0, Math.min(340, e.__off)); e.style.opacity = e.__off > 260 ? Math.max(0, (340 - e.__off) / 80).toFixed(2) : '1'; e.style.display = e.__off >= 340 ? 'none' : ''; }
        return;
      }
      e.__off += (e.__leaving ? 1 : -1.6) * 30 * dt;
      e.__off = Math.max(0, Math.min(340, e.__off));
      e.setAttribute('transform', 'translate(' + (e.__bx + e.__dir * e.__off).toFixed(1) + ' ' + e.__by.toFixed(1) + ') scale(' + e.__bs.toFixed(3) + ')');
      e.style.opacity = e.__off > 260 ? Math.max(0, (340 - e.__off) / 80).toFixed(2) : '1';
      e.style.display = e.__off >= 340 ? 'none' : '';
    });
  }

  function frame(dt) {
    clock += dt;
    if (!$('traffic')) return;
    sortIn -= dt; if (sortIn <= 0) { sortIn = 0.2; reorder(); }
    yardTick -= dt; if (yardTick <= 0) { yardTick = 1; yardsAlive(); }
    veh.forEach(function (t) { if (t.kind) t.el.classList.toggle('loading', t.st === 'bay' && working(t.kind)); });
    veh.slice().forEach(function (t) {
      step(t, dt);
      var gone = (t.dir > 0 && t.x > 2 * W + 130 * k) || (t.dir < 0 && t.x < -130 * k);
      if (gone) { t.el.remove(); veh.splice(veh.indexOf(t), 1); if (t.kind) gapAt[t.kind] = clock; return; }
      place(t);
    });
    workersStep(dt); loaderStep(dt); sandStep(dt);
    var held = veh.some(function (t) { return t.st === 'bay' && blocked(t.kind) && !core.away(KIND[t.kind].id); });
    if (held && clock > nextWord) { nextWord = clock + 30; sayF(SAY.held); }
    if (core.still()) return;
    veh.forEach(function (t) { if (t.cart) t.el.classList.toggle('cart-halt', t.v < 1); });
    cartTimer -= dt;
    if (cartTimer <= 0) {
      cartTimer = rand(30, 55);
      var cdir = Math.random() < 0.5 ? 1 : -1;
      if (!veh.some(function (o) { return o.cart; }) && !veh.some(function (o) { return o.dir === cdir && Math.abs(o.x - (cdir > 0 ? -100 * k : 2 * W + 100 * k)) < 240 * k; })) spawnCart(cdir);
    }
    ['log', 'sand'].forEach(function (kd) {
      if (veh.some(function (t) { return t.kind === kd; })) return;
      if (!working(kd) || clock - gapAt[kd] < (kd === 'log' ? 6 : 8) || clock < (kd === 'log' ? 2 : 6)) return;
      spawnTruck(kd);
    });
    [1, -1].forEach(function (dir, i) {
      carTimer[i] -= dt;
      if (carTimer[i] > 0) return;
      carTimer[i] = rand(5, 10);
      var cars = veh.filter(function (o) { return o.dir === dir; });
      if (cars.length >= (core.lite() ? 3 : 6)) return;
      var entry = dir > 0 ? -90 * k : 2 * W + 90 * k;
      if (cars.some(function (o) { return Math.abs(o.x - entry) < 220 * k; })) return;
      spawnCar(dir);
    });
  }
  function tap() {
    heldUntil = clock + 60;
    core.standGroup('land'); core.standGroup('water');
    say(SAY.gate);
  }

  window.keRoad = { tap: tap, callVan: callVan, laneY: laneY, vehicles: function () { return veh.filter(function (v) { return v.st !== 'bay'; }).map(function (v) { return { x: v.x, dir: v.dir, len: v.len }; }); } };
  core.on('built', draw);
  core.on('restart', function () { heldUntil = 0; clock = 0; cartTimer = 8; carTimer = [3, 6]; gapAt = { log: -99, sand: -99 }; });
  core.on('frame', frame);
})();
