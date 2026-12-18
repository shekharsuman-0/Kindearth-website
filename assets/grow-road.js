/* Grow Mode: the bridge and the gate. Everything illegal happens on the far bank, behind a gate marked
   "Entry is prohibited". Loaded log and sand trucks leave through it, cross the bridge, and drive off along
   the road, out through the town. Volunteers (or the stop buttons) can hold them at the gate. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, ART = core.ART, rand = core.rand, at = core.at, T = core.T;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var W = 800, H = 560, k = 1, gx = 512, clock = 0, nextTruck = 7, nextWord = 0, trucks = [], heldUntil = 0, gateEls = null, arm = null;

  var SAY = {
    log: 'A loaded log truck rolls out through the forbidden gate, across the bridge and away.',
    sand: 'A sand truck leaves the river for the road. Sand is being carried off, load by load.',
    held: 'The trucks are held at the gate. Nothing leaves while the volunteers stand there.',
    gate: 'Volunteers are standing at the gate. The loaded trucks cannot get through.'
  };
  var say = function (t) { core.say(T(t)); };
  var KIND = {
    log: { id: 'truck', gauge: 'land', art: 'logTruck', from: 0.5, right: 0.65 },
    sand: { id: 'sandtruck', gauge: 'water', art: 'sandTruck', from: 0.12, right: 0.35 }
  };
  var SIGNS = [['NO ENTRY', 'FOR TRUCKS'], ['STOP ILLEGAL', 'FELLING'], ['STOP ILLEGAL', 'MINING'], ['SAVE OUR', 'RIVER AND FOREST']];

  function draw() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k; gx = W * 0.64;
    var road = $('road-f'), top = H * 0.735, bot = H * 0.93;
    if (!road) return;
    var deck = (gx - 20 * k) + ',' + top + ' ' + (gx + 20 * k) + ',' + top + ' ' + (gx + 40 * k) + ',' + bot + ' ' + (gx - 40 * k) + ',' + bot;
    road.insertAdjacentHTML('beforeend',
      '<g class="bridge"><polygon points="' + deck + '" fill="#8a7a66" stroke="#5b4a3a" stroke-width="2.5"/>' +
      '<path d="M' + gx + ' ' + (top + 4) + ' V' + bot + '" stroke="#d9d2c3" stroke-width="2.5" stroke-dasharray="10 8"/>' +
      '<path d="M' + (gx - 20 * k) + ' ' + top + ' L' + (gx - 40 * k) + ' ' + bot + ' M' + (gx + 20 * k) + ' ' + top + ' L' + (gx + 40 * k) + ' ' + bot + '" stroke="#4a3728" stroke-width="4"/>' +
      [0.2, 0.45, 0.7, 0.92].map(function (f) { var y = top + (bot - top) * f, hw = (20 + 20 * f) * k; return '<path d="M' + (gx - hw) + ' ' + y + ' v' + -9 * k + ' M' + (gx + hw) + ' ' + y + ' v' + -9 * k + '" stroke="#4a3728" stroke-width="3"/>'; }).join('') + '</g>' +
      // the gate on the far bank: a watchman's hut, a barrier arm and the sign
      '<g class="gate t-hit"><rect x="' + (gx - 90 * k) + '" y="' + (top - 80 * k) + '" width="' + 215 * k + '" height="' + 88 * k + '" fill="transparent"/>' +
      '<rect x="' + (gx - 68 * k) + '" y="' + (top - 34 * k) + '" width="' + 26 * k + '" height="' + 34 * k + '" fill="#a98f6a"/><path d="M' + (gx - 72 * k) + ' ' + (top - 34 * k) + ' h' + 34 * k + ' l' + -4 * k + ' ' + -9 * k + ' h' + -26 * k + 'Z" fill="#7a5c42"/><rect x="' + (gx - 62 * k) + '" y="' + (top - 26 * k) + '" width="' + 9 * k + '" height="' + 9 * k + '" fill="#ffe39a"/>' +
      '<rect x="' + (gx - 30 * k) + '" y="' + (top - 38 * k) + '" width="' + 6 * k + '" height="' + 38 * k + '" fill="#4a3728"/><rect x="' + (gx + 24 * k) + '" y="' + (top - 38 * k) + '" width="' + 6 * k + '" height="' + 38 * k + '" fill="#4a3728"/>' +
      '<g class="gate-arm"><rect x="' + (gx - 28 * k) + '" y="' + (top - 28 * k) + '" width="' + 54 * k + '" height="' + 5 * k + '" fill="#c9552b"/><path d="M' + (gx - 20 * k) + ' ' + (top - 25.5 * k) + ' H' + (gx + 24 * k) + '" stroke="#fff" stroke-width="' + 5 * k + '" stroke-dasharray="' + 8 * k + ' ' + 8 * k + '"/></g>' +
      '<path d="M' + (gx - 100 * k) + ' ' + (top - 14 * k) + ' H' + (gx - 70 * k) + ' M' + (gx + 34 * k) + ' ' + (top - 14 * k) + ' H' + (gx + 140 * k) + '" stroke="#6b4b30" stroke-width="3"/>' +
      '<rect x="' + (gx + 44 * k) + '" y="' + (top - 40 * k) + '" width="' + 4 * k + '" height="' + 40 * k + '" fill="#4a3728"/><rect x="' + (gx + 100 * k) + '" y="' + (top - 40 * k) + '" width="' + 4 * k + '" height="' + 40 * k + '" fill="#4a3728"/>' +
      '<rect x="' + (gx + 36 * k) + '" y="' + (top - 76 * k) + '" width="' + 76 * k + '" height="' + 40 * k + '" rx="3" fill="#fff" stroke="#c9552b" stroke-width="3"/><circle cx="' + (gx + 52 * k) + '" cy="' + (top - 56 * k) + '" r="' + 8 * k + '" fill="#c9552b"/><rect x="' + (gx + 47 * k) + '" y="' + (top - 58 * k) + '" width="' + 10 * k + '" height="' + 4 * k + '" fill="#fff"/>' +
      '<text x="' + (gx + 82 * k) + '" y="' + (top - 59 * k) + '" text-anchor="middle" font-size="' + 7.6 * k + '" font-weight="800" font-family="sans-serif" fill="#c9552b">ENTRY IS</text><text x="' + (gx + 82 * k) + '" y="' + (top - 48 * k) + '" text-anchor="middle" font-size="' + 7.6 * k + '" font-weight="800" font-family="sans-serif" fill="#c9552b">PROHIBITED</text></g>');
    arm = svg.querySelector('.gate-arm');
    trucks = []; gateEls = null;
    var tl = $('traffic'); if (tl) tl.innerHTML = '';
  }

  /* ---------- trucks ---------- */
  function spawn(kind) {
    var d = KIND[kind], right = Math.random() < d.right ? 1 : -1;
    var t = { kind: kind, d: d, x: W * d.from, y: H * 0.715, s: k * 0.55, face: gx > W * d.from ? 1 : -1, leg: 0, dir: right, wait: 0, fresh: true };
    t.el = core.add('traffic', '<rect x="-80" y="-84" width="150" height="92" fill="transparent"/>' + ART[d.art] + '<path class="beam" d="M52 -30 L150 -50 L150 -6Z" fill="#fff3b0"/>', 'truck');
    // the lane: trucks heading right keep to the near lane
    t.lane = right > 0 ? H * 0.99 : H * 0.955;
    trucks.push(t); place(t);
    say(kind === 'log' ? SAY.log : SAY.sand);
  }
  function place(t) { t.el.setAttribute('transform', 'translate(' + t.x.toFixed(1) + ' ' + t.y.toFixed(1) + ') scale(' + (t.face * t.s).toFixed(3) + ' ' + t.s.toFixed(3) + ')'); }
  var blocked = function (t) { return clock < heldUntil || core.blockedBy(t.d.gauge); };

  function stepTruck(t, dt) {
    var v = 46, tx, ty, ts;
    if (t.leg === 0) { tx = gx; ty = H * 0.727; ts = k * 0.58; t.face = tx > t.x ? 1 : -1; }
    else if (t.leg === 1) { tx = gx; ty = H * 0.935; ts = k * 0.95; t.face = t.dir; v = 36; }
    else { tx = t.dir > 0 ? W * 2 + 140 : -140; ty = t.lane; ts = k; t.face = t.dir; v = 62; }
    if (t.leg === 0 && Math.abs(t.x - gx) < 3 && blocked(t)) { t.wait += dt; return; }
    if (t.leg === 0 && t.x === gx && t.y !== ty) { /* arrived */ }
    var dx = tx - t.x, dy = ty - t.y, dist = Math.hypot(dx, dy), step = v * dt;
    if (dist <= step) { t.x = tx; t.y = ty; t.s = ts; if (t.leg === 2) return 'done'; t.leg++; return; }
    t.x += dx / dist * step; t.y += dy / dist * step;
    t.s += (ts - t.s) * Math.min(1, step / Math.max(1, dist));
  }
  function frame(dt) {
    clock += dt;
    if (!$('traffic')) return;
    var near = false;
    trucks.slice().forEach(function (t) {
      // keep a gap behind the truck in front
      var ahead = trucks.some(function (o) { return o !== t && o.leg === t.leg && o.leg < 2 && Math.abs(o.x - t.x) < 70 * k && ((o.x - t.x) * t.face > 0) && o.wait > 0; });
      if (!ahead) { if (stepTruck(t, dt) === 'done') { t.el.remove(); trucks.splice(trucks.indexOf(t), 1); return; } }
      place(t);
      if (Math.abs(t.x - gx) < 55 * k && t.leg < 2) near = true;
    });
    if (arm) arm.classList.toggle('lift', near && !trucks.some(function (t) { return t.wait > 0 && blocked(t); }));
    var held = trucks.filter(function (t) { return t.leg === 0 && Math.abs(t.x - gx) < 4 && blocked(t); });
    if (held.length) { ensureVolunteers(); if (clock > nextWord) { nextWord = clock + 25; say(SAY.held); } }
    $('traffic').classList.toggle('night', core.isNight());
    // more of them leave while there is more to take
    if (core.still()) return;
    nextTruck -= dt;
    if (nextTruck > 0 || trucks.length >= 4) return;
    nextTruck = rand(11, 19);
    var opts = ['log', 'sand'].filter(function (kd) { var d = KIND[kd]; return !core.away(d.id) && !core.blockedBy(d.gauge) && clock >= heldUntil; });
    if (!opts.length) return;
    // not two at the same spot at once
    var kd = opts[Math.floor(Math.random() * opts.length)];
    if (trucks.some(function (t) { return t.leg === 0 && Math.abs(t.x - W * KIND[kd].from) < 90 * k; })) return;
    spawn(kd);
  }

  /* ---------- volunteers at the gate ---------- */
  function ensureVolunteers() {
    if (gateEls || core.still()) return;
    var cast = SIGNS.slice().sort(function () { return Math.random() - 0.5; });
    gateEls = core.add('march', '<g class="arrive">' + [-26, 26].map(function (dx, i) {
      return '<g class="held" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's">' + at(gx + dx * k, H * 0.795, k * 0.8, core.marcher(cast[i])) + '</g>';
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
