/* Grow Mode: bring a damaged forest back to life, slowly.
   Planting grows grass, trees and homes for animals; cleaning clears the river and fills it with life;
   together they clear the air. It never "ends": there is always something more to grow.
   Nothing is saved or sent. */
(function () {
  var hero = document.querySelector('.hero');
  var box = document.querySelector('.grow-switch');
  var panel = document.querySelector('.grow-panel');
  var ART = window.keArt;
  if (!hero || !box || !panel || !ART) return;

  var svg = panel.querySelector('.game');
  var status = panel.querySelector('.grow-status');
  // forest news stays quiet while you are looking at the town; the town and the road speak through say()
  var speak = false, rawText = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
  var MSG_MS = 5000, shownAt = 0, shownText = '', pend = [], pendTimer = null;
  function showMsg(v) { rawText.set.call(status, v); shownAt = Date.now(); shownText = v; }
  function flushMsg() { pendTimer = null; if (!pend.length) return; showMsg(pend.shift()); if (pend.length) pendTimer = setTimeout(flushMsg, MSG_MS); }
  function putMsg(v) {
    if (v === '' || v == null) { pend = []; showMsg(''); return; }
    if (v === shownText || pend.indexOf(v) >= 0) return;
    var now = Date.now();
    if (!pend.length && !pendTimer && now - shownAt >= MSG_MS) { showMsg(v); return; }
    pend.push(v); if (pend.length > 2) pend.splice(0, pend.length - 2);
    if (!pendTimer) pendTimer = setTimeout(flushMsg, Math.max(300, MSG_MS - (now - shownAt)));
  }
  Object.defineProperty(status, 'textContent', { get: function () { return rawText.get.call(this); }, set: function (v) { if (speak || !(window.keTown && window.keTown.active())) putMsg(v); } });
  // whoever is doing something glows for a few seconds, then the glow fades
  function spot(el, ms, label) {
    if (!el || !el.classList) return;
    if (label) el.__act = label;
    ms = ms || 4500; el.classList.remove('spot-out'); el.classList.add('spot');
    clearTimeout(el.__spot); el.__spot = setTimeout(function () { el.classList.remove('spot'); el.classList.add('spot-out'); el.__spot = setTimeout(function () { el.classList.remove('spot-out'); }, 1000); }, ms);
  }
  var say = function (t) { speak = true; status.textContent = t; speak = false; };
  var enter = box.querySelector('.grow-enter');
  var scene = panel.querySelector('.stage-scene');
  var learn = panel.querySelector('.learn');
  var V = window.keVoice || { say: function () { return ''; } };
  document.body.appendChild(panel);
  var done = panel.querySelector('.grow-done');
  var meter = function (n) { return panel.querySelector('[data-meter="' + n + '"]'); };
  var meters = { forest: meter('forest'), river: meter('river'), air: meter('air') };

  // recovery is deliberately slow
  var FOREST_FULL = 200, RIVER_FULL = 120, LITTER = 24;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isNight = function () { return document.documentElement.getAttribute('data-theme') === 'night'; };
  var camX = 0, W, H, k, built = false, planted, cleaned, landH, waterH, litter, slots, arrived, actors, peaks;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (list) { return list[Math.floor(Math.random() * list.length)]; };

  function add(parent, markup, cls) {
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    if (cls) g.setAttribute('class', cls);
    g.innerHTML = markup;
    $(parent).appendChild(g);
    return g;
  }
  var at = function (x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>'; };
  // one world, front to back: river, then the bank and its pavement, the road, a pavement or the forest verge, then houses or forest
  var BAND = { bld: 0.6, padN: 0.622, tarTop: 0.652, laneFar: 0.672, laneNear: 0.694, tarBot: 0.707, padS: 0.707, edge: 0.77, bayN: 0.646, bayS: 0.742 };
  // perspective: the farther back something stands (the higher on the screen), the smaller it is drawn
  var depth = function (y) { return Math.max(0.2, Math.min(0.52, 0.22 + (y / H - 0.5))); };
  var atp = function (x, y, inner, mult) { return at(x, y, k * depth(y) * (mult || 1), inner); };
  var RDY = function () { return H * 0.075; };
  // temporary things remove themselves; lasting layers are trimmed so the page stays quick
  function flash(parent, markup, cls, ms) { var g = add(parent, markup, cls); setTimeout(function () { g.remove(); }, ms); return g; }
  function trim(id, max) { var n = $(id).childNodes; while (n.length > max) n[0].remove(); }

  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), out = 0;
    [16, 8, 0].forEach(function (s) { out |= Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s; });
    return '#' + (out + 0x1000000).toString(16).slice(1);
  }

  // volunteers come in all kinds of people; the crews that harm the place wear yellow hard hats and orange vests
  var SKIN = ['#c68a5e', '#8d5a3b', '#e8b998', '#a56b46', '#f1cfae', '#6f4a33'];
  var SHIRT = ['#26686C', '#B5623F', '#7E9266', '#6d5aa8', '#4f7fb0', '#c9728a'];
  var PANTS = ['#3d4a5c', '#5a4a3a', '#2f3f33', '#6b5b7b', '#4a5a6a'];
  var HAIR = ['#2b211b', '#4a3728', '#7a5230', '#b8b0a0', '#1f1a17'];
  function person(tool) {
    var kit = {
      spade: '<path d="M9 -30 L20 -6" stroke="#4A3728" stroke-width="2.8"/><path d="M16 -8 L27 -6 L22 4Z" fill="#6b6f73"/>',
      net: '<path d="M8 -28 L30 -6" stroke="#4A3728" stroke-width="2.6"/><ellipse cx="34" cy="-3" rx="10" ry="6" fill="none" stroke="#4A3728" stroke-width="2"/>',
      bucket: '<path d="M8 -28 L18 -14" stroke="#4A3728" stroke-width="2.6"/><path d="M13 -16 h15 l-2 13 h-11Z" fill="#4f7fb0" stroke="#33506f" stroke-width="1.2"/><path d="M30 -14 q6 2 4 8" stroke="#8fcbcd" stroke-width="2" fill="none"/>',
      bag: '<path d="M8 -28 L18 -12" stroke="#4A3728" stroke-width="2.6"/><path d="M14 -12 q8 -4 14 0 l-2 12 h-10Z" fill="#7E9266" stroke="#4A3728" stroke-width="1.2"/>',
      bowl: '<path d="M12 -20 h16 c0 6 -4 9 -8 9 s-8 -3 -8 -9Z" fill="#B5623F"/><ellipse cx="20" cy="-20" rx="8" ry="2" fill="#8fcbcd"/>'
    }[tool] || '';
    var skin = pick(SKIN), shirt = pick(SHIRT), pants = pick(PANTS), hair = pick(HAIR), size = rand(0.9, 1.08).toFixed(2);
    var style = pick(['cap', 'cap', 'sun', 'band', 'scarf', 'bun', 'curly', 'long', 'short', 'bald']);
    var behind = style === 'long' ? '<path d="M-9 -46 a9 9 0 0 1 18 0 v14 h-5 v-8 h-8 v8 h-5Z" fill="' + hair + '"/>' : '';
    var front = {
      cap: '<path d="M-9 -46 a9 8 0 0 1 18 0 h6 v2.5 h-24Z" fill="' + pick(['#5d7449', '#B5623F', '#26686C', '#6d5aa8']) + '"/>',
      sun: '<ellipse cy="-47" rx="15" ry="4" fill="#d9c39a"/><path d="M-8 -48 a8 7 0 0 1 16 0Z" fill="#d9c39a"/>',
      band: '<path d="M-8 -47 a8 7 0 0 1 16 0Z" fill="' + hair + '"/><path d="M-8.5 -47 h17" stroke="' + shirt + '" stroke-width="3"/>',
      scarf: '<path d="M-9 -44 a9 9 0 0 1 18 0 v6 q-9 4 -18 0Z" fill="' + shirt + '"/><circle cy="-43" r="6.2" fill="' + skin + '"/>',
      bun: '<path d="M-8 -46 a8 7 0 0 1 16 0Z" fill="' + hair + '"/><circle cy="-55" r="4" fill="' + hair + '"/>',
      curly: '<circle cx="-6" cy="-49" r="5" fill="' + hair + '"/><circle cx="0" cy="-52" r="5" fill="' + hair + '"/><circle cx="6" cy="-49" r="5" fill="' + hair + '"/>',
      long: '<path d="M-8 -47 a8 7 0 0 1 16 0Z" fill="' + hair + '"/>',
      short: '<path d="M-8 -46 a8 7 0 0 1 16 0Z" fill="' + hair + '"/>',
      bald: ''
    }[style];
    return '<g transform="scale(' + size + ')"><g class="work"><path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="' + pants + '" stroke-width="5" stroke-linecap="round"/>' + behind +
      '<rect x="-9" y="-36" width="18" height="22" rx="7" fill="' + shirt + '"/><path d="M-4 -29 q4 -6 8 0 q-4 6 -8 0Z" fill="#dcebc8"/>' +
      '<circle cy="-44" r="8" fill="' + skin + '"/>' + front + '<path d="M5 -30 L14 -22" stroke="' + skin + '" stroke-width="4" stroke-linecap="round"/>' + kit + '</g></g>';
  }
  // crew: hard hat, orange hi-vis, work boots
  function worker(tool) {
    var skin = pick(SKIN);
    var kit = {
      axe: '<path d="M8 -28 L26 -4" stroke="#4A3728" stroke-width="3"/><path d="M22 -10 L34 -14 L32 2Z" fill="#8a8078"/>',
      saw: '<rect x="8" y="-26" width="22" height="9" rx="2" fill="#c0572f"/><path d="M28 -22 H46" stroke="#8a8078" stroke-width="3"/>',
      shovel: '<path d="M9 -30 L20 -6" stroke="#4A3728" stroke-width="2.8"/><path d="M16 -8 L27 -6 L22 4Z" fill="#8a8078"/>',
      crate: '<rect x="8" y="-30" width="18" height="14" fill="#b08a5e" stroke="#7a5c42" stroke-width="1.5"/>'
    }[tool] || '';
    return '<g class="work"><path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="#2f2b26" stroke-width="5.5" stroke-linecap="round"/><rect x="-9" y="-36" width="18" height="22" rx="5" fill="#e8742a"/>' +
      '<path d="M-9 -30 H9 M-9 -23 H9" stroke="#e9e5d2" stroke-width="2.4"/><circle cy="-44" r="8" fill="' + skin + '"/>' +
      '<path d="M-10 -46 a10 9 0 0 1 20 0 h5 v3 h-30 v-3Z" fill="#F2C14E"/><path d="M5 -30 L14 -22" stroke="' + skin + '" stroke-width="4" stroke-linecap="round"/>' + kit + '</g>';
  }

  // volunteers standing up for nature: a peaceful march with signs
  var SIGNS = {
    land: [['SAVE OUR', 'FOREST'], ['PLANT', 'MORE'], ['TREES', 'NOT TRASH'], ['PROTECT', 'NATURE'], ['NATURE', 'NEEDS US'], ['STOP', 'FELLING']],
    water: [['SAVE OUR', 'RIVER'], ['CLEAN', 'RIVERS'], ['STOP ILLEGAL', 'MINING'], ['RIVERS ARE', 'ALIVE'], ['NO MORE', 'LITTER'], ['LET IT', 'FLOW']],
    wild: [['NO', 'POACHING'], ['WILD AND', 'FREE'], ['PROTECT', 'WILDLIFE'], ['LET THEM', 'LIVE'], ['NATURE', 'NEEDS US'], ['HANDS OFF', 'WILDLIFE']]
  };
  function marcher(sign) {
    var board = '<path d="M12 -26 V-56" stroke="#4A3728" stroke-width="2.6"/><rect x="-20" y="-86" width="64" height="31" rx="3" fill="#F5EFE6" stroke="#4A3728" stroke-width="2"/>' +
      '<text x="12" y="-72" text-anchor="middle" font-size="8.5" font-weight="700" font-family="sans-serif" fill="#26686C">' + sign[0] + '</text>' +
      '<text x="12" y="-60" text-anchor="middle" font-size="8.5" font-weight="700" font-family="sans-serif" fill="#B5623F">' + sign[1] + '</text>';
    return person('sign').replace('M5 -30 L14 -22', 'M5 -30 L12 -34') + '<g class="held">' + board + '</g>';
  }
  // what harms the land and the river; volunteers can stand in the way, and when the place has recovered, it leaves
  var THREATS = {
    dozer:     { at: [0.76, 0.6],   gauge: 'land',  leave: 45,  exit: -620, art: 'dozer', crew: [[-92, 'axe'], [-122, 'saw']] },
    truck:     { at: [0.56, 0.646], standY: 0.646, gauge: 'land',  leave: 70,  exit: 760,  art: 'none', crew: [] },
    digger:    { at: [0.9, 0.585],  gauge: 'land',  leave: 100, exit: 620,  art: 'digger', crew: [[-128, 'shovel'], [64, 'axe']] },
    dredger:   { at: [0.4, 0.887],  standY: 0.755, gauge: 'water', leave: 40,  exit: -760, art: 'dredger', crew: [[-70, 'shovel'], [80, 'crate']], crewY: 0.76 },
    sandtruck: { at: [0.18, 0.755], standY: 0.755, gauge: 'water', leave: 70,  exit: -620, art: 'none', crew: [] }
  };
  var block = {};
  var health = function (gauge) { return gauge === 'land' ? landH : waterH; };
  var idsOf = function (gauge) { return Object.keys(THREATS).filter(function (id) { return THREATS[id].gauge === gauge; }); };
  var blockedBy = function (gauge) { return idsOf(gauge).some(function (id) { return block[id] && !block[id].done; }); };
  var active = function (id) { return !!(block[id] && !block[id].done); };
  // gone for good when the place has recovered, or away for as long as the protest keeps them out
  var away = function (id) { return health(THREATS[id].gauge) >= THREATS[id].leave || !!(block[id] && !block[id].done && block[id].sent); };
  var recovered = function (id) { return health(THREATS[id].gauge) >= THREATS[id].leave; };
  var walked = function (id) { return !!(block[id] && !block[id].done && block[id].sent); };
  var vigilAt = { land: 0, water: 0 };
  var pressure = function (gauge) { return idsOf(gauge).some(function (id) { return health(gauge) < THREATS[id].leave && !active(id); }); };
  var halt = function (id, on) { [$(id), $('crew-' + id)].forEach(function (n) { if (n) n.classList.toggle('halted', on); }); };
  var PROTEST = 1e9, autoStood = { land: false, water: false, guide: false }, lastWalk = 0;
  var KIND = { land: 'land', water: 'water' };

  function stand(id) {
    var t = THREATS[id];
    if (block[id] || !built || health(t.gauge) >= t.leave) return false;
    var n = 2, gap = 84 * k, row = '';
    var cast = SIGNS[KIND[t.gauge]].slice().sort(function () { return Math.random() - 0.5; });
    var yardId = id === 'truck' || id === 'sandtruck';
    var y = t.standY ? H * t.standY : H * t.at[1] + 14 * k, ox = yardId ? W : 0, gm = gap * depth(y);
    for (var i = 0; i < n; i++) row += '<g class="held" style="animation-delay:-' + (i * 0.3).toFixed(2) + 's">' + atp(ox + W * t.at[0] + (i - (n - 1) / 2) * gm, y, marcher(cast[i])) + '</g>';
    var b = block[id] = { g: add(yardId ? 'traffic' : 'march', '<g class="arrive">' + row + '</g>'), done: false, sent: false, until: clock + PROTEST };
    if (yardId) b.g.__y = y;
    halt(id, true);
    // the workers stop, put their tools down, and after a moment pack up and leave
    setTimeout(function () {
      if (block[id] !== b || b.done) return;
      b.sent = true; paint();
      if (Date.now() - lastWalk > 3000) { lastWalk = Date.now(); status.textContent = V.say('walkoff', state()); }
    }, 3500);
    return true;
  }
  // gauge is 'land' or 'water'; returns true when someone new took a stand
  function standGroup(gauge) {
    var made = idsOf(gauge).map(stand).some(Boolean);
    if (made) status.textContent = V.say(gauge === 'land' ? 'stopLand' : 'stopSand', state());
    return made;
  }
  function blockades() {
    Object.keys(block).forEach(function (id) {
      var b = block[id], t = THREATS[id];
      if (!b || b.done || health(t.gauge) < t.leave) return;
      b.done = true;
      b.g.firstChild.classList.add('cheer');
      halt(id, false);
      status.textContent = V.say(t.gauge === 'land' ? 'cheer' : 'cheerSand', state());
      // the volunteers stay and celebrate for a good while after the machines have gone
      setTimeout(function () {
        if (block[id] !== b) return;
        b.g.firstChild.setAttribute('class', 'leave');
        setTimeout(function () { b.g.remove(); if (block[id] === b) block[id] = null; }, 2700);
      }, 12000);
    });
  }
  // when the protest ends, the crews come back to anywhere that is still not healthy
  function endProtest(id) {
    var b = block[id];
    vigilAt[THREATS[id].gauge] = clock;
    block[id] = null;
    halt(id, false);
    b.g.firstChild.setAttribute('class', 'leave');
    setTimeout(function () { b.g.remove(); }, 2700);
    paint();
    if (health(THREATS[id].gauge) < THREATS[id].leave && Date.now() - lastWalk > 3000) { lastWalk = Date.now(); status.textContent = V.say('return', state()); }
  }
  function state() { return { land: Math.min(1, landH / FOREST_FULL), water: Math.min(1, waterH / RIVER_FULL), night: isNight() }; }

  // poachers sneak in to take an animal unless the forest is being watched
  var poachers = [], patrolUntil = 0, clock = 0, sincePoach = 0, nextPoach = 30, patrolEls = [], patrolShown = 0;
  var poachBtn = panel.querySelector('[data-grow="poach"]');
  var landBtn = panel.querySelector('[data-grow="land"]'), sandBtn = panel.querySelector('[data-grow="water"]') || panel.querySelector('[data-grow="sand"]');
  function spawnPoacher() {
    var prey = actors.filter(function (a) { return a.kind === 'walk' && a.state !== 'gone'; });
    if (!prey.length) return;
    var target = pick(prey), fromRight = target.x < W / 2;
    var p = { x: fromRight ? W + 50 : -50, y: Math.min(H * 0.765, target.y + 8), dir: fromRight ? -1 : 1, stage: 'sneak', t: 0, target: target };
    p.el = add('march', '<rect x="-26" y="-62" width="70" height="66" fill="transparent"/>' + ART.poacher, 'poacher');
    poachers.push(p);
    placePoacher(p);
  }
  function placePoacher(p) { p.el.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ') scale(' + (p.dir * k * depth(p.y)).toFixed(3) + ' ' + (k * depth(p.y)).toFixed(3) + ')'); }
  function dropPoacher(p) { p.el.remove(); poachers.splice(poachers.indexOf(p), 1); }
  function flee(p) { if (p.stage === 'flee') return; p.stage = 'flee'; p.dir = p.x < W / 2 ? -1 : 1; }
  function scare(p) {
    if (!p || p.stage === 'flee') return;
    emit('poacher:scared');
    flee(p);
    volunteer(Math.max(20, p.x - 60 * p.dir), p.y, 'net');
    status.textContent = V.say('scare', state());
  }
  function stepPoachers(dt) {
    poachers.slice().forEach(function (p) {
      if (p.stage === 'sneak') {
        if (actors.indexOf(p.target) < 0) { flee(p); }
        else {
          p.x += p.dir * 24 * dt;
          if ((p.target.x - p.x) * p.dir < 40 * k) { p.stage = 'hunt'; p.t = 5; spot(p.el, 5500, 'A poacher is hunting a wild animal'); spot(p.target.el, 5500, 'A wild animal is being hunted'); }
        }
      } else if (p.stage === 'hunt') {
        p.t -= dt;
        if (p.t <= 0) {
          if (actors.indexOf(p.target) >= 0) {
            flash('fx', at(p.target.x, p.target.y - 20, k, '<g class="rise-heart"><circle r="14" fill="#cfc6b8" opacity=".8"/></g>'), '', 1500);
            leave(p.target);
            landH = Math.max(0, landH - 2);
            status.textContent = V.say('poached', state());
            paint();
          }
          flee(p);
        }
      } else {
        p.x += p.dir * 70 * dt;
        if (p.x < -90 || p.x > W + 90) { dropPoacher(p); return; }
      }
      placePoacher(p);
    });
  }
  function startPatrol() {
    if (!built) return;
    patrolUntil = clock + 1e9;
    poachers.slice().forEach(flee);
    if (!patrolEls.length) {
      var cast = SIGNS.wild.slice().sort(function () { return Math.random() - 0.5; });
      [0.05, 0.95].forEach(function (fx, j) {
        patrolEls.push(add('march', '<g class="arrive"><g class="held">' + atp(W * fx + (j ? -20 : 20) * k, H * 0.73, marcher(cast[j])) + '</g><g class="held" style="animation-delay:-.5s">' + atp(W * fx, H * 0.75, marcher(cast[j + 2])) + '</g></g>'));
      });
    }
    status.textContent = V.say('patrol', state());
  }
  var shown = { land: -1, water: -1 };
  function stepProtests() {
    Object.keys(block).forEach(function (id) { var b = block[id]; if (b && !b.done && clock > b.until) endProtest(id); });
    // the volunteers keep watch: when the workers come back and the place is still harmed, they stand at the gate again
    ['land', 'water'].forEach(function (g) {
      if (autoStood[g] && vigilAt[g] && !blockedBy(g) && pressure(g) && clock - vigilAt[g] > 14) { vigilAt[g] = 0; if (standGroup(g)) status.textContent = T(V.say('vigil', state())); }
    });
    [['land', 'Stop the bulldozers'], ['water', 'Stop sand mining']].forEach(function (g) {
      var left = 0;
      idsOf(g[0]).forEach(function (id) { if (active(id)) left = Math.max(left, Math.ceil(block[id].until - clock)); });
      if (left === shown[g[0]]) return;
      shown[g[0]] = left;
      var btn = g[0] === 'land' ? landBtn : sandBtn;
      btn.setAttribute('aria-pressed', String(left > 0));
      btn.textContent = left > 0 ? T('Protest on') + (left > 1e6 ? '' : ' · ' + left + 's') : T(g[1]);
    });
  }
  function stepPatrol() {
    var left = Math.max(0, Math.ceil(patrolUntil - clock));
    if (left === patrolShown) return;
    patrolShown = left;
    poachBtn.setAttribute('aria-pressed', String(left > 0));
    poachBtn.textContent = left > 0 ? T('Patrol on') + (left > 1e6 ? '' : ' · ' + left + 's') : T('Stop the poachers');
    if (!left) { patrolEls.forEach(function (g) { g.firstChild.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }); patrolEls = []; }
  }

  /* ---------- litter on the land, the clean-up boat, and visitors ---------- */
  var LANDLITTER = 16, ground = [], boat = null, tidied = 0;
  var groundSpot = function () { return Math.random() < 0.6 ? [rand(24, W - 24), H * rand(0.715, 0.765)] : [rand(24, W - 24), H * rand(0.56, 0.63)]; };
  function addGround(x, y, extra) {
    var kind = pick(['bottle', 'bag', 'can', 'bottle', 'bag']);
    var g = add('ground', at(x, y, k * depth(y) * 0.75, '<g class="sprout"><circle r="34" cy="-8" fill="transparent"/><g transform="rotate(' + Math.round(rand(-40, 40)) + ')">' + ART[kind] + '</g></g>'), 'trash');
    var item = { el: g, x: x, y: y, extra: !!extra };
    ground.push(item);
    return item;
  }
  function take(item) {
    var i = ground.indexOf(item);
    if (i < 0) return false;
    ground.splice(i, 1);
    item.el.classList.add('lifted-fade');
    setTimeout(function () { item.el.remove(); }, 700);
    return true;
  }
  function refillGround() {
    var due = Math.ceil(LANDLITTER * (1 - Math.min(1, (landH + tidied * 2) / 100)));
    while (ground.filter(function (g) { return !g.extra; }).length < due) { var p = groundSpot(); addGround(p[0], p[1], false); }
  }
  function tidy(item) {
    if (!built) return;
    var seen = ground.filter(function (g) { return g.x > 0 && g.x < W; });
    var extras = seen.filter(function (g) { return g.extra; });
    item = item || (extras.length ? pick(extras) : seen.length ? pick(seen) : null);
    if (!item || !take(item)) { status.textContent = 'The land is clear of litter right now. Keep it that way.'; return; }
    tidied++;
    landH = Math.min(FOREST_FULL, landH + 0.6);
    volunteer(Math.max(20, item.x - 14), Math.min(H * 0.765, item.y + 3), 'bag');
    refillGround();
    var news = arrivals(LAND, landH);
    status.textContent = news || V.say('tidy', state());
    paint();
  }

  // a boat full of volunteers that rows out to pick litter from the river
  function summonBoat() {
    if (boat || !built) return false;
    var fromLeft = Math.random() < 0.5;
    var el = add('river-boat', '<g class="bob">' + ART.boat + at(-24, -8, 0.8, person('net')) + at(20, -8, 0.8, person('bag')) + '<g class="pile"></g></g>', 'boat');
    boat = { el: el, x: fromLeft ? -90 : W + 90, y: H * 0.808, dir: fromLeft ? 1 : -1, state: 'sail', t: 0, life: 55, item: null, pile: el.querySelector('.pile') };
    placeBoat();
    return true;
  }
  function placeBoat() { boat.el.setAttribute('transform', 'translate(' + boat.x.toFixed(1) + ' ' + boat.y.toFixed(1) + ') scale(' + (boat.dir * k * 0.5).toFixed(2) + ' ' + (k * 0.5).toFixed(2) + ')'); }
  function stepBoat(dt) {
    if (!boat) return;
    boat.life -= dt;
    var pb = window.keTown && window.keTown.active() && window.keTown.plantBox ? window.keTown.plantBox() : null;
    var seen = litter.filter(function (l) { var x = l.x - camX; return x > 10 && x < W - 10 && !(pb && x > pb.x0 && x < pb.x1); });
    var target = seen.length ? seen.reduce(function (a, b) { return Math.abs(a.x - camX - boat.x) < Math.abs(b.x - camX - boat.x) ? a : b; }) : null;
    if (boat.state === 'scoop') {
      boat.t -= dt;
      if (boat.t <= 0) {
        if (boat.item && litter.indexOf(boat.item) >= 0) {
          boat.pile.insertAdjacentHTML('beforeend', '<circle cx="' + rand(-22, 14).toFixed(0) + '" cy="' + rand(-16, -10).toFixed(0) + '" r="' + rand(4, 6.5).toFixed(1) + '" fill="' + pick(['#c9d6e8', '#e9e5d2', '#a9c27d', '#cf9a63']) + '"/>');
          if (boat.pile.childNodes.length > 9) boat.pile.removeChild(boat.pile.firstChild);
          clean(boat.item, true);
        }
        boat.state = 'sail'; boat.item = null;
      }
    } else if (boat.life <= 0 || !target) {
      boat.dir = boat.x < W / 2 ? -1 : 1;
      if (!still) boat.x += boat.dir * 42 * dt;
      if (boat.life <= 0 && (boat.x < -110 || boat.x > W + 110 || still)) { boat.el.remove(); boat = null; return; }
    } else {
      boat.dir = target.x - camX > boat.x ? 1 : -1;
      if (!still) boat.x += boat.dir * 38 * dt; else boat.x = target.x - camX;
      if (Math.abs(target.x - camX - boat.x) < 26) { boat.state = 'scoop'; boat.t = 1.2; boat.item = target; }
    }
    var goalY = H * 0.808;
    if (pb) {
      var m = 90 * k, dx = Math.max(pb.x0 - boat.x, boat.x - pb.x1, 0), f = Math.max(0, 1 - dx / m);
      goalY += f * f * (3 - 2 * f) * (H * 0.955 - RDY() - H * 0.808);
    }
    boat.y += (goalY - boat.y) * Math.min(1, dt * 2.5);
    placeBoat();
  }

  // visitors: when a place is healthy, people come to see it, and some of them leave litter
  var TOURSIGNS = [['TAKE YOUR', 'TRASH HOME'], ['DON\'T FEED', 'WILDLIFE'], ['STAY ON', 'THE TRAIL'], ['KEEP IT', 'QUIET'], ['TAKE ONLY', 'PHOTOS'], ['LEAVE ONLY', 'FOOTPRINTS'], ['PLEASE', 'BIN IT'], ['NO DRONES', 'NEAR NESTS']];
  var tourists = [], sinceTour = 0, nextTour = 25, guideUntil = 0, guideEls = [], guideShown = -1;
  var guideBtn = panel.querySelector('[data-grow="guide"]');
  function tourist(kind) {
    var skin = pick(SKIN), top = pick(['#e0457b', '#2fb5d6', '#7a5af0', '#ff6f91']), pants = pick(['#e9e5d2', '#3d4a5c', '#c9d6e8']);
    var hat = { influencer: '<path d="M-10 -46 a10 9 0 0 1 20 0 h8 v2.5 h-28Z" fill="#ff6f91"/>', vlogger: '<path d="M-9 -46 a9 9 0 0 1 18 0Z" fill="#2fb5d6"/>', traveller: '<ellipse cy="-47" rx="15" ry="4" fill="#e8d3a0"/><path d="M-8 -48 a8 7 0 0 1 16 0Z" fill="#e8d3a0"/>' }[kind];
    var prop = {
      influencer: '<path d="M6 -30 L20 -46" stroke="' + skin + '" stroke-width="4" stroke-linecap="round"/><path d="M20 -46 L30 -76" stroke="#333" stroke-width="2"/><rect x="25" y="-91" width="11" height="17" rx="2" fill="#222"/><rect x="27" y="-89" width="7" height="12" fill="#8fd3ee"/>',
      vlogger: '<path d="M5 -30 L14 -24" stroke="' + skin + '" stroke-width="4" stroke-linecap="round"/><rect x="8" y="-42" width="20" height="13" rx="2" fill="#222"/><circle cx="26" cy="-35" r="4.5" fill="#5b6b7c"/><circle cx="12" cy="-45" r="2" fill="#e23"/>',
      traveller: '<rect x="-18" y="-40" width="11" height="24" rx="4" fill="#3f7ea6"/><path d="M5 -30 L14 -22" stroke="' + skin + '" stroke-width="4" stroke-linecap="round"/><rect x="14" y="-30" width="6" height="12" rx="2" fill="#9fd3e6"/>'
    }[kind];
    return '<rect x="-24" y="-96" width="70" height="100" fill="transparent"/><g class="work"><path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="' + pants + '" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="-9" y="-36" width="18" height="22" rx="7" fill="' + top + '"/><circle cy="-44" r="8" fill="' + skin + '"/><rect x="-6.5" y="-46.5" width="13" height="3.6" rx="1.7" fill="#1b1b1b"/>' + hat + prop + '</g>';
  }
  function spawnTourists() {
    var kinds = ['influencer', 'vlogger', 'traveller'].sort(function () { return Math.random() - 0.5; }).slice(0, Math.random() < 0.5 ? 2 : 3);
    var fromLeft = Math.random() < 0.5;
    kinds.forEach(function (kind, i) {
      var m = { kind: kind, dir: fromLeft ? 1 : -1, x: fromLeft ? -50 - i * 46 : W + 50 + i * 46, y: H * rand(0.72, 0.76), stopX: W * (fromLeft ? 0.22 + 0.17 * i : 0.78 - 0.17 * i) + rand(-14, 14), stage: 'walk', t: 0, item: null };
      m.el = add('march', tourist(kind), 'tourist');
      tourists.push(m);
      placeTourist(m);
    });
    status.textContent = V.say('tourist', state());
    if (!autoStood.guide) { autoStood.guide = true; setTimeout(startGuide, 3000); }
  }
  function placeTourist(m) { m.el.setAttribute('transform', 'translate(' + m.x.toFixed(1) + ' ' + m.y.toFixed(1) + ') scale(' + (m.dir * k * depth(m.y)).toFixed(3) + ' ' + (k * depth(m.y)).toFixed(3) + ')'); }
  function guideAt(x, y) {
    var cast = TOURSIGNS.slice().sort(function () { return Math.random() - 0.5; });
    var g = add('march', '<g class="arrive"><g class="held">' + atp(Math.max(24, x - 36 * k), y + 3 * k, marcher(cast[0])) + '</g><g class="held" style="animation-delay:-.4s">' + at(Math.min(W - 24, x + 70 * k), y + 4 * k, k, marcher(cast[1])) + '</g></g>');
    setTimeout(function () { g.firstChild.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }, 8000);
  }
  // volunteers step up with placards; the visitor says sorry, picks up and learns
  function respect(m) {
    if (m.stage === 'sorry' || m.stage === 'leave') return;
    emit('tourist:guided');
    m.stage = 'sorry'; m.t = 3.2;
    guideAt(m.x, m.y);
    if (m.item && take(m.item)) landH = Math.min(FOREST_FULL, landH + 0.6);
    m.item = null;
    hearts(m.x, m.y - 50);
    status.textContent = V.say('tourSorry', state());
    paint();
  }
  function litterNow(m) {
    spot(m.el, 5000, 'A visitor is littering in the forest');
    m.item = addGround(Math.max(20, Math.min(W - 20, m.x + m.dir * 22 * k)), Math.min(H * 0.765, m.y + 3), true);
    landH = Math.max(0, landH - 1.2);
    status.textContent = V.say('tourLitter', state());
    m.stage = 'wait'; m.t = 7;
    paint();
  }
  function stepTourists(dt) {
    tourists.slice().forEach(function (m) {
      if (m.stage === 'walk') {
        m.x += m.dir * 22 * dt;
        if ((m.stopX - m.x) * m.dir <= 0) { m.stage = 'pose'; m.t = 4; m.flashed = false; }
      } else if (m.stage === 'pose') {
        m.t -= dt;
        if (!m.flashed && m.t < 3) { m.flashed = true; flash('fx', at(m.x + m.dir * 30 * k, m.y - 82 * k, k, '<g class="rise-heart"><circle r="11" fill="#fff" opacity=".9"/></g>'), '', 900); }
        if (m.t <= 0) { if (clock < guideUntil) respect(m); else litterNow(m); }
      } else if (m.stage === 'wait') {
        m.t -= dt;
        if (m.t <= 0) { m.stage = 'leave'; if (m.item) status.textContent = V.say('tourLeft', state()); }
      } else if (m.stage === 'sorry') {
        m.t -= dt;
        if (m.t <= 0) m.stage = 'leave';
      } else {
        m.x += m.dir * 26 * dt;
        if (m.x < -110 || m.x > W + 110) { m.el.remove(); tourists.splice(tourists.indexOf(m), 1); return; }
      }
      placeTourist(m);
    });
    sinceTour += dt;
    if (!still && !isNight() && !tourists.length && sinceTour > nextTour && (landH / FOREST_FULL >= 0.8 || waterH / RIVER_FULL >= 0.8)) {
      sinceTour = 0; nextTour = rand(35, 60); spawnTourists();
    }
  }
  function startGuide() {
    if (!built) return;
    guideUntil = clock + 1e9;
    tourists.forEach(function (m) { if (m.stage === 'pose' || m.stage === 'wait') respect(m); });
    if (!guideEls.length) {
      var cast = TOURSIGNS.slice().sort(function () { return Math.random() - 0.5; });
      [0.07, 0.93].forEach(function (fx, j) {
        guideEls.push(add('march', '<g class="arrive"><g class="held">' + atp(W * fx + (j ? -20 : 20) * k, H * 0.73, marcher(cast[j])) + '</g><g class="held" style="animation-delay:-.5s">' + atp(W * fx, H * 0.745, marcher(cast[j + 2])) + '</g></g>'));
      });
    }
    status.textContent = V.say('guide', state());
  }
  function stepGuide() {
    var left = Math.max(0, Math.ceil(guideUntil - clock));
    if (left === guideShown) return;
    guideShown = left;
    guideBtn.setAttribute('aria-pressed', String(left > 0));
    guideBtn.textContent = left > 0 ? T('Guides on') + (left > 1e6 ? '' : ' · ' + left + 's') : T('Stop littering');
    if (!left) { guideEls.forEach(function (g) { g.firstChild.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }); guideEls = []; }
  }

  function volunteer(x, y, tool) {
    var g = add('people', '<g class="arrive">' + atp(x, y, person(tool)) + '</g>');
    spot(g, 3800);
    // a volunteer who has come to help stays for a whole minute, then fades quietly where they stand
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }, 60000);
    trim('people', 40);
  }
  function hearts(x, y) {
    for (var i = 0; i < 3; i++) flash('fx', at(x + (i - 1) * 14, y - i * 6, k, '<g class="rise-heart" style="animation-delay:' + i * 0.18 + 's">' + ART.heart + '</g>'), '', 2200);
  }

  /* ---------- the scene ---------- */
  function hill(y, a, b, c) {
    return 'M0 ' + (y + a) + ' C' + W * 0.2 + ' ' + (y + b) + ' ' + W * 0.34 + ' ' + (y - b) + ' ' + W * 0.52 + ' ' + (y + c) +
      ' S' + W * 0.82 + ' ' + (y - a) + ' ' + W + ' ' + (y + b) + ' V' + H + ' H0Z';
  }

  // every tree gets its own place, in staggered rows, so they never pile up
  function makeSlots(gap) {
    var list = [];
    // the forest sits above the far-bank road; the two yards (timber and sand) are cleared ground
    [0.5, 0.526, 0.552, 0.578, 0.604, 0.63].forEach(function (row, r) {
      for (var x = 22 + (r % 2) * gap / 2; x < W - 18; x += gap) {
        if (row >= 0.552 && ((x > W * 0.42 && x < W * 0.7) || (x > W * 0.07 && x < W * 0.3))) continue;
        list.push({ x: x + rand(-gap * 0.13, gap * 0.13), y: H * (row + rand(-0.006, 0.006)), tree: null });
      }
    });
    return list;
  }

  // skylines as [x, y] fractions of the scene: uneven, rounded summits, no two alike
  var RANGES = {
    far2: [[0, .23], [.09, .17], [.15, .19], [.22, .25], [.31, .15], [.36, .17], [.41, .21], [.51, .16], [.56, .18], [.63, .25], [.72, .13], [.77, .16], [.83, .2], [.91, .12], [1, .17]],
    far1: [[0, .34], [.07, .28], [.12, .29], [.18, .33], [.26, .25], [.3, .28], [.35, .3], [.42, .21], [.48, .225], [.54, .31], [.64, .33], [.73, .23], [.79, .205], [.84, .25], [.89, .265], [.95, .2], [1, .23]],
    peak2: [[.38, .6], [.46, .45], [.51, .37], [.55, .355], [.6, .275], [.645, .24], [.69, .245], [.73, .295], [.775, .31], [.825, .27], [.87, .3], [.93, .4], [1.03, .47]],
    peak1: [[-.03, .41], [.04, .34], [.095, .275], [.14, .265], [.19, .19], [.23, .175], [.27, .215], [.31, .24], [.355, .215], [.4, .27], [.445, .37], [.5, .43], [.57, .53], [.62, .6]]
  };

  // a smooth line through the knots, roughened a little like real rock
  function skyline(knots) {
    var pts = [], at = function (i) { return knots[Math.max(0, Math.min(knots.length - 1, i))]; };
    for (var i = 0; i < knots.length - 1; i++) {
      for (var j = 0; j < 8; j++) {
        var t = j / 8, p = [0, 1].map(function (d) {
          var a = at(i - 1)[d], b = at(i)[d], c = at(i + 1)[d], e = at(i + 2)[d];
          return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t * t * t);
        });
        var rough = Math.sin((i * 8 + j) * 2.3) * 0.0032 + Math.sin((i * 8 + j) * 0.9) * 0.0022;
        pts.push([p[0] * W, (p[1] + rough) * H]);
      }
    }
    pts.push([at(knots.length - 1)[0] * W, at(knots.length - 1)[1] * H]);
    return pts;
  }
  var line = function (pts) { return pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' L'); };
  var massif = function (pts) { return 'M' + line(pts) + ' L' + pts[pts.length - 1][0] + ' ' + H * 0.62 + ' L' + pts[0][0] + ' ' + H * 0.62 + 'Z'; };

  // the shaded side of a mountain, falling away from its highest point
  function shade(pts) {
    var top = pts.reduce(function (best, p, i) { return p[1] < pts[best][1] ? i : best; }, 0);
    var s = pts[top], side = pts.slice(top), end = side[side.length - 1];
    return 'M' + line(side) + ' L' + (end[0] - W * 0.09) + ' ' + H * 0.62 + ' L' + (s[0] + W * 0.06) + ' ' + (s[1] + H * 0.2) +
      ' L' + (s[0] + W * 0.015) + ' ' + (s[1] + H * 0.11) + ' L' + (s[0] + W * 0.035) + ' ' + (s[1] + H * 0.075) + 'Z';
  }

  function heightAt(pts, x) {
    for (var i = 1; i < pts.length; i++) if (pts[i][0] >= x) return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * ((x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0] || 1));
    return H;
  }
  function peakTrees(pts) {
    var list = [];
    for (var x = 8; x < W - 6; x += 17) {
      // bare rock near the summits, with a ragged tree line
      for (var y = heightAt(pts, x) + H * rand(0.04, 0.085); y < H * 0.545; y += H * 0.021) {
        list.push({ x: x + rand(-5, 5), y: y + rand(-3, 3), order: rand(0, 0.09) - y / H });
      }
    }
    return list.sort(function (a, b) { return a.order - b.order; });
  }
  function drawPeakTrees(layer, list) {
    // farther-up trees go in first so the ones below overlap them
    list.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (t) {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), h = rand(13, 19) * k;
      p.setAttribute('d', 'M' + t.x + ' ' + (t.y - h) + ' L' + (t.x + h * 0.38) + ' ' + t.y + ' H' + (t.x - h * 0.38) + 'Z');
      p.style.display = 'none';
      $(layer).appendChild(p);
      t.el = p;
    });
  }

  var builtAspect = 1;
  function build() {
    // the scene fills the whole stage, whatever shape the screen is
    var cw = scene.clientWidth || window.innerWidth, ch = scene.clientHeight || window.innerHeight * 0.6;
    var narrow = cw < 640;
    H = 560;
    W = Math.round(Math.max(460, Math.min(2000, H * cw / Math.max(200, ch))));
    k = narrow ? 0.85 : 1;
    builtAspect = cw / Math.max(200, ch);
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
    var m = function (x, y) { return (W * x) + ' ' + (H * y); };
    var river = 'M0 ' + H * 0.73 + ' C' + m(0.25, 0.70) + ' ' + m(0.4, 0.77) + ' ' + m(0.6, 0.74) + ' S' + m(0.86, 0.71) + ' ' + m(1, 0.74) +
      ' V' + H + ' H0 Z';

    svg.innerHTML =
      '<rect id="sky" width="' + W + '" height="' + H + '"/>' +
      '<circle id="sun" cx="' + W * 0.84 + '" cy="' + H * 0.12 + '" r="34"/>' +
      '<circle id="bite" cx="' + (W * 0.84 + 14) + '" cy="' + (H * 0.12 - 9) + '" r="29"/>' +
      '<g id="stars" fill="#fdf6d8"></g><g id="clouds"></g>' +
      '<path id="far2"/><path id="far1"/>' +
      '<clipPath id="cut"><path id="clip2"/></clipPath>' +
      '<path id="peak2"/><path id="shade2" fill="#000" opacity=".07"/>' +
      // terraces dug into the right-hand mountain
      '<g id="scar" clip-path="url(#cut)"><path d="M' + [[.655, .2], [.72, .255], [.71, .29], [.77, .315], [.765, .35], [.83, .37], [.825, .41], [.89, .43], [.92, .55], [.66, .55], [.69, .46], [.645, .44], [.68, .38], [.64, .345], [.675, .29]].map(function (p) { return m(p[0], p[1]); }).join(' L') + 'Z" fill="#a47a55"/>' +
      '<path d="M' + m(.675, .29) + ' L' + m(.71, .29) + ' M' + m(.68, .35) + ' L' + m(.765, .35) + ' M' + m(.69, .41) + ' L' + m(.825, .41) + ' M' + m(.71, .465) + ' L' + m(.87, .465) + '" stroke="#7a5c42" stroke-width="4" stroke-linecap="round"/></g>' +
      '<g id="ridge2" fill="#5f7d55"></g>' +
      '<path id="peak1"/><path id="shade1" fill="#000" opacity=".07"/>' +
      '<g id="ridge1" fill="#4f6e47"></g>' +
      '<g id="fgb" class="fg"><path id="land1" d="' + hill(H * 0.5, 10, -26, 4) + '"/>' +
      '<path id="land2" d="' + hill(H * 0.6, -6, 18, -4) + '"/>' +
      '<g id="grass"></g><g id="stumps"></g><g id="woods"></g><g id="fire"></g><g id="machines"></g><g id="perch"></g><g id="road-far"></g><g id="farstreet"></g></g><g id="town-back" class="tw"></g>' +
      '<g id="rv" transform="translate(0 ' + RDY() + ')"><path id="river" d="' + river + '"/>' +
      '<g id="slick" fill="#3d3526"></g><g id="shine" fill="none" stroke="#e8f4f3" stroke-width="2.5" stroke-linecap="round"></g>' +
      '<g id="lilies"></g><g id="water-life"></g><g id="litter" class="wd"></g><g id="river-boat"></g></g><g id="town-mid" class="tw"></g>' +
      '<g id="fgf" class="fg"><path id="bank" d="M0 0"/>' +
      '<g id="bank-green"></g><g id="road-f"></g><g id="ground"></g><g id="machines2"></g><g id="animals"></g><g id="people"></g><g id="march"></g></g><g id="traffic" class="wd"></g><g id="town-front" class="tw"></g><g id="air"></g>' +
      '<rect id="haze" width="' + W + '" height="' + H + '" fill="#8a7a62"/>' +
      '<g id="smog"></g><g id="wind" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"></g>' +
      '<rect id="tint" width="' + W + '" height="' + H + '" opacity="0" style="pointer-events:none"/><g id="weather" style="pointer-events:none"></g><g id="fx"></g>';

    [[0.06, 0.64], [0.17, 0.56], [0.33, 0.6], [0.39, 0.59], [0.5, 0.54], [0.74, 0.58], [0.69, 0.57], [0.93, 0.6]].forEach(function (p) {
      add('stumps', at(W * p[0], H * p[1], k, ART.stump));
    });
    Object.keys(THREATS).forEach(function (id) {
      var t = THREATS[id];
      var layer = $(t.gauge === 'land' ? 'machines' : 'machines2');
      layer.insertAdjacentHTML('beforeend', '<g class="machine" id="' + id + '" style="--exit:' + t.exit + 'px">' + atp(W * t.at[0], H * t.at[1], ART[t.art] || '', 1.7) + '</g>');
      layer.insertAdjacentHTML('beforeend', '<g class="crew" id="crew-' + id + '" style="--exit:' + (t.exit < 0 ? -560 : 560) + 'px">' + t.crew.map(function (c, i) {
        var cy = H * (t.crewY || t.at[1]) + (6 + i * 5) * k * depth(H * (t.crewY || t.at[1]));
        return atp(Math.max(22, W * t.at[0] + c[0] * k * depth(cy)), cy, worker(c[1]));
      }).join('') + '</g>');
    });
    [[0.18, 0.09], [0.45, 0.2], [0.68, 0.07], [0.9, 0.25]].forEach(function (p, i) {
      add('smog', at(W * p[0], H * p[1], k, '<g class="drifting" style="animation-delay:-' + i * 3 + 's">' + ART.smog + '</g>'));
    });
    [[0.14, 0.12], [0.5, 0.07], [0.72, 0.21]].forEach(function (p, i) {
      add('clouds', at(W * p[0], H * p[1], k, '<g class="drifting" style="animation-delay:-' + i * 5 + 's">' + ART.cloud + '</g>'));
    });
    $('stars').innerHTML = Array.apply(null, Array(46)).map(function () {
      return '<circle class="glimmer" style="animation-delay:-' + rand(0, 3).toFixed(1) + 's" cx="' + rand(0, W) + '" cy="' + rand(6, H * 0.34) + '" r="' + rand(1, 2.2) + '"/>';
    }).join('');
    $('wind').innerHTML = [[0.08, 0.3], [0.42, 0.34], [0.7, 0.28], [0.25, 0.45]].map(function (p, i) {
      return '<path class="breeze" style="animation-delay:-' + i * 1.3 + 's" d="M' + W * p[0] + ' ' + H * p[1] + ' q 26 -10 54 0 t 54 -4 q 10 -8 2 -13"/>';
    }).join('');
    $('slick').innerHTML = [[0.18, 0.79], [0.5, 0.82], [0.77, 0.78]].map(function (p) {
      return '<ellipse cx="' + W * p[0] + '" cy="' + H * p[1] + '" rx="' + W * 0.09 + '" ry="11"/>';
    }).join('');
    $('shine').innerHTML = [[0.12, 0.77], [0.34, 0.83], [0.55, 0.79], [0.72, 0.84], [0.88, 0.78]].map(function (p) {
      return '<path d="M' + W * p[0] + ' ' + H * p[1] + ' q 14 -6 28 0 t 28 0"/>';
    }).join('');

    var sky = {};
    Object.keys(RANGES).forEach(function (n) { sky[n] = skyline(RANGES[n]); $(n).setAttribute('d', massif(sky[n])); });
    $('clip2').setAttribute('d', massif(sky.peak2));
    $('shade1').setAttribute('d', shade(sky.peak1));
    $('shade2').setAttribute('d', shade(sky.peak2));
    peaks = [peakTrees(sky.peak1), peakTrees(sky.peak2)];
    drawPeakTrees('ridge1', peaks[0]);
    drawPeakTrees('ridge2', peaks[1]);
    litter = [];
    for (var i = 0; i < LITTER * 2; i++) addLitter(2 * W * (0.015 + 0.97 * (i + 0.5) / (LITTER * 2)) + rand(-9, 9), i);
    ground = []; boat = null;
    for (var g = 0; g < LANDLITTER; g++) { var sp = groundSpot(); addGround(sp[0], sp[1], false); }
    slots = makeSlots(narrow ? 46 : 56);
    built = true;
    emit('built');
  }

  function addLitter(x, i) {
    var kind = ['bottle', 'bag', 'can', 'tyre'][i % 4], y = H * [0.76, 0.805, 0.845][i % 3] + rand(-5, 5);
    var g = add('litter', at(0, 0, k * 0.42, '<g class="bob" style="animation-delay:-' + rand(0, 3) + 's"><circle r="20" fill="transparent"/><g transform="rotate(' + rand(-50, 50) + ')">' + ART[kind] + '</g></g>'), 'junk');
    var item = { el: g, x: x, y: y };
    g.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    litter.push(item);
  }

  /* ---------- who comes back, and how they move ---------- */
  // kind: walk and fly cross the scene, swim drifts with the river, perch visits one spot for a while
  var SPECIES = {
    bird:      { when: 'day', kind: 'fly',   art: 'bird',      s: 1,    speed: 42, y: [0.08, 0.3],   max: 5, group: 2 },
    butterfly: { when: 'day', kind: 'fly',   art: 'butterfly', s: 1,    speed: 16, y: [0.45, 0.86],  max: 3 },
    parrot:    { when: 'day', kind: 'fly',   art: 'parrot',    s: 0.95, speed: 38, y: [0.22, 0.44],  max: 2, group: 2 },
    hornbill:  { when: 'day', kind: 'fly',   art: 'hornbill',  s: 1,    speed: 32, y: [0.18, 0.38],  max: 1 },
    kingfisher:{ when: 'day', kind: 'fly',   art: 'kingfisher',s: 0.9,  speed: 55, y: [0.62, 0.72],  max: 1 },
    rabbit:    { when: 'day', kind: 'walk',  art: 'rabbit',    s: 0.9,  speed: 26, y: [0.898, 0.924],  max: 2, hop: true },
    squirrel:  { when: 'day', kind: 'walk',  art: 'squirrel',  s: 0.85, speed: 30, y: [0.898, 0.924],  max: 1, hop: true },
    deer:      { kind: 'walk',  art: 'deer',      s: 1,    speed: 19, y: [0.898, 0.924],  max: 2 },
    fawn:      { when: 'day', kind: 'walk',  art: 'deer',      s: 0.55, speed: 19, y: [0.898, 0.924],  max: 1 },
    peacock:   { when: 'day', kind: 'walk',  art: 'peacock',   s: 1,    speed: 12, y: [0.898, 0.924],  max: 1 },
    fox:       { kind: 'walk',  art: 'fox',       s: 0.95, speed: 24, y: [0.898, 0.924],  max: 1 },
    monkey:    { when: 'day', kind: 'walk',  art: 'monkey',    s: 0.9,  speed: 22, y: [0.898, 0.924],  max: 1 },
    elephant:  { kind: 'walk',  art: 'elephant',  s: 1,    speed: 11, y: [0.57, 0.63], max: 2 },
    tiger:     { kind: 'walk',  art: 'tiger',     s: 0.9,  speed: 17, y: [0.57, 0.63],  max: 1 },
    heron:     { kind: 'walk',  art: 'heron',     s: 0.95, speed: 8,  y: [0.745, 0.765],  max: 1 },
    treeMonkey:{ when: 'day', kind: 'perch', art: 'monkey',    s: 0.65, y: [0.54, 0.62], max: 1, name: 'monkey' },
    owl:       { kind: 'perch', art: 'owl',       s: 0.75, y: [0.52, 0.58], max: 1 },
    frog:      { kind: 'perch', art: 'frog',      s: 0.75, y: [0.745, 0.765], max: 2 },
    fish:      { kind: 'swim',  art: 'fish',      s: 0.9,  speed: 26, y: [0.77, 0.84],  max: 5 },
    silver:    { kind: 'swim',  art: 'silver',    s: 0.65, speed: 34, y: [0.77, 0.84],  max: 6, group: 3, name: 'fish' },
    bluefish:  { kind: 'swim',  art: 'bluefish',  s: 0.85, speed: 22, y: [0.77, 0.84],  max: 3, name: 'fish' },
    goldfish:  { kind: 'swim',  art: 'goldfish',  s: 0.75, speed: 30, y: [0.77, 0.84],  max: 3, name: 'fish' },
    rohu:      { kind: 'swim',  art: 'rohu',      s: 1.3,  speed: 16, y: [0.79, 0.84],  max: 2, name: 'fish' },
    duck:      { when: 'day', kind: 'swim',  art: 'duck',      s: 0.95, speed: 10, y: [0.755, 0.79], max: 3, group: 2 },
    turtle:    { kind: 'swim',  art: 'turtle',    s: 0.9,  speed: 7,  y: [0.77, 0.83],  max: 1 },
    otter:     { kind: 'swim',  art: 'otter',     s: 0.9,  speed: 20, y: [0.78, 0.84],  max: 2, group: 2 },
    dolphin:   { kind: 'swim',  art: 'dolphin',   s: 0.95, speed: 30, y: [0.79, 0.82],  max: 1 }
  };
  var NIGHT = {
    nightjar:  { kind: 'fly',  art: 'nightjar',  s: 1,    speed: 36, y: [0.1, 0.32],   max: 2 },
    firefly:   { kind: 'fly',  art: 'firefly',   s: 1,    speed: 9,  y: [0.5, 0.95],   max: 14, group: 4 },
    moth:      { kind: 'fly',  art: 'moth',      s: 1,    speed: 15, y: [0.45, 0.9],   max: 3 },
    bat:       { kind: 'fly',  art: 'bat',       s: 0.9,  speed: 58, y: [0.14, 0.42],  max: 5, group: 3 },
    owlFly:    { kind: 'fly',  art: 'owlFly',    s: 0.9,  speed: 30, y: [0.3, 0.46],   max: 1, name: 'owl' },
    hedgehog:  { kind: 'walk', art: 'hedgehog',  s: 1,    speed: 13, y: [0.57, 0.63],  max: 2 },
    porcupine: { kind: 'walk', art: 'porcupine', s: 0.95, speed: 12, y: [0.57, 0.63],  max: 1 },
    wolf:      { kind: 'walk', art: 'wolf',      s: 0.95, speed: 22, y: [0.57, 0.63],  max: 2 },
    leopard:   { kind: 'walk', art: 'leopard',   s: 0.95, speed: 18, y: [0.57, 0.63],  max: 1 },
    crocodile: { kind: 'swim', art: 'crocodile', s: 1,    speed: 8,  y: [0.79, 0.83],  max: 1 }
  };
  Object.keys(NIGHT).forEach(function (n) { NIGHT[n].when = 'night'; SPECIES[n] = NIGHT[n]; });
  var awake = function (name) { var w = SPECIES[name].when; return !w || w === (isNight() ? 'night' : 'day'); };
  var LAYER = { walk: 'animals', fly: 'air', swim: 'water-life', perch: 'perch' };

  var LAND = [
    [6, 'The first bird has come to look.', 'bird', 'firefly'],
    [14, 'Butterflies have found the flowers.', 'butterfly', 'moth'],
    [24, 'A rabbit is nibbling the new grass.', 'rabbit', 'hedgehog'],
    [36, 'Parrots are passing through.', 'parrot', 'bat'],
    [50, 'A squirrel is burying seeds.', 'squirrel', 'porcupine'],
    [65, 'A deer has come to graze.', 'deer'],
    [80, 'A peacock is wandering by.', 'peacock', 'wolf'],
    [95, 'A fox is passing through.', 'fox'],
    [110, 'Monkeys are back.', 'monkey', 'treeMonkey', 'leopard'],
    [125, 'An owl is resting in the trees.', 'owl', 'owlFly'],
    [142, 'The elephants have found their old path.', 'elephant'],
    [160, 'A hornbill! Only healthy forests have them.', 'hornbill', 'nightjar'],
    [180, 'A tiger is walking the forest again.', 'tiger'],
    [200, 'A fawn has been born.', 'fawn']
  ];
  var WATER = [
    [5, 'Look, the first fish!', 'fish'],
    [14, 'A silver shoal is drifting in.', 'silver'],
    [24, 'A frog is singing on the bank.', 'frog'],
    [34, 'Ducks are paddling downstream.', 'duck', 'crocodile'],
    [44, 'Lotus flowers are opening.', 'lotus'],
    [54, 'Blue and gold fish have arrived.', 'bluefish', 'goldfish'],
    [65, 'A turtle is drifting by.', 'turtle'],
    [76, 'A kingfisher is hunting.', 'kingfisher'],
    [86, 'Big river fish are back.', 'rohu'],
    [96, 'A heron is wading.', 'heron'],
    [108, 'Otters are playing.', 'otter'],
    [120, 'A river dolphin! The water is truly clean.', 'dolphin']
  ];

  // what the message says when the same milestone arrives at night
  var NIGHT_SAY = {
    bird: 'Fireflies are lighting up the dark.', butterfly: 'Moths are visiting the night flowers.', rabbit: 'A hedgehog is snuffling about.',
    parrot: 'Bats are out, spreading seeds.', squirrel: 'A porcupine is on its night walk.', peacock: 'A wolf is crossing quietly.',
    monkey: 'A leopard is padding through the dark.', hornbill: 'A nightjar is calling.', duck: 'A crocodile is drifting, eyes aglow.',
    kingfisher: 'The water is clear enough to hold the moon.'
  };

  var here = function (name) { return actors.filter(function (a) { return a.type === name; }).length; };
  var alive = function () { return LAND.concat(WATER).reduce(function (list, st) {
    return arrived[st[0] + st[2]] ? list.concat(st.slice(2).filter(function (n) { return SPECIES[n] && awake(n); })) : list;
  }, []); };

  function place(a) {
    var flip = a.dir < 0 ? -1 : 1;
    var bob = a.kind === 'fly' ? Math.sin(a.t * 2.2 + a.phase) * (a.type === 'butterfly' ? 16 : 6) : a.kind === 'swim' ? Math.sin(a.t * 1.3 + a.phase) * 3 : 0;
    a.el.setAttribute('transform', 'translate(' + a.x.toFixed(1) + ' ' + (a.y + bob).toFixed(1) + ') scale(' + (a.s * flip * ws(a)).toFixed(3) + ' ' + (a.s * ws(a)).toFixed(3) + ')');
  }
  var ws = function (a) { return a.kind === 'walk' || a.kind === 'perch' ? Math.min(0.9, depth(a.y) * 1.5) : a.kind === 'swim' ? 0.85 : 1; };
  function pose(a, cls) { a.pose.setAttribute('class', cls); }
  var gait = function (a) { return SPECIES[a.type].hop ? 'hop' : 'walking'; };

  // inView: start somewhere visible (first arrival) instead of at the edge
  function spawn(type, inView) {
    var sp = SPECIES[type], n = sp.group || 1;
    var dir = sp.kind === 'swim' ? 1 : Math.random() < 0.5 ? 1 : -1;
    var y = H * rand(sp.y[0], sp.y[1]), speed = (sp.speed || 0) * rand(0.85, 1.15) * (W < 640 ? 0.7 : 1);
    for (var i = 0; i < n; i++) {
      var a = {
        type: type, kind: sp.kind, dir: dir, s: k * sp.s * (i ? rand(0.7, 0.9) : 1),
        x: dir > 0 ? -60 - i * 34 : W + 60 + i * 34, y: y + i * rand(-7, 7), speed: speed,
        t: rand(0, 9), phase: rand(0, 6), state: 'move', wait: 0, stops: 2
      };
      if (sp.kind === 'perch') { a.x = rand(W * 0.06, W * 0.94); a.state = 'stay'; a.wait = rand(14, 30); }
      else if (inView || still) a.x = (dir > 0 ? rand(0.08, 0.35) : rand(0.65, 0.92)) * W - dir * i * 30;
      a.next = a.x + dir * rand(W * 0.12, W * 0.45);
      a.el = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      a.el.innerHTML = '<g class="rise-in"><g>' + ART[sp.art] + '</g></g>';
      a.el.setAttribute('data-name', sp.name || type);
      a.pose = a.el.firstChild.firstChild;
      if (sp.kind === 'walk') pose(a, gait(a));
      a.el.setAttribute('class', '');
      a.el.firstChild.classList.add('friend');
      place(a);
      var layer = $(LAYER[sp.kind]);
      // nearer animals are drawn over farther ones
      var after = actors.filter(function (o) { return o.kind === a.kind && o.y > a.y && o.el.parentNode === layer; }).sort(function (p, q) { return p.y - q.y; })[0];
      layer.insertBefore(a.el, after ? after.el : null);
      actors.push(a);
    }
  }

  function leave(a) { a.el.remove(); actors.splice(actors.indexOf(a), 1); }

  // only stop to eat where nobody else is already eating
  function roomToEat(a) {
    return !actors.some(function (o) { return o !== a && o.state === 'eat' && Math.abs(o.x - a.x) < 110 * k; });
  }
  function move(a, dt) {
    a.t += dt;
    if (a.state === 'gone') return;
    if (a.kind === 'perch') {
      a.wait -= dt;
      if (a.wait <= 0) { a.state = 'gone'; a.el.firstChild.classList.add('fading'); setTimeout(function () { if (actors.indexOf(a) >= 0) leave(a); }, 2000); }
      return;
    }
    if (a.state === 'eat') {
      a.wait -= dt;
      if (a.wait <= 0) { a.state = 'move'; a.next = a.x + a.dir * rand(W * 0.18, W * 0.5); pose(a, gait(a)); }
    } else {
      a.x += a.dir * a.speed * dt;
      if (a.kind === 'walk' && a.stops > 0 && (a.next - a.x) * a.dir <= 0 && a.x > 30 && a.x < W - 30 && roomToEat(a)) {
        a.state = 'eat'; a.stops--; a.wait = rand(5, 11); pose(a, 'eating');
      }
    }
    if ((a.dir > 0 && a.x > W + 90) || (a.dir < 0 && a.x < -90)) return leave(a);
    if (a.kind === 'swim') swimAround(a, dt);
    place(a);
  }
  // swimmers keep clear of the treatment plant: they dip under its piles, like the boat
  function swimAround(a, dt) {
    if (a.y0 == null) a.y0 = a.y;
    var pb = window.keTown && window.keTown.active() && window.keTown.plantBox ? window.keTown.plantBox() : null, goal = a.y0;
    if (pb) {
      var m = 90 * k, dx = Math.max(pb.x0 - a.x, a.x - pb.x1, 0), f = Math.max(0, 1 - dx / m);
      goal += f * f * (3 - 2 * f) * Math.max(0, H * 0.955 - RDY() - a.y0);
    }
    a.y += (goal - a.y) * Math.min(1, dt * 2.5);
  }

  // every so often someone new wanders in, more of them as the land and river recover
  var LIMIT = { walk: 5, fly: 9, swim: 14, perch: 3 };
  function visit() {
    var pool = alive();
    Object.keys(LIMIT).forEach(function (kind) {
      var mine = pool.filter(function (n) { return SPECIES[n].kind === kind; });
      var want = Math.min(LIMIT[kind], kind === 'swim' ? mine.length * 2 : mine.length);
      // animals react to how healthy the forest and the river are
      var gauge = kind === 'swim' ? Math.min(1, waterH / RIVER_FULL) : Math.min(1, landH / FOREST_FULL);
      want = Math.min(want, Math.ceil(LIMIT[kind] * (lite ? 0.5 : 1) * (0.25 + gauge)));
      var present = actors.filter(function (a) { return a.kind === kind && a.state !== 'gone'; });
      if (present.length > want + 1) {
        var gone = pick(present);
        gone.state = 'gone'; gone.el.firstChild.classList.add('fading');
        setTimeout(function () { if (actors.indexOf(gone) >= 0) leave(gone); }, 2000);
        return;
      }
      if (actors.filter(function (a) { return a.kind === kind; }).length >= want || Math.random() > (kind === 'swim' ? 0.8 : 0.45)) return;
      var free = mine.filter(function (n) { return here(n) < SPECIES[n].max; });
      if (free.length) spawn(pick(free));
    });
  }

  // dusk or dawn: one shift heads off and the other arrives
  function changeShift() {
    if (!built) return;
    actors.slice().forEach(function (a) { if (!awake(a.type)) leave(a); });
    alive().forEach(function (n) { if (!here(n)) spawn(n, true); });
    paint();
    status.textContent = isNight() ? 'Night falls. Different neighbours are waking up.' : 'Morning. The day creatures are back.';
  }
  new MutationObserver(changeShift).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  function care() {
    var eating = actors.filter(function (a) { return a.kind === 'walk' && a.state === 'eat'; });
    if (!eating.length) return;
    var a = pick(eating);
    a.wait = Math.max(a.wait, 5);
    volunteer(a.x - a.dir * -48, a.y, 'bowl');
    hearts(a.x, a.y - 50);
  }

  /* ---------- seasons, weather, floods and fire ---------- */
  var SEASONS = [
    { id: 'spring', name: 'Spring', tint: '#c8e6a0', op: 0.07, say: 'Spring: new growth, blossoms and petals on the wind.' },
    { id: 'summer', name: 'Summer', tint: '#f2c14e', op: 0.13, say: 'Summer: the land is thirsty and wildfire is a danger. Keep the forest healthy and the river clean.' },
    { id: 'monsoon', name: 'Monsoon', tint: '#6c8aa0', op: 0.2, say: 'Monsoon: heavy rain is falling. Healthy forests hold the soil in place.' },
    { id: 'autumn', name: 'Autumn', tint: '#d98b3a', op: 0.12, say: 'Autumn: leaves fall and feed the soil.' },
    { id: 'winter', name: 'Winter', tint: '#cfe0f0', op: 0.16, say: 'Winter: growth slows and mist rolls in over the river.' }
  ];
  var SEASON_LEN = 600, seasonT = 0, seasonPin = false, warned = 0, seasonIdx = -1, fire = null, fireCheck = 0, secs = 0, bloomT = 0, growT = 0, leftFor = {}, lite = false;
  var seasonChip = panel.querySelector('.season-chip'), fireBtn = panel.querySelector('[data-grow="fire"]');
  var T = function (t) { return window.keI18n ? window.keI18n.t(t) : t; };
  // the chip names the season and, while the seasons change by themselves, shows the time left
  function showChip() {
    if (seasonIdx < 0) return;
    var left = Math.max(0, Math.ceil(SEASON_LEN - seasonT)), m = Math.floor(left / 60), sec = left % 60;
    seasonChip.textContent = T(SEASONS[seasonIdx].name) + (seasonPin ? ' · ' + T('held') : ' · ' + m + ':' + (sec < 10 ? '0' : '') + sec);
    seasonChip.title = seasonPin ? T('This season is held until you choose Change automatically.') : T('Time left in this season. The next one is') + ' ' + T(SEASONS[(seasonIdx + 1) % SEASONS.length].name);
  }
  var seasonId = function () { return seasonIdx < 0 ? 'spring' : SEASONS[seasonIdx].id; };
  var handlers = {}, wxT;
  // the colour of the light drifts from one season into the next during the last quarter of each season
  function mix(a, b, t) {
    var pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), o = 0, sh;
    for (sh = 16; sh >= 0; sh -= 8) o = o * 256 + Math.round(((pa >> sh) & 255) * (1 - t) + ((pb >> sh) & 255) * t);
    return '#' + (o + 0x1000000).toString(16).slice(1);
  }
  function blendTint() {
    if (seasonIdx < 0 || !built) return;
    var s = SEASONS[seasonIdx], n = SEASONS[(seasonIdx + 1) % SEASONS.length], f = seasonPin ? 0 : seasonT / SEASON_LEN, t = f > 0.75 ? (f - 0.75) / 0.25 : 0, el = $('tint');
    el.style.transition = 'fill 4s linear, opacity 4s linear';
    el.style.fill = mix(s.tint, n.tint, t); el.style.opacity = (s.op + (n.op - s.op) * t).toFixed(3);
  }
  function emit(name, data) { (handlers[name] || []).forEach(function (f) { try { f(data); } catch (e) { /* a listener must never break the game */ } }); }
  try { lite = localStorage.getItem('ke-lite') === '1' || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2); } catch (e) { /* storage may be off */ }
  function setLite(on) {
    lite = !!on;
    document.documentElement.classList.toggle('game-lite', lite);
    try { localStorage.setItem('ke-lite', lite ? '1' : '0'); } catch (e) { /* ignore */ }
    if (built && seasonIdx >= 0) setSeason(seasonIdx, true);
  }

  function setSeason(i, quiet) {
    seasonIdx = i;
    var s = SEASONS[i], n = lite ? 0.5 : 1, out = '', q;
    blendTint();
    if (s.id === 'monsoon') {
      for (q = 0; q < 70 * n; q++) { var rx = rand(0, W).toFixed(0); out += '<line class="rain" x1="' + rx + '" y1="-20" x2="' + (rx - 4) + '" y2="-6" style="animation-delay:-' + rand(0, 1).toFixed(2) + 's"/>'; }
    } else if (s.id === 'autumn' || s.id === 'spring') {
      for (q = 0; q < 16 * n; q++) {
        out += '<g transform="translate(' + rand(0, W).toFixed(0) + ' 0)"><path class="leaf" d="M0 0 q5 -9 10 0 q-5 6 -10 0Z" fill="' + (s.id === 'autumn' ? pick(['#d98b3a', '#b5623f', '#c9a03a']) : pick(['#f0a3b4', '#f5efe6'])) + '" style="animation-duration:' + rand(8, 14).toFixed(1) + 's;animation-delay:-' + rand(0, 12).toFixed(1) + 's"/></g>';
      }
    } else if (s.id === 'winter') {
      [[0.2, 0.62], [0.55, 0.7], [0.82, 0.6]].forEach(function (p, j) { out += '<ellipse class="drifting" style="animation-delay:-' + j * 4 + 's" cx="' + W * p[0] + '" cy="' + H * p[1] + '" rx="' + W * 0.2 + '" ry="22" fill="#fff" opacity=".2"/>'; });
    }
    var wx = $('weather');
    wx.style.transition = 'opacity 2s ease'; wx.style.opacity = '0';
    clearTimeout(wxT);
    wxT = setTimeout(function () { wx.innerHTML = out; wx.style.opacity = '1'; }, quiet ? 0 : 2000);
    seasonT = 0; warned = 0;
    showChip();
    seasonChip.setAttribute('data-season', s.id);
    if (quiet) return;
    status.textContent = s.say;
    emit('season', { id: s.id, name: s.name });
    if (s.id === 'monsoon') monsoon();
  }
  // heavy rain on bare hills washes soil into the river; where roots hold, the river stays clear
  function monsoon() {
    if (fire) putOut(true);
    if (landH / FOREST_FULL < 0.35) {
      waterH = Math.max(0, waterH - 4);
      svg.classList.add('muddy');
      setTimeout(function () { svg.classList.remove('muddy'); }, 25000);
      for (var i = 0; i < 3; i++) addLitter(-30 - rand(0, 90), i);
      status.textContent = 'Heavy rain on bare hills! Soil washes into the river and turns it brown. Trees are what hold the soil in place.';
      emit('flood');
      paint();
    } else if (landH > 0) {
      waterH = Math.min(RIVER_FULL, waterH + 2);
      status.textContent = 'Monsoon rain falls on a healthy forest. The roots hold the soil, and the river stays clear.';
      paint();
    }
  }

  // wildfire: it can start in a dry summer, burns tree after tree, and needs people to stop it
  function maybeFire() {
    if (fire || seasonId() !== 'summer' || landH < 8) return;
    var trees = slots.filter(function (sl) { return sl.tree; });
    if (trees.length < 10 || Math.random() > 0.3 * (1 - 0.5 * Math.min(1, waterH / RIVER_FULL))) return;
    fire = { burning: [], burnt: 0, next: 5 };
    ignite(pick(trees));
    fireBtn.hidden = false;
    status.textContent = 'A fire has started in the dry forest! Tap the flames, or press Put out the fire.';
    emit('fire:start');
  }
  function ignite(sl) {
    sl.flame = add('fire', at(sl.x, sl.y, k * 1.1, ART.flame), 'flame');
    fire.burning.push(sl);
  }
  function stepFire(dt) {
    if (!fire) return;
    fire.next -= dt;
    if (fire.next > 0) return;
    fire.next = 2.8;
    var sl = fire.burning.shift();
    if (sl) {
      if (sl.flame) sl.flame.remove();
      if (sl.g) fade(sl.g);
      sl.tree = null; sl.g = null; sl.flame = null;
      landH = Math.max(0, landH - 1.5); fire.burnt++;
      var near = slots.filter(function (o) { return o.tree && !o.flame && Math.hypot(o.x - sl.x, (o.y - sl.y) * 2) < 130 * k; });
      if (near.length && fire.burnt < 9) { ignite(pick(near)); if (Math.random() < 0.5 && near.length > 1) ignite(pick(near.filter(function (o) { return !o.flame; }))); }
      arrivals(LAND, landH); arrivals(WATER, waterH);
      paint();
    }
    if (!fire.burning.length) {
      fire = null; fireBtn.hidden = true;
      status.textContent = 'The fire burned itself out. The forest will take a long time to recover. Next summer, be ready.';
    }
  }
  function putOut(byRain) {
    if (!fire) return;
    fire.burning.forEach(function (sl, i) {
      if (sl.flame) sl.flame.remove();
      sl.flame = null;
      if (!byRain && i < 3) volunteer(Math.max(20, sl.x - 30), sl.y + 6, 'bucket');
    });
    fire = null; fireBtn.hidden = true;
    if (!byRain) landH = Math.min(FOREST_FULL, landH + 1);
    status.textContent = byRain ? 'Monsoon rain puts the fire out.' : 'A bucket chain of volunteers puts the fire out. Quick work saved the forest.';
    emit('fire:out', { rain: !!byRain });
    paint();
  }
  fireBtn.addEventListener('click', function () { putOut(false); });

  var clockMode = 'auto', lastHourNight = null;
  function clockNight() { var h = new Date().getHours(); return h >= 19 || h < 6; }
  function autoClock() {
    if (clockMode !== 'auto') return;
    var want = clockNight();
    if (isNight() !== want) { var sw = document.querySelector('.theme-switch'); if (sw) sw.click(); }
  }
  function stepSeason(dt) {
    if (seasonIdx < 0) setSeason(0);
    else if (!seasonPin) {
      seasonT += dt;
      var left = SEASON_LEN - seasonT, nx = SEASONS[(seasonIdx + 1) % SEASONS.length];
      // a gentle heads-up as the season nears its end
      if (warned < 1 && left <= 180) { warned = 1; status.textContent = SEASONS[seasonIdx].name + ' ends in about 3 minutes. ' + nx.name + ' comes next.'; }
      else if (warned < 2 && left <= 60) { warned = 2; status.textContent = SEASONS[seasonIdx].name + ' ends in about a minute. ' + nx.name + ' is coming.'; }
      if (seasonT >= SEASON_LEN) setSeason((seasonIdx + 1) % SEASONS.length);
    }
    bloomT += dt; growT += dt;
    if (bloomT > 9) { bloomT = 0; if (seasonId() === 'spring' && landH > 3) greenery(rand(10, W - 10), H * rand(0.742, 0.764)); }
    if (growT > 6) { growT = 0; if (seasonId() === 'monsoon' && landH / FOREST_FULL >= 0.35) ripen(2); }
    fireCheck += dt;
    if (fireCheck > 8) { fireCheck = 0; maybeFire(); }
    stepFire(dt);
    secs += dt;
    if (secs >= 1) { secs = 0; blendTint(); showChip(); autoClock(); emit('tick', fullState()); }
  }
  function fullState() {
    var land = Math.min(1, landH / FOREST_FULL), water = Math.min(1, waterH / RIVER_FULL), names = built ? alive() : [];
    return {
      land: land, water: water, air: (land + water) / 2, planted: planted, cleaned: cleaned, tidied: tidied, season: seasonId(), fire: !!fire, night: isNight(), clock: clock, names: names,
      fish: names.filter(function (n, i) { return ['fish', 'silver', 'bluefish', 'goldfish', 'rohu'].indexOf(n) >= 0 && names.indexOf(n) === i; }).length,
      trees: slots ? slots.filter(function (sl) { return sl.tree; }).length : 0
    };
  }

  // tapping a meter explains what is going on
  var EXPLAIN = {
    forest: ['The forest is badly hurt. Felled trees mean bare soil, no shade and nowhere for animals to live. Plant trees, keep machines away and pick up litter.', 'The forest is recovering. Trees hold the soil, give shade and shelter animals. It needs care every day, especially in a dry summer.', 'A healthy forest. Keep guarding it from fire, felling, poachers and litter.'],
    river: ['The river is dirty from litter, mud washed off bare hills, and sand mining. Clean it, plant trees on the slopes and stop the dredgers.', 'The river is clearing. Fish and frogs return as the water gets cleaner. Keep the litter out and the banks calm.', 'A clean river. It stays clean only while people look after it.'],
    air: ['The air is smoky and dusty. It gets cleaner as trees grow and the land and river are cared for.', 'The air is getting fresher. Trees catch dust and cool the air, and clean water means less smoke and dust.', 'Fresh air. Healthy forests and rivers do this for everyone, all the time.']
  };
  Object.keys(meters).forEach(function (kind) {
    var m = meters[kind];
    m.setAttribute('role', 'button'); m.tabIndex = 0;
    var show = function () {
      var t = kind === 'forest' ? landH / FOREST_FULL : kind === 'river' ? waterH / RIVER_FULL : (landH / FOREST_FULL + waterH / RIVER_FULL) / 2;
      status.textContent = T(EXPLAIN[kind][t < 0.25 ? 0 : t < 0.6 ? 1 : 2]);
    };
    m.addEventListener('click', show);
    m.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(); } });
  });

  var frame = 0, last = 0, sinceVisit = 0, sinceCare = 0, stepCount = 0;
  function tick(now) {
    if (panel.hidden) { frame = 0; return; }
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    emit('frame', dt);
    sinceVisit += dt; sinceCare += dt;
    if (sinceVisit > 2) { sinceVisit = 0; visit(); }
    erode(dt, now);
    clock += dt; sincePoach += dt;
    if (!still && clock > patrolUntil && sincePoach > nextPoach && !poachers.length && landH + waterH > 8) { sincePoach = 0; nextPoach = rand(28, 50) * (isNight() ? 0.75 : 1); spawnPoacher(); }
    stepPoachers(dt); stepPatrol(); stepProtests(); stepBoat(dt); stepTourists(dt); stepGuide(); stepSeason(dt);
    if (sinceCare > 14) { sinceCare = 0; care(); }
    if (!still) {
      actors.slice().forEach(function (a) { move(a, dt); });
      litter.forEach(function (l) {
        l.x += 5 * dt;
        if (l.x > 2 * W + 20) l.x = -20;
        l.el.setAttribute('transform', 'translate(' + l.x.toFixed(1) + ' ' + l.y + ')');
      });
    }
    frame = requestAnimationFrame(tick);
  }
  function run() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }

  // species arrive as care builds up, and leave again when it slips away
  function arrivals(list, count) {
    var news = '';
    list.forEach(function (stage) {
      var key = stage[0] + stage[2];
      if (arrived[key] && count < stage[0] - 4) {
        delete arrived[key];
        stage.slice(2).forEach(function (name) {
          if (name === 'lotus') { $('lilies').innerHTML = ''; return; }
          actors.filter(function (a) { return a.type === name && a.state !== 'gone'; }).forEach(function (a) {
            a.state = 'gone'; a.el.firstChild.classList.add('fading');
            setTimeout(function () { if (actors.indexOf(a) >= 0) leave(a); }, 2000);
          });
        });
        lost = true;
        return;
      }
      if (count < stage[0] || arrived[key]) return;
      arrived[key] = true;
      news = (isNight() && NIGHT_SAY[stage[2]]) || stage[1];
      emit('species', stage.slice(2).filter(function (n) { return n === 'lotus' || (SPECIES[n] && awake(n)); }));
      stage.slice(2).forEach(function (name) {
        if (name === 'lotus') {
          [[0.1, 0.775], [0.56, 0.845], [0.93, 0.79]].forEach(function (p) { add('lilies', at(W * p[0], H * p[1], k, '<g class="rise-in">' + ART.lotus + '</g>')); });
        } else if (awake(name)) spawn(name, true);
      });
    });
    return news;
  }
  var lost = false;

  // nature needs constant care: without it, the land dries out and the river fills with litter again
  function fade(node) { node.classList.add('wither'); setTimeout(function () { node.remove(); }, 1600); }
  function wilt() {
    var allowed = Math.ceil(Math.min(slots.length, landH));
    var trees = slots.filter(function (s) { return s.tree; });
    if (trees.length > allowed) {
      var s = trees[Math.floor(Math.random() * trees.length)];
      fade(s.g); s.tree = null; s.g = null;
    }
    [['grass', 2.5, 90], ['bank-green', 1.2, 100]].forEach(function (p) {
      var layer = $(p[0]);
      if (layer.childNodes.length > Math.min(p[2], landH * p[1] + 2)) fade(layer.firstChild);
    });
  }
  var lastNews = 0;
  function erode(dt, now) {
    if (!built) return;
    var wasLand = landH, wasWater = waterH;
    // machines left running make things worse; a blockade slows the damage
    var fl = blockedBy('land') ? 0.6 : pressure('land') ? 1.4 : 1, fw = blockedBy('water') ? 0.6 : pressure('water') ? 1.5 : 1;
    landH = Math.max(0, landH - (0.03 + 0.0015 * landH) * dt * fl * ({ summer: 1.25, winter: 0.7 }[seasonId()] || 1));
    waterH = Math.max(0, waterH - (0.03 + 0.0015 * waterH) * dt * fw);
    if (Math.floor(wasLand) === Math.floor(landH) && Math.floor(wasWater) === Math.floor(waterH)) return;
    lost = false;
    arrivals(LAND, landH); arrivals(WATER, waterH);
    wilt();
    var due = Math.ceil(LITTER * 2 * (1 - Math.min(1, waterH / RIVER_FULL)));
    while (litter.length < due) addLitter(-30 - rand(0, 90), Math.floor(rand(0, 4)) + litter.length * 4);
    refillGround();
    paint();
    if ((lost || landH + waterH > 0) && now - lastNews > 18000) {
      lastNews = now;
      status.textContent = V.say(lost ? 'lost' : (landH / FOREST_FULL < waterH / RIVER_FULL ? 'decayLand' : 'decayWater'), state());
    }
  }

  /* ---------- the look of things ---------- */
  function paint() {
    var land = Math.min(1, landH / FOREST_FULL), water = Math.min(1, waterH / RIVER_FULL), air = Math.max(0, (land + water) / 2 - (window.keTownSmog || 0));
    var set = function (id, colour) { $(id).style.fill = colour; };
    var night = isNight();
    var tone = function (id, day, dark, t) { var c = night ? dark : day; set(id, mix(c[0], c[1], t)); };
    svg.classList.toggle('night', night);
    tone('sky', ['#a89a84', '#cfe8ee'], ['#3a332e', '#172a45'], air);
    tone('far2', ['#a99c88', '#b7cfd2'], ['#3b3631', '#22395a'], air);
    tone('far1', ['#9d8f7c', '#99b6ae'], ['#3d3630', '#274150'], air);
    tone('peak1', ['#8f8170', '#86a07a'], ['#3f372f', '#2c473d'], air);
    tone('peak2', ['#a2937f', '#a3ba9a'], ['#4a4138', '#3a584b'], air);
    tone('land1', ['#b69a73', '#93b26f'], ['#554634', '#35543a'], land);
    tone('land2', ['#a3825a', '#739a55'], ['#493b2b', '#2b472f'], land);
    tone('bank', ['#9c7d5c', '#86a865'], ['#53432f', '#3b5c3a'], land);
    tone('river', ['#6b5a41', '#2a8189'], ['#342c20', '#1b4e61'], water);
    tone('sun', ['#b9795a', '#F7C04F'], ['#a8977c', '#f4efd6'], air);
    set('bite', mix('#3a332e', '#172a45', air));
    $('bite').style.display = night ? '' : 'none';
    $('stars').style.display = night ? '' : 'none';
    $('stars').style.opacity = 0.1 + air * 0.9;
    $('haze').style.fill = night ? '#1c1712' : '#8a7a62';
    peaks.forEach(function (list) {
      var show = Math.round(list.length * land);
      list.forEach(function (t, i) { t.el.style.display = i < show ? '' : 'none'; });
    });
    $('scar').style.opacity = 1 - land * 0.95;
    $('stumps').style.opacity = 1 - land;
    $('slick').style.opacity = (1 - water) * 0.65;
    $('shine').style.opacity = water * 0.85;
    $('haze').style.opacity = (1 - air) * 0.42;
    $('smog').style.opacity = Math.max(0, 1 - air * 1.35) * 0.75;
    $('clouds').style.opacity = Math.max(0, air * 1.6 - 0.5) * (night ? 0.2 : 1);
    $('wind').style.opacity = Math.max(0, air * 2 - 1) * 0.75;
    Object.keys(THREATS).forEach(function (id) { var g = away(id); $(id).classList.toggle('gone', recovered(id)); $('crew-' + id).classList.toggle('gone', g); if (health(THREATS[id].gauge) >= THREATS[id].leave && !leftFor[id]) { leftFor[id] = true; emit('machine', id); } });
    blockades();

    var fill = function (m, text, part) { m.querySelector('b').textContent = text; m.querySelector('i').style.width = part * 100 + '%'; };
    fill(meters.forest, Math.round(land * 100) + '% ' + T('healthy'), land);
    fill(meters.river, Math.round(water * 100) + '% ' + T('clean'), water);
    fill(meters.air, Math.round(air * 100) + '% ' + T('fresh'), air);
    done.hidden = !(land >= 1 && water >= 1);
  }

  /* ---------- planting ---------- */
  function grass(x, y, wide) {
    var rx = rand(22, 40) * wide * k;
    add('grass', '<g class="spread"><ellipse cx="' + x + '" cy="' + y + '" rx="' + rx + '" ry="' + rx * 0.26 + '" fill="' + pick(['#7fa35b', '#8db168', '#6f9450']) + '"/>' +
      at(x + rand(-rx, rx) * 0.6, y + 3, k, ART.tuft) + at(x + rand(-rx, rx) * 0.7, y - 1, k * 0.8, ART.tuft) + '</g>');
    trim('grass', 90);
  }
  function greenery(x, y) {
    var colours = ['#F0A3B4', '#f5efe6', '#E8907A', '#c9a3e0', '#F2C14E'];
    var what = Math.random();
    if (what < 0.6) add('bank-green', at(x, y, k, '<g class="sprout" style="fill:' + pick(colours) + '">' + ART.flower + '</g>'));
    else if (what < 0.82) add('bank-green', at(x, y, k * rand(0.55, 0.85), '<g class="sprout">' + ART.bush + '</g>'));
    else if (what < 0.9) add('bank-green', at(x, y, k, '<g class="sprout">' + ART.mushroom + '</g>'));
    else add('bank-green', at(x, y, k * 1.2, '<g class="sprout">' + ART.tuft + '</g>'));
    trim('bank-green', 100);
  }

  function sizeTree(t) { t.tree.style.transform = 'scale(' + (t.full * t.age).toFixed(3) + ')'; }
  function growTree(slot) {
    var depth = (slot.y / H - 0.52) / 0.2;
    var g = add('woods', '<g transform="translate(' + slot.x + ' ' + slot.y + ')"><g class="grown"><g class="sprout">' + ART[pick(['round', 'round', 'pine', 'pine', 'blossom'])] + '</g></g></g>');
    g.setAttribute('data-y', slot.y);
    // nearer trees must be drawn over farther ones
    var after = Array.prototype.filter.call($('woods').childNodes, function (n) { return n !== g && +n.getAttribute('data-y') > slot.y; })[0];
    if (after) $('woods').insertBefore(g, after);
    slot.tree = g.querySelector('.grown');
    slot.g = g;
    slot.full = k * (0.5 + depth * 0.32) * rand(0.9, 1.15);
    slot.age = 0.4;
    sizeTree(slot);
  }
  function ripen(n) {
    var young = slots.filter(function (s) { return s.tree && s.age < 1; });
    for (var i = 0; i < n && young.length; i++) {
      var t = young.splice(Math.floor(Math.random() * young.length), 1)[0];
      t.age = Math.min(1, t.age + 0.15);
      sizeTree(t);
    }
  }

  function plant(x, y) {
    planted++; landH = Math.min(FOREST_FULL, landH + 1);
    if (!autoStood.land) { autoStood.land = true; setTimeout(function () { standGroup('land'); }, 1500); }
    var free = slots.filter(function (sl) { return !sl.tree; });
    if (free.length) {
      var slot = x == null ? pick(free) : free.reduce(function (best, sl) {
        return Math.hypot(sl.x - x, (sl.y - y) * 2) < Math.hypot(best.x - x, (best.y - y) * 2) ? sl : best;
      });
      growTree(slot);
      grass(slot.x, slot.y + 2, 0.7);
      volunteer(Math.max(20, slot.x - 24), slot.y + 4, 'spade');
    }
    ripen(3);
    // green spreads across the land and along the near bank with every planting
    grass(rand(0, W), H * rand(0.55, 0.715), 0.6);
    if (planted % 2) grass(x != null && y > H * 0.74 ? x : rand(0, W), H * rand(0.742, 0.764), 0.8);
    if (planted % 3 === 0) greenery(rand(10, W - 10), H * rand(0.742, 0.764));
    var news = arrivals(LAND, landH);
    status.textContent = news || V.say('plant', state());
    paint();
  }

  /* ---------- cleaning ---------- */
  function clean(item, byBoat) {
    cleaned++; waterH = Math.min(RIVER_FULL, waterH + 1);
    var seen = litter.filter(function (l) { return l.x - camX > 0 && l.x - camX < W; });
    item = item || (seen.length ? pick(seen) : litter[0]);
    var x = item ? item.x - camX : rand(30, W - 30), y = item ? item.y : H * rand(0.76, 0.85);
    if (item) litter.splice(litter.indexOf(item), 1);
    var lift = function () {
      if (!item || !built) return;
      item.el.classList.add('lifted-fade');
      setTimeout(function () { item.el.remove(); }, 700);
    };
    if (byBoat) lift(); else setTimeout(lift, 1400);
    var due = Math.ceil(LITTER * 2 * (1 - Math.min(1, waterH / RIVER_FULL)));
    while (litter.length < due) addLitter(-30 - rand(0, 90), Math.floor(rand(0, 4)) + litter.length * 4);
    if (!byBoat) volunteer(x - 20, H * 0.76, 'net');
    var came = !byBoat && summonBoat();
    if (!autoStood.water) { autoStood.water = true; setTimeout(function () { standGroup('water'); }, 1500); }
    var news = arrivals(WATER, waterH);
    status.textContent = news || V.say(came ? 'boat' : 'clean', state());
    paint();
    return x;
  }

  function reset() {
    build();
    planted = 0; cleaned = 0; landH = 0; waterH = 0; block = {}; vigilAt = { land: 0, water: 0 }; arrived = {}; actors = []; poachers = []; patrolEls = []; patrolUntil = 0; patrolShown = -1; clock = 0; sincePoach = 0; seasonIdx = -1; seasonT = 0; seasonPin = false; seasonSel.value = 'auto'; fire = null; fireBtn.hidden = true; leftFor = {}; svg.classList.remove('muddy'); autoStood = { land: false, water: false, guide: false }; tourists = []; guideEls = []; guideUntil = 0; guideShown = -1; sinceTour = 0; nextTour = 25; boat = null; shown = { land: -1, water: -1 };
    paint();
    status.textContent = 'Smoke in the air, machines on the land and in the river, litter in the water. Volunteers are here: plant, clean, and stand up to whoever is harming it.';
    volunteer(W * 0.44, H * 0.73, 'spade');
    volunteer(W * 0.62, H * 0.752, 'net');
  }

  // each of the three caring actions needs two seconds to finish before it can be used again
  var RESTS = { tree: 0, clean: 0, tidy: 0 }, REST_MS = 5000;
  function ready(name) {
    var now = Date.now();
    if (now < RESTS[name]) return false;
    RESTS[name] = now + REST_MS;
    var b = panel.querySelector('[data-grow="' + name + '"]');
    b.setAttribute('aria-disabled', 'true'); b.classList.add('resting');
    setTimeout(function () { b.removeAttribute('aria-disabled'); b.classList.remove('resting'); }, REST_MS);
    return true;
  }
  svg.addEventListener('click', function (e) {
    if (window.keTown && window.keTown.active()) return window.keTown.click(e);
    var p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    if (e.target.closest('.gate') && window.keRoad) return window.keRoad.tap();
    var friend = e.target.closest('.friend');
    if (friend) {
      var el = friend.parentNode;
      actors.forEach(function (a) { if (a.el === el && a.kind === 'walk') { a.state = 'eat'; a.wait = 6; pose(a, 'eating'); } });
      hearts(p.x, p.y - 20);
      status.textContent = 'The ' + el.getAttribute('data-name') + ' loves the care.';
      return;
    }
    var bad = e.target.closest('.poacher');
    if (bad) return scare(poachers.filter(function (q) { return q.el === bad; })[0]);
    var mach = e.target.closest('.machine, .crew');
    if (mach) mach = { id: mach.id.replace('crew-', '') };
    if (mach && THREATS[mach.id]) { if (!standGroup(THREATS[mach.id].gauge)) status.textContent = 'The volunteers are holding the line. Keep planting and cleaning.'; return; }
    if (e.target.closest('.flame')) return putOut(false);
    var vis = e.target.closest('.tourist');
    if (vis) { var tm = tourists.filter(function (q) { return q.el === vis; })[0]; if (tm && (tm.stage === 'pose' || tm.stage === 'wait' || tm.stage === 'walk')) { if (tm.stage === 'walk') status.textContent = 'A visitor is on the way. Guide them kindly.'; else respect(tm); } else status.textContent = 'Visitors are welcome, as long as they leave nature as they found it.'; return; }
    var trash = e.target.closest('.trash');
    if (trash) return ready('tidy') && tidy(ground.filter(function (g) { return g.el === trash; })[0]);
    var junk = e.target.closest('.junk');
    if (junk) return ready('clean') && clean(litter.filter(function (l) { return l.el === junk; })[0]);
    if (p.y > H * 0.79) {
      return ready('clean') && clean(litter.slice().sort(function (a, b) { return Math.hypot(a.x - camX - p.x, a.y + RDY() - p.y) - Math.hypot(b.x - camX - p.x, b.y + RDY() - p.y); })[0]);
    }
    if (ready('tree')) plant(p.x, p.y);
  });

  // buttons do the same things for keyboard and screen-reader users
  panel.querySelector('[data-grow="tree"]').addEventListener('click', function () { if (ready('tree')) plant(null, null); });
  panel.querySelector('[data-grow="clean"]').addEventListener('click', function () { if (ready('clean')) clean(null); });
  function stopGroup(gauge) {
    if (!built || standGroup(gauge)) return;
    var live = idsOf(gauge).filter(active);
    if (live.length) {
      // standing up again keeps the crews away for longer
      live.forEach(function (id) { block[id].until = clock + PROTEST; });
      status.textContent = V.say(gauge === 'land' ? 'stopLand' : 'stopSand', state());
      return;
    }
    var left = idsOf(gauge).some(function (id) { return !away(id); });
    status.textContent = left ? 'The blockade is holding. Keep going.' : (gauge === 'land' ? 'The machines have left the land. Keep caring so they stay away.' : 'The sand miners have left the river. Keep watching it.');
  }
  panel.querySelector('[data-grow="land"]').addEventListener('click', function () { stopGroup('land'); });
  panel.querySelector('[data-grow="sand"]').addEventListener('click', function () { stopGroup('water'); });
  poachBtn.addEventListener('click', startPatrol);
  guideBtn.addEventListener('click', startGuide);
  panel.querySelector('[data-grow="tidy"]').addEventListener('click', function () { if (ready('tidy')) tidy(null); });
  panel.querySelector('[data-grow="reset"]').addEventListener('click', function () { emit('restart'); reset(); });
  var seasonSel = panel.querySelector('[data-grow="season"]');
  seasonSel.addEventListener('change', function () {
    if (seasonSel.value === 'auto') { seasonPin = false; seasonT = 0; warned = 0; status.textContent = 'The seasons will change by themselves again, about every ten minutes.'; showChip(); return; }
    seasonPin = true;
    setSeason(SEASONS.map(function (x) { return x.id; }).indexOf(seasonSel.value));
  });
  var themeBtn = panel.querySelector('[data-grow="theme"]');
  var modeLabel = { auto: 'Light: follows my clock', day: 'Light: always day', night: 'Light: always night' };
  function paintMode() { themeBtn.textContent = T(modeLabel[clockMode]); themeBtn.setAttribute('data-en', modeLabel[clockMode]); }
  themeBtn.addEventListener('click', function () {
    clockMode = clockMode === 'auto' ? 'day' : clockMode === 'day' ? 'night' : 'auto';
    var sw = document.querySelector('.theme-switch');
    var want = clockMode === 'night' || (clockMode === 'auto' && clockNight());
    if (sw && isNight() !== want) sw.click();
    paintMode();
  });
  paintMode();
  window.addEventListener('ke-open', autoClock);

  /* ---------- the stage: Grow Mode is a screen of its own ---------- */
  var isOpen = false, opener = null;
  var others = function () { return Array.prototype.filter.call(document.body.children, function (n) { return n !== panel && n.tagName !== 'SCRIPT'; }); };
  function openStage() {
    if (isOpen) return;
    isOpen = true; opener = document.activeElement;
    var r = enter.getBoundingClientRect();
    panel.style.setProperty('--ox', (r.left + r.width / 2) + 'px');
    panel.style.setProperty('--oy', (r.top + r.height / 2) + 'px');
    panel.hidden = false; window.dispatchEvent(new Event("ke-open"));
    document.documentElement.classList.add('game-open');
    panel.getBoundingClientRect();
    if (!built) reset(); else if (Math.abs(scene.clientWidth / Math.max(200, scene.clientHeight) - builtAspect) / builtAspect > 0.35) rebuildKeep();
    panel.classList.add('open');
    others().forEach(function (n) { n.inert = true; });
    setTimeout(function () { if (isOpen) document.documentElement.classList.add('game-covered'); }, 1000);
    run();
    setTimeout(function () { var b = panel.querySelector('.stage-back'); if (b) b.focus({ preventScroll: true }); }, 60);
  }
  function closeStage() {
    if (!isOpen) return;
    isOpen = false;
    learn.hidden = true;
    panel.classList.remove('open');
    document.documentElement.classList.remove('game-covered');
    others().forEach(function (n) { n.inert = false; });
    setTimeout(function () {
      if (isOpen) return;
      panel.hidden = true;
      document.documentElement.classList.remove('game-open');
    }, 750);
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }
  // after turning the phone, draw the scene again in the new shape without losing what has been grown
  function rebuildKeep() {
    var keep = { l: landH, w: waterH, p: planted, c: cleaned, land: blockedBy('land'), water: blockedBy('water') };
    reset();
    landH = keep.l; waterH = keep.w; planted = keep.p; cleaned = keep.c;
    var n = Math.ceil(Math.min(slots.length, landH));
    for (var q = 0; q < n; q++) {
      var free = slots.filter(function (sl) { return !sl.tree; });
      if (!free.length) break;
      var sl = pick(free); growTree(sl); sl.age = 1; sizeTree(sl);
      if (q % 2) grass(sl.x, sl.y + 2, 0.7);
    }
    arrivals(LAND, landH); arrivals(WATER, waterH);
    var due = Math.ceil(LITTER * 2 * (1 - Math.min(1, waterH / RIVER_FULL)));
    while (litter.length > due) litter.pop().el.remove();
    var gd = Math.ceil(LANDLITTER * (1 - Math.min(1, landH / FOREST_FULL)));
    while (ground.length > gd) ground.pop().el.remove();
    paint();
    if (keep.land) standGroup('land');
    if (keep.water) standGroup('water');
  }
  var resizing;
  window.addEventListener('resize', function () {
    clearTimeout(resizing);
    resizing = setTimeout(function () {
      if (isOpen && built && Math.abs(scene.clientWidth / Math.max(200, scene.clientHeight) - builtAspect) / builtAspect > 0.35) rebuildKeep();
    }, 350);
  });

  // learn and act
  panel.querySelector('[data-grow="learn"]').addEventListener('click', function () {
    learn.hidden = false;
    var first = learn.querySelector('.learn-close'); if (first) first.focus({ preventScroll: true });
  });
  panel.querySelectorAll('[data-grow="learn-close"]').forEach(function (b) { b.addEventListener('click', function () { learn.hidden = true; panel.querySelector('[data-grow="learn"]').focus({ preventScroll: true }); }); });
  panel.querySelectorAll('[data-grow="exit"]').forEach(function (b) { b.addEventListener('click', closeStage); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !isOpen) return;
    if (!more.hidden) { toggleMore(false); return; }
    if (!learn.hidden) learn.hidden = true; else closeStage();
  });

  // the extra tools live in a small menu
  var more = panel.querySelector('.stage-more'), moreBtn = panel.querySelector('[data-grow="more"]'), liteBtn = panel.querySelector('[data-grow="lite"]');
  function toggleMore(on) { more.hidden = !on; moreBtn.setAttribute('aria-expanded', String(on)); }
  moreBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleMore(more.hidden); });
  panel.addEventListener('click', function (e) { if (!more.hidden && !e.target.closest('.stage-more')) toggleMore(false); });
  more.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); toggleMore(false); moreBtn.focus(); } });
  liteBtn.addEventListener('click', function () { setLite(!lite); liteBtn.setAttribute('aria-pressed', String(lite)); });
  liteBtn.setAttribute('aria-pressed', String(lite));
  document.documentElement.classList.toggle('game-lite', lite);

  window.keGrowCore = {
    spot: spot, BAND: BAND, depth: depth, atp: atp, rdy: RDY,
    svg: svg, panel: panel, ART: ART, add: add, at: at, person: person, worker: worker, marcher: marcher, rand: rand, pick: pick, flash: flash, hearts: hearts, T: T, V: V,
    say: say, setCam: function (x) { camX = x; }, isNight: isNight, still: function () { return still; }, lite: function () { return lite; },
    dims: function () { return { W: W, H: H, k: k }; }, on: function (n, f) { (handlers[n] = handlers[n] || []).push(f); },
    // what the town does to the river: its water gets dirtier, and rubbish arrives
    hurtRiver: function (d) { waterH = Math.max(0, waterH - d); },
    healRiver: function (d) { waterH = Math.min(RIVER_FULL, waterH + d); },
    riverLitter: function () { if (litter.length < 80) addLitter(rand(W * 0.1, W * 0.9), Math.floor(rand(0, 12))); },
    away: away, recovered: recovered, walked: walked, blockedBy: blockedBy, standGroup: standGroup, marcher: marcher, cleanRiver: function () { return ready('clean') ? clean(null) : null; }, repaint: function () { paint(); }
  };
  window.keGrow = {
    on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); },
    state: fullState, panel: panel, svg: svg, isOpen: function () { return isOpen; },
    say: say,
    refresh: function () { showChip(); }
  };

  box.hidden = false;
  enter.addEventListener('click', openStage);
})();
