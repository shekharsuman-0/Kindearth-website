/* Grow Mode: the bridge and the gate. Everything illegal happens on the far bank, behind a gate marked
   "Entry is prohibited". A dirt track runs from the forest down to the gate, then a bridge crosses the river
   to the road. Loaded trucks drive TOWARDS you along that track and bridge (so you see their fronts and they
   grow as they come closer), turn onto the road, and drive off through the town. Volunteers (or the stop
   buttons) can hold them at the gate. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, rand = core.rand, at = core.at, T = core.T;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var W = 800, H = 560, k = 1, gx = 512, clock = 0, nextTruck = 7, nextWord = 0, heldUntil = 0, gateEls = null, arm = null;
  var Y0 = 0.62, Y_GATE = 0.735, Y_ROAD = 0.935;   // far up the track, the gate, the end of the bridge (fractions of H)

  var SAY = {
    log: 'A loaded log truck rolls out through the forbidden gate, across the bridge and away.',
    sand: 'A sand truck leaves the river for the road. Sand is being carried off, load by load.',
    wait: 'A truck waits while a stray crosses. Everyone gets where they are going.',
    held: 'The trucks are held at the gate. Nothing leaves while the volunteers stand there.',
    gate: 'Volunteers are standing at the gate. The loaded trucks cannot get through.'
  };
  var say = function (t) { core.say(T(t)); };
  var KIND = {
    log: { id: 'truck', gauge: 'land', art: 'logTruck', off: -30, left: 0.65 },
    sand: { id: 'sandtruck', gauge: 'water', art: 'sandTruck', off: 36, left: 0.65 }
  };
  var SIGNS = [['NO ENTRY', 'FOR TRUCKS'], ['STOP ILLEGAL', 'FELLING'], ['STOP ILLEGAL', 'MINING'], ['SAVE OUR', 'RIVER AND FOREST']];

  // a truck seen from the front, feet at 0,0: this is what you see when it drives towards you
  var CAB = '<rect x="-30" y="-14" width="60" height="7" rx="2" fill="#3a332d"/><rect x="-26" y="-62" width="52" height="48" rx="4" fill="#b8532e"/><rect x="-29" y="-67" width="58" height="7" rx="2" fill="#8c3d20"/>' +
    '<rect x="-20" y="-57" width="40" height="22" rx="2" fill="#cfe0e0"/><path d="M0 -57 V-35" stroke="#8fa5a8" stroke-width="2"/><rect x="-16" y="-31" width="32" height="14" rx="2" fill="#4a3f38"/><path d="M-16 -26 H16 M-16 -21 H16" stroke="#6b5e54" stroke-width="1.6"/>' +
    '<circle class="hl" cx="-22" cy="-24" r="4.2"/><circle class="hl" cx="22" cy="-24" r="4.2"/>' +
    '<rect x="-39" y="-17" width="10" height="17" rx="3" fill="#2b2622"/><rect x="29" y="-17" width="10" height="17" rx="3" fill="#2b2622"/><rect x="31" y="-92" width="4" height="30" fill="#8a8078"/>';
  var FRONT = {
    log: '<ellipse cy="0" rx="40" ry="5" fill="rgba(0,0,0,.18)"/><rect x="-33" y="-100" width="66" height="40" rx="4" fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.5"/>' +
      '<g fill="#d2a874" stroke="#5e3f27" stroke-width="1.2"><circle cx="-22" cy="-90" r="8"/><circle cx="-6" cy="-90" r="8"/><circle cx="10" cy="-90" r="8"/><circle cx="26" cy="-90" r="7"/><circle cx="-14" cy="-74" r="8"/><circle cx="2" cy="-74" r="8"/><circle cx="18" cy="-74" r="8"/></g>' + CAB,
    sand: '<ellipse cy="0" rx="40" ry="5" fill="rgba(0,0,0,.18)"/><rect x="-33" y="-72" width="66" height="12" rx="3" fill="#6f7a50"/><path d="M-31 -70 Q-18 -104 0 -100 Q20 -104 31 -70Z" fill="#d8b98a"/><path d="M-18 -84 q6 -4 12 0 M4 -88 q6 -4 12 0" stroke="#bf9f6e" stroke-width="2" fill="none"/>' + CAB
  };

  function draw() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k; gx = W * 0.64;
    var road = $('road-f'), top = H * Y_GATE, bot = H * Y_ROAD, far = H * Y0;
    if (!road) return;
    var deck = (gx - 28 * k) + ',' + top + ' ' + (gx + 28 * k) + ',' + top + ' ' + (gx + 54 * k) + ',' + bot + ' ' + (gx - 54 * k) + ',' + bot;
    var track = (gx - 8 * k) + ',' + far + ' ' + (gx + 8 * k) + ',' + far + ' ' + (gx + 28 * k) + ',' + top + ' ' + (gx - 28 * k) + ',' + top;
    road.insertAdjacentHTML('beforeend',
      // the dirt track from the forest to the gate
      '<polygon points="' + track + '" fill="#a98f6a" opacity=".95"/><path d="M' + (gx - 8 * k) + ' ' + far + ' L' + (gx - 28 * k) + ' ' + top + ' M' + (gx + 8 * k) + ' ' + far + ' L' + (gx + 28 * k) + ' ' + top + '" stroke="#7a5c42" stroke-width="2.5" fill="none"/>' +
      '<g class="bridge"><polygon points="' + deck + '" fill="#8a7a66" stroke="#5b4a3a" stroke-width="2.5"/>' +
      '<path d="M' + gx + ' ' + (top + 4) + ' V' + bot + '" stroke="#d9d2c3" stroke-width="2.5" stroke-dasharray="10 8"/>' +
      '<path d="M' + (gx - 28 * k) + ' ' + top + ' L' + (gx - 54 * k) + ' ' + bot + ' M' + (gx + 28 * k) + ' ' + top + ' L' + (gx + 54 * k) + ' ' + bot + '" stroke="#4a3728" stroke-width="4"/>' +
      [0.2, 0.45, 0.7, 0.92].map(function (f) { var y = top + (bot - top) * f, hw = (28 + 26 * f) * k; return '<path d="M' + (gx - hw) + ' ' + y + ' v' + -9 * k + ' M' + (gx + hw) + ' ' + y + ' v' + -9 * k + '" stroke="#4a3728" stroke-width="3"/>'; }).join('') + '</g>' +
      // the gate on the far bank: a watchman's hut, a barrier arm and the sign
      '<g class="gate t-hit"><rect x="' + (gx - 100 * k) + '" y="' + (top - 80 * k) + '" width="' + 235 * k + '" height="' + 88 * k + '" fill="transparent"/>' +
      '<rect x="' + (gx - 86 * k) + '" y="' + (top - 34 * k) + '" width="' + 26 * k + '" height="' + 34 * k + '" fill="#a98f6a"/><path d="M' + (gx - 90 * k) + ' ' + (top - 34 * k) + ' h' + 34 * k + ' l' + -4 * k + ' ' + -9 * k + ' h' + -26 * k + 'Z" fill="#7a5c42"/><rect x="' + (gx - 80 * k) + '" y="' + (top - 26 * k) + '" width="' + 9 * k + '" height="' + 9 * k + '" fill="#ffe39a"/>' +
      '<rect x="' + (gx - 36 * k) + '" y="' + (top - 40 * k) + '" width="' + 6 * k + '" height="' + 40 * k + '" fill="#4a3728"/><rect x="' + (gx + 30 * k) + '" y="' + (top - 40 * k) + '" width="' + 6 * k + '" height="' + 40 * k + '" fill="#4a3728"/>' +
      '<g class="gate-arm"><rect x="' + (gx - 34 * k) + '" y="' + (top - 30 * k) + '" width="' + 66 * k + '" height="' + 5 * k + '" fill="#c9552b"/><path d="M' + (gx - 26 * k) + ' ' + (top - 27.5 * k) + ' H' + (gx + 30 * k) + '" stroke="#fff" stroke-width="' + 5 * k + '" stroke-dasharray="' + 8 * k + ' ' + 8 * k + '"/></g>' +
      '<path d="M' + (gx - 120 * k) + ' ' + (top - 14 * k) + ' H' + (gx - 90 * k) + ' M' + (gx + 40 * k) + ' ' + (top - 14 * k) + ' H' + (gx + 150 * k) + '" stroke="#6b4b30" stroke-width="3"/>' +
      '<rect x="' + (gx + 50 * k) + '" y="' + (top - 40 * k) + '" width="' + 4 * k + '" height="' + 40 * k + '" fill="#4a3728"/><rect x="' + (gx + 106 * k) + '" y="' + (top - 40 * k) + '" width="' + 4 * k + '" height="' + 40 * k + '" fill="#4a3728"/>' +
      '<rect x="' + (gx + 42 * k) + '" y="' + (top - 76 * k) + '" width="' + 76 * k + '" height="' + 40 * k + '" rx="3" fill="#fff" stroke="#c9552b" stroke-width="3"/><circle cx="' + (gx + 58 * k) + '" cy="' + (top - 56 * k) + '" r="' + 8 * k + '" fill="#c9552b"/><rect x="' + (gx + 53 * k) + '" y="' + (top - 58 * k) + '" width="' + 10 * k + '" height="' + 4 * k + '" fill="#fff"/>' +
      '<text x="' + (gx + 88 * k) + '" y="' + (top - 59 * k) + '" text-anchor="middle" font-size="' + 7.6 * k + '" font-weight="800" font-family="sans-serif" fill="#c9552b">ENTRY IS</text><text x="' + (gx + 88 * k) + '" y="' + (top - 48 * k) + '" text-anchor="middle" font-size="' + 7.6 * k + '" font-weight="800" font-family="sans-serif" fill="#c9552b">PROHIBITED</text></g>');
    arm = svg.querySelector('.gate-arm');
    veh = []; gateEls = null;
    var tl = $('traffic'); if (tl) [].slice.call(tl.querySelectorAll('.truck')).forEach(function (e) { e.remove(); });
  }

  /* ---------- vehicles ---------- */
  // everything here lives in world coordinates: the town is x 0..W and the forest is W..2W
  var LANE_L = 0.955, LANE_R = 0.99, veh = [], carTimer = [3, 6], honkAt = 0, waitSaid = 0, shelterSaid = 0;
  var CAR_COLOURS = ['#c9552b', '#26686C', '#e0b84e', '#7E9266', '#d9d2c3', '#4a5f8a', '#b86a8a'];
  var CAR = function (c) {
    return '<ellipse cy="0" rx="48" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M-48 -8 L-48 -20 Q-46 -24 -38 -25 L-24 -26 L-14 -38 Q-12 -40 -6 -40 L16 -40 Q22 -40 26 -34 L34 -26 L44 -24 Q50 -22 50 -16 L50 -8Z" fill="' + c + '"/>' +
      '<path d="M-12 -35 L-19 -27 L-4 -27 L-4 -35Z M0 -35 L0 -27 L23 -27 L17 -35Z" fill="#cfe0e0"/><rect x="-48" y="-12" width="98" height="3" fill="rgba(0,0,0,.18)"/>' +
      '<circle cx="-28" cy="-7" r="7.5" fill="#2b2622"/><circle cx="-28" cy="-7" r="3" fill="#9a948a"/><circle cx="28" cy="-7" r="7.5" fill="#2b2622"/><circle cx="28" cy="-7" r="3" fill="#9a948a"/>' +
      '<circle class="hl" cx="48" cy="-17" r="3.4"/><rect x="-49" y="-19" width="3" height="6" fill="#c0392b"/>';
  };
  var inTown = function (x) { return x > -40 && x < W + 40; };
  var animalsOnRoad = function () { return window.keTown && window.keTown.roadAnimals ? window.keTown.roadAnimals() : []; };
  var laneY = function (dir) { return H * (dir > 0 ? LANE_R : LANE_L); };

  // one street, one depth order: whatever stands lower on the screen is nearer to you, so it is drawn later and hides what is behind it.
  // A truck in the road therefore covers the people on the pavement across it, and a cow crossing in front of a truck covers the truck.
  function reorder() {
    var tl = $('traffic'); if (!tl) return;
    var sorted = [].slice.call(tl.children).map(function (e, i) { return { e: e, i: i, y: e.__y || 0 }; })
      .sort(function (a, b) { return a.y - b.y || a.i - b.i; }).map(function (o) { return o.e; });
    var ref = null;
    for (var i = sorted.length - 1; i >= 0; i--) { if (sorted[i].nextSibling !== ref) tl.insertBefore(sorted[i], ref); ref = sorted[i]; }
  }
  var sortIn = 0;
  function spawnCar(dir) {
    var c = pickC();
    var t = { kind: 'car', dir: dir, x: dir > 0 ? -150 * k : 2 * W + 150 * k, y: laneY(dir), leg: 3, v: 0, vmax: rand(70, 96) * k, len: 124 * k, wait: 0, side: 1.24 * k };
    t.el = core.add('traffic', '<g class="sd">' + '<rect x="-52" y="-42" width="104" height="48" fill="transparent"/>' + CAR(c) + '</g><text class="honk" y="-60" text-anchor="middle" font-size="' + 13 * k + '" font-weight="800" fill="#c9552b" opacity="0">BEEP</text>', 'truck car');
    t.sd = t.el.querySelector('.sd'); t.honk = t.el.querySelector('.honk');
    veh.push(t); reorder(); drawVeh(t);
  }
  function pickC() { return CAR_COLOURS[Math.floor(Math.random() * CAR_COLOURS.length)]; }
  function drawVeh(t) {
    t.el.__y = t.y;
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    if (t.kind === 'car') t.sd.setAttribute('transform', 'scale(' + (t.dir * t.side).toFixed(3) + ' ' + t.side.toFixed(3) + ')');
  }

  // follow the vehicle in front, and stop for anything on the road: this is what lets strays and trucks share a street
  function roadSpeed(t, dt) {
    var gap = 1e9, byAnimal = false, hl = t.len / 2;
    veh.forEach(function (o) {
      if (o === t || o.leg < 2 || o.dir !== t.dir) return;
      var d = (o.x - t.x) * t.dir;
      if (d > 0) gap = Math.min(gap, d - (o.len + t.len) / 2);
    });
    animalsOnRoad().forEach(function (a) {
      var d = (a.x - t.x) * t.dir;
      if (d > 0 && d < 400 * k) { var g = d - hl - 34 * k; if (g < gap) { gap = g; byAnimal = true; } }
    });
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

  /* ---------- the loaded trucks from the far bank ---------- */
  var persp = function (y) { return k * (0.34 + (y - H * Y0) / (H * (Y_ROAD - Y0)) * 0.66); };
  var GX = function () { return W + gx; };   // the gate, in world coordinates
  function spawn(kind) {
    var d = KIND[kind], dir = Math.random() < d.left ? -1 : 1;
    var t = { kind: kind, d: d, dir: dir, y: H * Y0, x: GX() + d.off * k, leg: 0, u: 0, wait: 0, s: 0.34 * k, speed: kind === 'log' ? 1 : 0.9, v: 0, vmax: 62 * k, len: 168 * k, side: 1.1 * k };
    t.el = core.add('traffic', '<g class="fr"><rect x="-44" y="-110" width="88" height="116" fill="transparent"/>' + FRONT[kind] + '</g><g class="sd" style="opacity:0"><rect x="-80" y="-86" width="150" height="92" fill="transparent"/>' + window.keArt[d.art] + '<path class="beam" d="M52 -30 L150 -50 L150 -6Z" fill="#fff3b0"/></g><text class="honk" y="-130" text-anchor="middle" font-size="' + 13 * k + '" font-weight="800" fill="#c9552b" opacity="0">BEEP</text>', 'truck');
    t.fr = t.el.querySelector('.fr'); t.sd = t.el.querySelector('.sd'); t.honk = t.el.querySelector('.honk');
    veh.push(t); place(t);
    say(kind === 'log' ? SAY.log : SAY.sand);
  }
  function place(t) {
    t.el.__y = t.y;
    var u = t.u, front = t.leg < 2 ? 1 : Math.max(0, 1 - u * 1.5), side = t.leg < 2 ? 0 : Math.min(1, Math.max(0, (u - 0.25) * 1.5) + (t.leg >= 3 ? 1 : 0));
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    t.fr.setAttribute('transform', 'scale(' + (t.s * (1 - 0.45 * u)).toFixed(3) + ' ' + t.s.toFixed(3) + ')');
    t.fr.style.opacity = front.toFixed(2);
    // a lorry is about two people tall and five wide, so it is drawn larger than the front view suggests
    t.sd.setAttribute('transform', 'scale(' + (t.dir * t.side).toFixed(3) + ' ' + t.side.toFixed(3) + ')');
    t.sd.style.opacity = side.toFixed(2);
  }
  var blocked = function (t) { return clock < heldUntil || core.blockedBy(t.d.gauge); };
  var gateY = function () { return H * Y_GATE; };
  // is there room to pull out onto the road?
  function junctionClear(t) {
    return !veh.some(function (o) {
      if (o === t || o.leg < 2 || o.dir !== t.dir) return false;
      var dd = (GX() - o.x) * t.dir;
      return dd > -90 * k && dd < 300 * k;
    }) && !animalsOnRoad().some(function (a) { return Math.abs(a.x - GX()) < 80 * k; });
  }

  function stepTruck(t, dt) {
    if (t.leg < 2) {
      var v = 36 * t.s / k * t.speed;
      if (t.y >= gateY() - 2 && t.y <= gateY() + 3 && blocked(t)) { t.wait += dt; return; }
      var ahead = veh.some(function (o) { return o !== t && o.leg < 2 && o.y > t.y && o.y - t.y < 95 * t.s && o.wait > 0; });
      if (ahead) return;
      t.wait = 0;
      var ny = t.y + v * dt;
      if (t.y < gateY() && ny >= gateY() && blocked(t)) ny = gateY();
      if (ny >= H * Y_ROAD && !junctionClear(t)) ny = H * Y_ROAD - 0.5;
      t.y = Math.min(ny, H * Y_ROAD);
      var p = Math.max(0, Math.min(1, (t.y - H * Y0) / (gateY() - H * Y0)));
      t.x = GX() + t.d.off * k * (1 - p);
      t.s = persp(t.y);
      if (t.y >= H * Y_ROAD) { t.leg = 2; t.u = 0; t.p0 = [t.x, t.y]; }
      return;
    }
    if (t.leg === 2) {
      // the turn onto the road: a gentle curve while the lorry swings round to show its side
      t.u = Math.min(1, t.u + dt / 1.9);
      var u = t.u, a = t.p0, ly = laneY(t.dir), c = [GX(), ly], e = [GX() + t.dir * 160 * k, ly];
      t.x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * e[0];
      t.y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * e[1];
      t.s = k * (0.98 + 0.02 * u);
      if (t.u >= 1) { t.leg = 3; t.v = 30 * k; t.y = ly; reorder(); }
      return;
    }
    roadSpeed(t, dt);
    t.y = laneY(t.dir);
  }
  function frame(dt) {
    clock += dt;
    if (!$('traffic')) return;
    sortIn -= dt; if (sortIn <= 0) { sortIn = 0.2; reorder(); }
    var near = false;
    veh.slice().forEach(function (t) {
      var r = t.kind === 'car' ? (roadSpeed(t, dt), (t.x > 2 * W + 220 * k || t.x < -220 * k) ? 'done' : 0) : (stepTruck(t, dt), (t.leg >= 3 && (t.x > 2 * W + 220 * k || t.x < -220 * k)) ? 'done' : 0);
      if (r === 'done') { t.el.remove(); veh.splice(veh.indexOf(t), 1); return; }
      if (t.kind === 'car') drawVeh(t); else place(t);
      if (t.leg < 2 && Math.abs(t.y - gateY()) < 40 * t.s) near = true;
    });
    if (arm) arm.classList.toggle('lift', near && !veh.some(function (t) { return t.leg < 2 && t.wait > 0 && blocked(t); }));
    var held = veh.filter(function (t) { return t.leg < 2 && Math.abs(t.y - gateY()) < 4 && blocked(t); });
    if (held.length) { ensureVolunteers(); if (clock > nextWord) { nextWord = clock + 25; say(SAY.held); } }
    if (core.still()) return;
    // cars come and go along the road, in both lanes, all day
    [1, -1].forEach(function (dir, i) {
      carTimer[i] -= dt;
      if (carTimer[i] > 0) return;
      carTimer[i] = rand(5, 10);
      var cars = veh.filter(function (o) { return o.dir === dir && o.leg >= 3; });
      if (cars.length >= (core.lite() ? 2 : 4)) return;
      var entry = dir > 0 ? -150 * k : 2 * W + 150 * k;
      if (cars.some(function (o) { return Math.abs(o.x - entry) < 260 * k; })) return;
      spawnCar(dir);
    });
    nextTruck -= dt;
    if (nextTruck > 0 || veh.filter(function (t) { return t.kind !== 'car'; }).length >= 4) return;
    nextTruck = rand(11, 19);
    var opts = ['log', 'sand'].filter(function (kd) { var d = KIND[kd]; return !core.away(d.id) && !core.blockedBy(d.gauge) && clock >= heldUntil; });
    if (!opts.length) return;
    var kd = opts[Math.floor(Math.random() * opts.length)];
    if (veh.some(function (t) { return t.leg === 0 && t.y < H * (Y0 + 0.08); })) return;
    spawn(kd);
  }

  /* ---------- volunteers at the gate ---------- */
  function ensureVolunteers() {
    if (gateEls || core.still()) return;
    var cast = SIGNS.slice().sort(function () { return Math.random() - 0.5; });
    gateEls = core.add('march', '<g class="arrive">' + [-40, 40].map(function (dx, i) {
      return '<g class="held" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's">' + at(gx + dx * k, H * 0.8, k * 0.8, core.marcher(cast[i])) + '</g>';
    }).join('') + '</g>');
    var mine = gateEls;
    setTimeout(function () { mine.firstChild.setAttribute('class', 'leave'); setTimeout(function () { mine.remove(); if (gateEls === mine) gateEls = null; }, 1000); }, 62000);
  }
  function tap() {
    heldUntil = clock + 60;
    core.standGroup('land'); core.standGroup('water');
    ensureVolunteers();
    say(SAY.gate);
  }

  window.keRoad = { tap: tap, vehicles: function () { return veh.filter(function (v) { return v.leg >= 2; }).map(function (v) { return { x: v.x, dir: v.dir, len: v.len }; }); }, said: function () { return shelterSaid; } };
  core.on('built', draw);
  core.on('restart', function () { heldUntil = 0; clock = 0; nextTruck = 7; carTimer = [3, 6]; });
  core.on('frame', frame);
})();
