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
  var W = 800, H = 560, k = 1, gx = 512, clock = 0, nextTruck = 7, nextWord = 0, trucks = [], heldUntil = 0, gateEls = null, arm = null;
  var Y0 = 0.62, Y_GATE = 0.735, Y_ROAD = 0.935;   // far up the track, the gate, the end of the bridge (fractions of H)

  var SAY = {
    log: 'A loaded log truck rolls out through the forbidden gate, across the bridge and away.',
    sand: 'A sand truck leaves the river for the road. Sand is being carried off, load by load.',
    held: 'The trucks are held at the gate. Nothing leaves while the volunteers stand there.',
    gate: 'Volunteers are standing at the gate. The loaded trucks cannot get through.'
  };
  var say = function (t) { core.say(T(t)); };
  var KIND = {
    log: { id: 'truck', gauge: 'land', art: 'logTruck', off: -30, right: 0.65 },
    sand: { id: 'sandtruck', gauge: 'water', art: 'sandTruck', off: 36, right: 0.35 }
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
    trucks = []; gateEls = null;
    var tl = $('traffic'); if (tl) tl.innerHTML = '';
  }

  /* ---------- trucks ---------- */
  // things farther up the track are smaller, and grow as they come down towards the road
  var persp = function (y) { return k * (0.34 + (y - H * Y0) / (H * (Y_ROAD - Y0)) * 0.66); };
  function spawn(kind) {
    var d = KIND[kind], right = Math.random() < d.right ? 1 : -1;
    var t = { kind: kind, d: d, dir: right, y: H * Y0, x: gx + d.off * k, leg: 0, u: 0, wait: 0, lane: right > 0 ? H * 0.985 : H * 0.955, s: 0.34 * k, speed: kind === 'log' ? 1 : 0.9 };
    t.el = core.add('traffic', '<g class="fr"><rect x="-44" y="-110" width="88" height="116" fill="transparent"/>' + FRONT[kind] + '</g><g class="sd" style="opacity:0"><rect x="-80" y="-86" width="150" height="92" fill="transparent"/>' + window.keArt[d.art] + '<path class="beam" d="M52 -30 L150 -50 L150 -6Z" fill="#fff3b0"/></g>', 'truck');
    t.fr = t.el.querySelector('.fr'); t.sd = t.el.querySelector('.sd');
    trucks.push(t); place(t);
    say(kind === 'log' ? SAY.log : SAY.sand);
  }
  function place(t) {
    var u = t.u, front = t.leg < 2 ? 1 : Math.max(0, 1 - u * 1.5), side = t.leg < 2 ? 0 : Math.max(0, (u - 0.25) * 1.5);
    t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ')');
    t.fr.setAttribute('transform', 'scale(' + (t.s * (1 - 0.45 * u)).toFixed(3) + ' ' + t.s.toFixed(3) + ')');
    t.fr.style.opacity = front.toFixed(2);
    // a lorry is about two people tall and five wide; this is the long side, so it is drawn larger than the front
    t.sd.setAttribute('transform', 'scale(' + (t.dir * t.s * 1.2).toFixed(3) + ' ' + (t.s * 1.2).toFixed(3) + ')');
    t.sd.style.opacity = Math.min(1, side).toFixed(2);
  }
  var blocked = function (t) { return clock < heldUntil || core.blockedBy(t.d.gauge); };
  var gateY = function () { return H * Y_GATE; };

  function stepTruck(t, dt) {
    if (t.leg < 2) {
      var v = 36 * t.s / k * t.speed;
      // stop at the barrier while held, and keep a gap behind the truck in front
      if (t.y >= gateY() - 2 && t.y <= gateY() + 3 && blocked(t)) { t.wait += dt; return; }
      var ahead = trucks.some(function (o) { return o !== t && o.leg < 2 && o.y > t.y && o.y - t.y < 95 * t.s && o.wait > 0; });
      if (ahead) { t.wait += dt * 0.0; return; }
      t.wait = 0;
      var ny = t.y + v * dt;
      // do not slip through the barrier in a single step while it is held
      if (t.y < gateY() && ny >= gateY() && blocked(t)) ny = gateY();
      t.y = Math.min(ny, H * Y_ROAD);
      var p = Math.max(0, Math.min(1, (t.y - H * Y0) / (gateY() - H * Y0)));
      t.x = gx + t.d.off * k * (1 - p);
      t.s = persp(t.y);
      if (t.y >= H * Y_ROAD) { t.leg = 2; t.u = 0; t.p0 = [t.x, t.y]; }
      return;
    }
    if (t.leg === 2) {
      // the turn onto the road: a gentle curve while the lorry swings round to show its side
      t.u = Math.min(1, t.u + dt / 1.7);
      var u = t.u, a = t.p0, c = [gx, t.lane], e = [gx + t.dir * 150 * k, t.lane];
      t.x = (1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * e[0];
      t.y = (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * e[1];
      t.s = k * (0.98 + 0.02 * u);
      if (t.u >= 1) t.leg = 3;
      return;
    }
    t.x += t.dir * 66 * k * dt * t.speed;
    t.y = t.lane;
    if (t.x > W * 2 + 160 || t.x < -160) return 'done';
  }
  function frame(dt) {
    clock += dt;
    if (!$('traffic')) return;
    var near = false;
    trucks.slice().forEach(function (t) {
      if (stepTruck(t, dt) === 'done') { t.el.remove(); trucks.splice(trucks.indexOf(t), 1); return; }
      place(t);
      if (t.leg < 2 && Math.abs(t.y - gateY()) < 40 * t.s) near = true;
    });
    if (arm) arm.classList.toggle('lift', near && !trucks.some(function (t) { return t.wait > 0 && blocked(t); }));
    var held = trucks.filter(function (t) { return t.leg < 2 && Math.abs(t.y - gateY()) < 4 && blocked(t); });
    if (held.length) { ensureVolunteers(); if (clock > nextWord) { nextWord = clock + 25; say(SAY.held); } }
    if (core.still()) return;
    nextTruck -= dt;
    if (nextTruck > 0 || trucks.length >= 4) return;
    nextTruck = rand(11, 19);
    var opts = ['log', 'sand'].filter(function (kd) { var d = KIND[kd]; return !core.away(d.id) && !core.blockedBy(d.gauge) && clock >= heldUntil; });
    if (!opts.length) return;
    var kd = opts[Math.floor(Math.random() * opts.length)];
    if (trucks.some(function (t) { return t.leg === 0 && t.y < H * (Y0 + 0.08); })) return;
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

  window.keRoad = { tap: tap };
  core.on('built', draw);
  core.on('restart', function () { heldUntil = 0; clock = 0; nextTruck = 7; });
  core.on('frame', frame);
})();
