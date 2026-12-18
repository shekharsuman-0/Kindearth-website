/* Grow Mode, the town. The camera pans from the forest to a town beside the same river.
   People live here, and what they do (litter, a sewage pipe, unkindness to strays, harsh pruning)
   reaches the river and the air. Volunteers can turn it around, slowly. Nothing is saved or sent. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, panel = core.panel, ART = core.ART, rand = core.rand, pick = core.pick, at = core.at, add = core.add, T = core.T;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var W = 800, H = 560, k = 1, view = 'forest', clock = 0;

  // everything that changes over time lives here, so it survives the scene being redrawn after a turn of the phone
  var S = { kind: 0, litter: [], crown: [1, 1, 1], trees: [.08, .52, .9], planted: 0, bins: 0, plant: 0, care: 0, until: { litter: 0, dump: 0, cruel: 0, prune: 0 } };
  var tent = null, lastThirst = 0, lastPlastic = 0, lastSmog = -1, folk = [], strays = [], trees = [], crew = null, shooer = null, guideEls = {}, nextDrop = 6, nextShoo = 35, nextPrune = 50, rests = {};
  var meter = panel.querySelector('[data-meter="town"]');

  var SAY = {
    arrive: 'The town beside the river. People live here, and what they do reaches the water. Help them be kind.',
    litter: ['Someone dropped litter on the street.', 'Another wrapper on the pavement. Tap it to clear it.', 'Litter on the street ends up in the river when it rains.'],
    throw: ['Rubbish tossed over the railing into the river.', 'That bottle is now floating downstream.'],
    shoo: 'Someone is shooing a stray away. Stand up for them: stray animals feel fear and thirst too.',
    bowl: 'A volunteer set down water. The strays are drinking.',
    prune: 'A crew is cutting a street tree back hard. Trees are shade and clean air for the whole street.',
    pruneStop: 'The crew has put the saws down. The tree will grow back, slowly.',
    litterStop: 'Guides are on the street with placards. People are picking up after themselves.',
    dumpStop: 'Volunteers are standing at the pipe. The flow is easing while they speak up.',
    cruelStop: 'Volunteers are standing with the strays. Nobody is shooing them for now.',
    nudge: 'You asked kindly, and they listened. Kindness is catching.',
    street: ['A volunteer is clearing the street.', 'Tidy street. The river will thank you.'],
    clear: 'The street is clear of litter right now. Keep it that way.',
    hint: 'Tap the litter, a stray, a tree, a person or the pipe. Or use the buttons below.',
    back: 'Back in the forest. The river runs on, and the town is just downstream.',
    build: ['Engineers are building the treatment plant, one stage at a time.', 'The plant is taking shape beside the pipe.', 'More tanks, more pipes. Cleaning sewage is slow, careful work.'],
    built: 'The treatment plant is finished. The water leaving the pipe is clean now.',
    bin: ['A new bin has gone up. A bin in the right place is half the battle.', 'Bins make it easy to do the right thing.'],
    tree: ['A street tree is planted. Shade, cooler air and a home for birds.', 'A young tree on the pavement. Keep it watered.'],
    vet: 'A vet camp has opened: vaccines, sterilisation and a check-up for the strays, and a collar to show they are looked after.',
    thirsty: 'A stray looks thirsty, especially in the heat. Tap it, or use Care for the strays.',
    plastic: 'A cow is nosing through plastic. Litter on the street is a danger to the animals, too.',
    waterPoint: 'The strays now have a water point of their own, and they use it.'
  };
  var PLACARDS = {
    litter: [['BIN IT,', 'DON\'T DROP IT'], ['KEEP OUR', 'STREETS CLEAN'], ['RIVERS ARE', 'NOT BINS'], ['PLEASE', 'USE THE BIN']],
    dump: [['NO SEWAGE', 'IN THE RIVER'], ['TREAT IT,', 'DON\'T DUMP IT'], ['CLEAN WATER', 'FOR ALL'], ['RIVERS ARE', 'ALIVE']],
    cruel: [['BE KIND', 'TO STRAYS'], ['THEY FEEL', 'FEAR TOO'], ['SHARE', 'THE STREET'], ['WATER IS', 'KINDNESS']],
    prune: [['PRUNE', 'WITH CARE'], ['TREES GIVE', 'US SHADE'], ['LET CITY', 'TREES BREATHE'], ['STOP HARSH', 'PRUNING']]
  };
  // the town only speaks while you are looking at it, so it never talks over the forest
  var say = function (t) { if (view !== 'town') return; core.say(typeof t === 'string' ? T(t) : T(pick(t))); };

  /* ---------- the drawings ---------- */
  var DROP = '<path class="thirst-drop" d="M0 -64 q-6 9 0 13 q6 -4 0 -13Z" fill="#4f9fd0"/>';
  var DOG = '<g class="stray-body"><ellipse cy="-14" rx="14" ry="7" fill="#c98d4e"/><g fill="#b3763a"><rect x="-10" y="-9" width="3.6" height="10" rx="1.5"/><rect x="-4" y="-8" width="3.6" height="8" rx="1.5"/><rect x="5" y="-8" width="3.6" height="8" rx="1.5"/><rect x="10" y="-9" width="3.6" height="10" rx="1.5"/></g>' +
    '<path class="tail-wag" d="M-12 -17 q-9 -8 -3 -15" stroke="#c98d4e" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="15" cy="-20" r="6.5" fill="#c98d4e"/><ellipse cx="21" cy="-18" rx="3.8" ry="2.8" fill="#e2b98a"/><ellipse cx="11" cy="-23" rx="2.4" ry="4.4" fill="#8a5a2c"/><circle cx="17.5" cy="-22" r="1.2" fill="#4a3728"/><circle class="collar" cx="9" cy="-17" r="3" fill="#3f9a5a"/></g>' + DROP;
  var CAT = '<g class="stray-body"><path class="tail-wag" d="M-9 -9 q-12 -2 -9 -14" stroke="#8d8d96" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cy="-10" rx="10" ry="6" fill="#8d8d96"/><g fill="#7a7a83"><rect x="-6" y="-6" width="3" height="7" rx="1.4"/><rect x="5" y="-6" width="3" height="7" rx="1.4"/></g><circle cx="11" cy="-15" r="5.4" fill="#8d8d96"/><path d="M7 -19 L8 -26 L12 -20Z M12 -20 L15 -26 L16 -18Z" fill="#8d8d96"/><circle cx="13" cy="-15.5" r="1.1" fill="#4a3728"/><circle class="collar" cx="7" cy="-12" r="2.5" fill="#3f9a5a"/></g>' + DROP;
  var COW = '<g class="stray-body"><ellipse cy="-30" rx="24" ry="12" fill="#fff"/><ellipse cx="-8" cy="-34" rx="7" ry="4.5" fill="#3b3b3f"/><ellipse cx="9" cy="-26" rx="6" ry="4" fill="#3b3b3f"/><g fill="#e8e0d4"><rect x="-17" y="-22" width="4.6" height="22" rx="1.8"/><rect x="-9" y="-21" width="4.6" height="21" rx="1.8"/><rect x="8" y="-21" width="4.6" height="21" rx="1.8"/><rect x="16" y="-22" width="4.6" height="22" rx="1.8"/></g>' +
    '<path class="tail-wag" d="M-23 -36 q-9 5 -6 20" stroke="#3b3b3f" stroke-width="2.4" fill="none"/><ellipse cx="27" cy="-32" rx="8.5" ry="7.4" fill="#fff"/><ellipse cx="32" cy="-28" rx="5" ry="3.6" fill="#f0b6a8"/><circle cx="26" cy="-35" r="1.3" fill="#4a3728"/><path d="M22 -39 L20 -44 M30 -39 L33 -44" stroke="#d8c7a5" stroke-width="2.4" stroke-linecap="round"/><circle class="collar" cx="20" cy="-30" r="3.6" fill="#3f9a5a"/></g>' + DROP;
  var BIN = function (over) { return '<g class="t-hit"><rect x="-9" y="-26" width="18" height="26" rx="2" fill="#4b7a52"/><rect x="-11" y="-29" width="22" height="5" rx="2" fill="#3b6342"/><rect x="-5" y="-18" width="10" height="2.4" fill="#dcebc8" opacity=".7"/>' + (over ? '<circle cx="-5" cy="-33" r="4" fill="#e9e5d2"/><circle cx="3" cy="-34" r="4.5" fill="#cf9a63"/><circle cx="8" cy="-31" r="3" fill="#c9d6e8"/>' : '') + '</g>'; };
  var TREE = function (i) { return '<g class="t-tree t-hit" data-i="' + i + '"><rect x="-14" y="-5" width="28" height="7" rx="2" fill="#8a6b4a"/><rect x="-3" y="-52" width="6" height="48" fill="#6b4b30"/><g class="crown"><circle cy="-66" r="26" fill="#5d7449"/><circle cx="-15" cy="-56" r="15" fill="#6e8a55"/><circle cx="16" cy="-58" r="16" fill="#52683f"/></g></g>'; };

  function building(b, i) {
    var w = b.w * k, h = b.h * k, cols = Math.max(2, Math.floor(w / (19 * k))), rows = Math.max(2, Math.floor((h - 34 * k) / (26 * k))), out = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      out += '<rect class="win' + (Math.random() < 0.6 ? ' on' : '') + '" x="' + (-w / 2 + (c + 0.5) * (w / cols) - 4 * k).toFixed(1) + '" y="' + (-h + 16 * k + r * 26 * k).toFixed(1) + '" width="' + 8 * k + '" height="' + 12 * k + '" rx="1.5"/>';
    }
    var extra = '';
    if (b.factory) {
      extra = '<rect x="' + (w * 0.18) + '" y="' + (-h - 62 * k) + '" width="' + 16 * k + '" height="' + 64 * k + '" fill="#8a7a6a"/>' +
        '<g id="t-smoke">' + [0, 1, 2].map(function (n) { return '<circle class="puff" style="animation-delay:-' + n * 2.4 + 's" cx="' + (w * 0.18 + 8 * k) + '" cy="' + (-h - 66 * k) + '" r="' + 11 * k + '"/>'; }).join('') + '</g>';
    }
    return '<g transform="translate(' + (W * b.f).toFixed(1) + ' ' + (H * 0.68).toFixed(1) + ')"><rect x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + h + '" fill="' + b.c + '"/>' +
      '<rect x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + 7 * k + '" fill="rgba(0,0,0,.16)"/>' + out +
      '<rect x="' + -6 * k + '" y="' + -20 * k + '" width="' + 12 * k + '" height="' + 20 * k + '" fill="#6b4b30"/>' + extra + '</g>';
  }
  var BUILDINGS = [{ f: .05, w: 84, h: 150, c: '#cdbfa8' }, { f: .16, w: 96, h: 200, c: '#b9a88f' }, { f: .28, w: 78, h: 118, c: '#d7c9b0' }, { f: .39, w: 110, h: 170, c: '#c2b196' },
    { f: .51, w: 96, h: 150, c: '#a89885', factory: true }, { f: .63, w: 100, h: 140, c: '#d2c4aa' }, { f: .74, w: 86, h: 190, c: '#b9a88f' }, { f: .85, w: 100, h: 128, c: '#cdbfa8' }, { f: .94, w: 80, h: 165, c: '#c2b196' }];

  var PIPE_X = function () { return W * 0.28 + 34 * k; };
  var LAMPS = [.12, .45, .78], BINS = [.2, .66], MORE_BINS = [.34, .8, .03, .58, .93, .28], MORE_TREES = [.2, .35, .66, .8, .96, .03, .43, .73];
  function addTreeEl(i) {
    var g = add('t-props', at(W * S.trees[i], H * 0.924, k, TREE(i)));
    var t = { el: g.querySelector('.t-tree'), crown: g.querySelector('.crown'), x: W * S.trees[i], i: i };
    trees[i] = t; setCrown(t);
  }
  function addBinEl(i) { add('t-props', at(W * MORE_BINS[i], H * 0.915, k, BIN(false))); }

  function buildTown() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k;
    var back = $('town-back'), mid = $('town-mid'), front = $('town-front');
    if (!back) return;
    folk = []; strays = []; trees = []; crew = null; shooer = null; guideEls = {};
    var rf = $('road-f');
    if (rf) rf.innerHTML = '<rect y="' + H * 0.93 + '" width="' + W + '" height="' + (H * 0.07 + 2) + '" fill="#6b6760"/><path d="M0 ' + H * 0.968 + ' H' + W + '" stroke="#d9d2c3" stroke-width="3" stroke-dasharray="26 22"/><rect y="' + H * 0.928 + '" width="' + W + '" height="3" fill="#8f8270"/>';
    var px = PIPE_X();
    back.innerHTML = '<path d="M0 ' + H * 0.63 + ' Q' + W * 0.5 + ' ' + H * 0.6 + ' ' + W + ' ' + H * 0.63 + ' V' + H * 0.8 + ' H0Z" fill="#b8a98f"/>' + BUILDINGS.map(building).join('') +
      '<g class="t-pipe t-hit"><rect x="' + (px - 6 * k) + '" y="' + H * 0.662 + '" width="' + 12 * k + '" height="' + H * 0.06 + '" fill="#7d7f80"/><rect x="' + (px - 9 * k) + '" y="' + H * 0.708 + '" width="' + 18 * k + '" height="' + 7 * k + '" rx="2" fill="#5d5f60"/><rect x="' + (px - 16 * k) + '" y="' + H * 0.62 + '" width="' + 32 * k + '" height="' + 50 * k + '" fill="transparent"/></g>';
    mid.innerHTML = '<g id="sew" class="t-pipe t-hit"><ellipse class="plume" cx="' + (px + 18 * k) + '" cy="' + H * 0.775 + '" rx="' + 52 * k + '" ry="' + 11 * k + '" fill="#6e4f2c"/><ellipse class="plume far" cx="' + (px + 110 * k) + '" cy="' + H * 0.79 + '" rx="' + 90 * k + '" ry="' + 13 * k + '" fill="#7a5b35"/>' +
      [0, 1, 2].map(function (n) { return '<circle class="drip" style="animation-delay:-' + n * 0.45 + 's" cx="' + px + '" cy="' + H * 0.722 + '" r="' + 3.4 * k + '"/>'; }).join('') + '</g>';
    var posts = '';
    for (var x = 8; x < W; x += 38 * k) posts += 'M' + x.toFixed(0) + ' ' + H * 0.836 + ' V' + H * 0.872;
    var props = '<rect y="' + H * 0.93 + '" width="' + W + '" height="' + (H * 0.07 + 2) + '" fill="#6b6760"/><path d="M0 ' + H * 0.968 + ' H' + W + '" stroke="#d9d2c3" stroke-width="3" stroke-dasharray="26 22"/>' +
      '<rect y="' + H * 0.872 + '" width="' + W + '" height="' + H * 0.06 + '" fill="#b9ab97"/><rect y="' + H * 0.928 + '" width="' + W + '" height="3" fill="#8f8270"/>' +
      '<path d="' + posts + ' M0 ' + H * 0.842 + ' H' + W + '" stroke="#5b4a3a" stroke-width="3" fill="none"/>' +
      LAMPS.map(function (f) { return '<g transform="translate(' + W * f + ' ' + H * 0.924 + ')"><rect x="-2" y="' + -92 * k + '" width="4" height="' + 92 * k + '" fill="#4a3728"/><path d="M0 ' + -92 * k + ' h' + 14 * k + '" stroke="#4a3728" stroke-width="3"/><circle class="lamp" cx="' + 14 * k + '" cy="' + -88 * k + '" r="' + 5 * k + '"/></g>'; }).join('') +
      BINS.map(function (f, i) { return at(W * f, H * 0.915, k, BIN(i === 1)); }).join('') +
      '';
    front.innerHTML = '<g id="t-props">' + props + '</g><g id="t-litter"></g><g id="t-strays"></g><g id="t-folk"></g><g id="t-guides"></g>';
    S.trees.forEach(function (f, i) { addTreeEl(i); });
    for (var b = 0; b < S.bins; b++) addBinEl(b);
    drawPlant(); drawWaterPoint();

    // street litter from before
    S.litter.forEach(function (l) { l.el = drawLitter(W * l.xf, H * l.yf, l.kind); });
    // people on the pavement, and the strays on the road
    var n = core.lite() ? 4 : 7;
    for (var i = 0; i < n; i++) newWalker(i, n);
    [['dog', DOG, 1, 0.6], ['cat', CAT, 0.9, 0.3], ['cow', COW, 1.1, 0.8]].forEach(function (a) {
      var s = { type: a[0], x: W * a[3] * rand(0.8, 1), y: H * rand(0.95, 0.985), dir: Math.random() < 0.5 ? 1 : -1, speed: a[0] === 'cow' ? 6 : a[0] === 'cat' ? 11 : 14, st: 'wander', t: rand(3, 8), s: k * a[2], bowl: null, thirst: rand(0, 0.4) };
      s.el = add('t-strays', '<rect x="-34" y="-62" width="76" height="66" fill="transparent"/>' + a[1], 't-stray t-hit');
      strays.push(s); placeStray(s); tagStray(s);
    });
    applyPan(true);
    showMeter();
  }

  /* ---------- people ---------- */
  function walkerMarkup() {
    return '<rect x="-24" y="-66" width="50" height="70" fill="transparent"/>' + core.person('') + '<g class="hi">' + at(15, -24, 0.55, ART[pick(['bottle', 'bag', 'can'])]) + '</g>';
  }
  function newWalker(i, n) {
    var w = { x: (i + 0.5) / n * W + rand(-20, 20), y: H * rand(0.894, 0.925), dir: Math.random() < 0.5 ? 1 : -1, speed: rand(16, 28), st: 'walk', t: 0, has: true };
    w.el = add('t-folk', walkerMarkup(), 't-walker t-hit');
    w.hi = w.el.querySelector('.hi');
    folk.push(w); placeFolk(w);
  }
  function placeFolk(w) { w.el.setAttribute('transform', 'translate(' + w.x.toFixed(1) + ' ' + w.y.toFixed(1) + ') scale(' + (w.dir * k * 0.95).toFixed(2) + ' ' + (k * 0.95).toFixed(2) + ')'); }
  function placeStray(s) { s.el.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') scale(' + (s.dir * s.s).toFixed(2) + ' ' + s.s + ')'); }

  /* ---------- litter on the street ---------- */
  function drawLitter(x, y, kindName) {
    return add('t-litter', at(x, y, k * 0.75, '<g class="sprout"><circle r="18" cy="-8" fill="transparent"/><g transform="rotate(' + Math.round(rand(-40, 40)) + ')">' + ART[kindName] + '</g></g>'), 't-litter-item t-hit');
  }
  function dropLitter(x, y) {
    if (S.litter.length >= 22) return;
    var kindName = pick(['bottle', 'bag', 'can']);
    S.litter.push({ xf: x / W, yf: y / H, kind: kindName, el: drawLitter(x, y, kindName) });
  }
  function takeLitter(l) {
    var i = S.litter.indexOf(l);
    if (i < 0) return false;
    S.litter.splice(i, 1);
    if (l.el) { l.el.classList.add('lifted-fade'); var el = l.el; setTimeout(function () { el.remove(); }, 700); }
    return true;
  }
  function crewMember(x, y, tool, ms) {
    var g = add('t-guides', '<g class="arrive">' + at(x, y, k, core.person(tool)) + '</g>');
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 900); }, ms || 3800);
  }
  function tidyStreet(item) {
    item = item || (S.litter.length ? pick(S.litter) : null);
    if (!item || !takeLitter(item)) { say(SAY.clear); return false; }
    S.kind = Math.min(100, S.kind + 0.8);
    crewMember(Math.max(24, W * item.xf - 28 * k), H * item.yf + 4, 'bag');
    core.hearts(W * item.xf, H * item.yf - 40);
    say(SAY.street);
    showMeter();
    return true;
  }

  /* ---------- what the town does to the river ---------- */
  function throwIntoRiver(w) {
    w.has = false; w.hi.style.display = 'none';
    var x = w.x + w.dir * 12 * k, y = w.y - 26 * k, tx = x + w.dir * rand(20, 50), ty = H * rand(0.77, 0.83);
    var g = add('fx', '<g style="--dx:' + (tx - x).toFixed(0) + 'px;--dy:' + (ty - y).toFixed(0) + 'px" class="toss">' + at(0, 0, 0.55, ART[pick(['bottle', 'bag', 'can'])]) + '</g>');
    g.setAttribute('transform', 'translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')');
    setTimeout(function () { g.remove(); core.riverLitter(); core.hurtRiver(0.35); }, 950);
    say(SAY.throw);
  }
  function guided() { return clock < S.until.litter; }
  function stepFolk(dt) {
    nextDrop -= dt;
    if (S.litter.length > 8 && clock - lastPlastic > 45) { lastPlastic = clock; say(SAY.plastic); }
    folk.forEach(function (w) {
      if (w.st === 'walk') {
        w.x += w.dir * w.speed * dt;
        if (w.x > W + 50) { w.x = -50; w.has = true; w.hi.style.display = ''; }
        if (w.x < -50) { w.x = W + 50; w.has = true; w.hi.style.display = ''; }
      } else {
        w.t -= dt;
        if (w.t <= 0) {
          if (w.st === 'drop') { w.has = false; w.hi.style.display = 'none'; dropLitter(w.x + w.dir * 20 * k, Math.min(H * 0.96, w.y + 4)); say(SAY.litter); }
          else if (w.st === 'throw') throwIntoRiver(w);
          w.st = 'walk';
        }
      }
      placeFolk(w);
    });
    if (nextDrop > 0) return;
    nextDrop = rand(6, 11) * (1 + S.kind / 35);
    var who = folk.filter(function (w) { return w.has && w.st === 'walk' && w.x > 40 && w.x < W - 40; });
    if (!who.length) return;
    var w = pick(who);
    if (guided() || Math.random() < S.kind / 140 + S.bins * 0.07) {
      // someone remembers the bin
      w.has = false; w.hi.style.display = 'none'; S.kind = Math.min(100, S.kind + 0.4); core.hearts(w.x, w.y - 50); showMeter();
    } else if (w.y < H * 0.925 && Math.random() < 0.45) { w.st = 'throw'; w.t = 0.9; }
    else { w.st = 'drop'; w.t = 0.9; }
  }

  /* ---------- the strays, and the people who are unkind to them ---------- */
  function shooPerson(x, y) {
    return '<rect x="-24" y="-66" width="50" height="70" fill="transparent"/>' + core.person('') + '<path class="stick" d="M8 -30 L34 -26" stroke="#4A3728" stroke-width="3" stroke-linecap="round"/>';
  }
  var hot = function () { var c = panel.querySelector('.season-chip'); return c && c.getAttribute('data-season') === 'summer'; };
  function tagStray(s) {
    s.el.classList.toggle('thirsty', s.thirst > 0.75);
    s.el.classList.toggle('collared', S.care >= 15);
  }
  function stepStrays(dt) {
    var wp = S.care >= 60 ? W * 0.36 : -1;
    strays.forEach(function (s) {
      s.thirst = Math.min(1, s.thirst + dt * 0.012 * (hot() ? 1.6 : 1) * (1 - S.care / 150));
      if (wp > 0 && Math.abs(s.x - wp) < 46 * k && s.thirst > 0.3) s.thirst = 0;
      if (s.thirst > 0.75 && clock - lastThirst > 40) { lastThirst = clock; say(SAY.thirsty); }
      tagStray(s);
      s.t -= dt;
      if (s.st === 'wander') {
        s.x += s.dir * s.speed * dt * (s.pause ? 0 : 1) * (s.thirst > 0.75 ? 0.5 : 1);
        if (s.t <= 0) { s.pause = !s.pause; s.t = s.pause ? rand(3, 7) : rand(4, 9); if (!s.pause && Math.random() < 0.4) s.dir *= -1; }
        if (s.x < 40) s.dir = 1; if (s.x > W - 40) s.dir = -1;
      } else if (s.st === 'flee') {
        s.x += s.dir * 70 * dt;
        if (s.t <= 0 || s.x < 20 || s.x > W - 20) { s.st = 'wander'; s.pause = false; s.t = rand(4, 8); s.el.classList.remove('scared'); s.dir = s.x < W / 2 ? 1 : -1; }
      } else if (s.st === 'drink') {
        if (s.t <= 0) { s.st = 'wander'; s.t = rand(4, 8); if (s.bowl) { s.bowl.remove(); s.bowl = null; } }
      }
      s.x = Math.max(16, Math.min(W - 16, s.x));
      placeStray(s);
    });
    nextShoo -= dt;
    if (shooer) {
      var sh = shooer;
      if (clock < S.until.cruel && sh.st !== 'go') { sh.st = 'go'; sh.dir = sh.x < W / 2 ? -1 : 1; sh.el.querySelector('.stick').style.display = 'none'; }
      if (sh.st === 'come') {
        sh.x += sh.dir * 34 * dt;
        if (Math.abs(sh.x - sh.target.x) < 46 * k) { sh.st = 'wave'; sh.t = 1.3; }
      } else if (sh.st === 'wave') {
        sh.t -= dt;
        if (sh.t <= 0) {
          var a = sh.target; a.st = 'flee'; a.t = 5; a.dir = a.x < sh.x ? -1 : 1; a.el.classList.add('scared');
          core.flash('fx', at(a.x, a.y - 56 * k, k, '<text text-anchor="middle" font-size="22" font-weight="800" fill="#c9552b">!</text>'), 'rise-in', 1600);
          sh.st = 'go'; sh.dir = sh.x < W / 2 ? -1 : 1; say(SAY.shoo);
        }
      } else {
        sh.x += sh.dir * 40 * dt;
        if (sh.x < -60 || sh.x > W + 60) { sh.el.remove(); shooer = null; return; }
      }
      sh.el.setAttribute('transform', 'translate(' + sh.x.toFixed(1) + ' ' + sh.y.toFixed(1) + ') scale(' + (sh.dir * k * 0.95).toFixed(2) + ' ' + (k * 0.95).toFixed(2) + ')');
    } else if (nextShoo <= 0 && !core.still()) {
      nextShoo = rand(35, 60) * (1 + S.kind / 25 + S.care / 30);
      if (clock < S.until.cruel || Math.random() < (S.kind + S.care) / 150) { careForStrays(true); return; }
      var calm = strays.filter(function (s) { return s.st === 'wander' && s.x > 60 && s.x < W - 60; });
      if (!calm.length) return;
      var t = pick(calm), left = t.x > W / 2;
      var sx = left ? t.x + 200 * k : t.x - 200 * k;
      shooer = { x: Math.max(-40, Math.min(W + 40, sx)), y: t.y - 4, dir: left ? -1 : 1, st: 'come', target: t, t: 0 };
      shooer.el = add('t-folk', shooPerson(), 't-walker t-hit');
    }
  }
  // a volunteer sets down water; the strays come to drink
  function careForStrays(quiet) {
    var s = strays.slice().sort(function (a, b) { return b.thirst - a.thirst; })[0];
    if (!s) return false;
    s.thirst = 0; s.st = 'drink'; s.t = 7; s.pause = true;
    var bx = s.x + s.dir * 34 * k;
    crewMember(Math.max(24, bx + s.dir * 30 * k), s.y + 2, 'bowl', 6000);
    s.bowl = add('t-strays', at(bx, s.y + 3, k, '<ellipse rx="11" ry="4" fill="#B5623F"/><ellipse cy="-1" rx="8.5" ry="2.6" fill="#8fcbcd"/>'));
    core.hearts(s.x, s.y - 40 * k);
    S.kind = Math.min(100, S.kind + 1);
    say(SAY.bowl); showMeter();
    return true;
  }

  /* ---------- the street trees, and the crews who cut them back too hard ---------- */
  function setCrown(t) { t.crown.style.transformBox = 'fill-box'; t.crown.style.transformOrigin = '50% 100%'; t.crown.style.transform = 'scale(' + (0.3 + 0.7 * S.crown[t.i]).toFixed(3) + ')'; }
  function stepTrees(dt) {
    trees.forEach(function (t) {
      var regrow = (0.004 + S.kind * 0.0002) * dt * (clock < S.until.prune ? 3 : 1);
      if (crew && crew.tree === t && crew.st === 'cut') return;
      if (S.crown[t.i] < 1) { S.crown[t.i] = Math.min(1, S.crown[t.i] + regrow); setCrown(t); }
    });
    nextPrune -= dt;
    if (crew) {
      var c = crew;
      if (clock < S.until.prune && c.st !== 'go') { c.st = 'go'; c.dir = c.x < W / 2 ? -1 : 1; say(SAY.pruneStop); }
      if (c.st === 'come') {
        c.x += c.dir * 30 * dt;
        if (Math.abs(c.x - c.tree.x) < 40 * k) { c.st = 'cut'; c.t = 7; say(SAY.prune); }
      } else if (c.st === 'cut') {
        c.t -= dt;
        S.crown[c.tree.i] = Math.max(0, S.crown[c.tree.i] - dt * 0.1); setCrown(c.tree);
        if (Math.random() < dt * 3) core.flash('fx', at(c.tree.x + rand(-22, 22) * k, H * 0.8, k, '<g class="rise-in"><ellipse rx="6" ry="3" fill="#6e8a55"/></g>'), '', 900);
        if (c.t <= 0) { c.st = 'go'; c.dir = c.x < W / 2 ? -1 : 1; }
      } else {
        c.x += c.dir * 38 * dt;
        if (c.x < -60 || c.x > W + 60) { c.el.remove(); crew = null; return; }
      }
      c.el.setAttribute('transform', 'translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') scale(' + (c.dir * k * 0.95).toFixed(2) + ' ' + (k * 0.95).toFixed(2) + ')');
    } else if (nextPrune <= 0 && !core.still()) {
      nextPrune = rand(50, 80) * (1 + S.kind / 40);
      if (clock < S.until.prune) return;
      var full = trees.filter(function (t) { return S.crown[t.i] > 0.8; });
      if (!full.length) return;
      var tr = pick(full), left = tr.x > W / 2;
      crew = { x: left ? tr.x + 240 * k : tr.x - 240 * k, y: H * 0.915, dir: left ? -1 : 1, st: 'come', tree: tr, t: 0 };
      crew.el = add('t-folk', '<rect x="-24" y="-66" width="50" height="70" fill="transparent"/>' + core.worker('saw'), 't-crew t-hit');
    }
  }

  /* ---------- the sewage pipe ---------- */
  function stepSewage(dt) {
    var base = Math.max(0.25, 1 - S.kind / 130) * (1 - S.plant / 100 * 0.93), flow = clock < S.until.dump ? Math.min(base, 0.2) : base;
    var sew = $('sew');
    if (sew) { sew.style.opacity = (0.25 + 0.75 * flow).toFixed(2); sew.classList.toggle('treated', S.plant >= 100); }
    core.hurtRiver(0.02 * flow * dt);
    // the town's air: smoke and fumes ease as trees are planted, the plant is built and people grow kinder
    var clean = Math.min(1, S.planted * 0.09 + S.plant / 100 * 0.35 + S.kind / 100 * 0.25 + S.bins * 0.02);
    var smog = 0.22 * (1 - clean);
    window.keTownSmog = smog;
    var sm = $('t-smoke'); if (sm) sm.style.opacity = (1 - clean * 0.85).toFixed(2);
    if (Math.abs(smog - lastSmog) > 0.004) { lastSmog = smog; core.repaint(); }
  }

  /* ---------- real fixes: the plant, bins, street trees, the vet camp ---------- */
  function drawPlant() {
    var back = $('town-back'), old = $('t-plant');
    if (!back) return;
    if (old) old.remove();
    var p = S.plant / 100;
    if (p <= 0) return;
    var w = 112 * k, h = 42 * k, done = p >= 1;
    back.insertAdjacentHTML('beforeend', '<g id="t-plant" class="' + (done ? 'done' : 'building') + '" transform="translate(' + (PIPE_X() + 18 * k).toFixed(1) + ' ' + (H * 0.715).toFixed(1) + ')">' +
      '<g style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(' + (0.15 + 0.85 * p).toFixed(3) + ')"><rect width="' + w + '" height="' + h + '" y="' + -h + '" fill="#cfd8d6"/><rect width="' + w + '" height="' + 7 * k + '" y="' + (-h - 6 * k) + '" fill="' + (done ? '#4b7a52' : '#8a9894') + '"/>' +
      '<circle cx="' + 30 * k + '" cy="' + -h + '" r="' + 15 * k + '" fill="#e4ecea" stroke="#9aa8a5" stroke-width="2"/><circle cx="' + 76 * k + '" cy="' + -h + '" r="' + 15 * k + '" fill="#e4ecea" stroke="#9aa8a5" stroke-width="2"/>' +
      '<rect x="' + 12 * k + '" y="' + -14 * k + '" width="' + 14 * k + '" height="' + 14 * k + '" fill="#8fb8c0"/></g>' +
      (done ? '' : '<path d="M0 ' + -h + ' L' + w + ' 0 M' + w + ' ' + -h + ' L0 0" stroke="#b5623f" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/>') + '</g>');
  }
  var waterPointDrawn = false;
  function drawWaterPoint() {
    waterPointDrawn = false;
    if (S.care < 60 || !$('t-props')) return;
    waterPointDrawn = true;
    add('t-props', at(W * 0.36, H * 0.92, k, '<rect x="-12" y="-9" width="24" height="9" rx="2" fill="#8a6b4a"/><ellipse cy="-9" rx="13" ry="3.6" fill="#8fcbcd"/>'));
  }
  function buildPlant(b) {
    if (!rest(b, 'plant')) return;
    if (S.plant >= 100) { say(SAY.built); return; }
    S.plant = Math.min(100, S.plant + 12);
    S.kind = Math.min(100, S.kind + 0.5);
    drawPlant();
    crewMember(PIPE_X() + 70 * k, H * 0.9, 'spade');
    say(S.plant >= 100 ? SAY.built : SAY.build); showMeter();
  }
  function putUpBin(b) {
    if (!rest(b, 'bins')) return;
    if (S.bins >= MORE_BINS.length) { say('There are bins all along the street now.'); return; }
    var x = W * MORE_BINS[S.bins];
    addBinEl(S.bins); S.bins++;
    crewMember(Math.max(24, x - 30 * k), H * 0.9, 'bag');
    S.kind = Math.min(100, S.kind + 0.5);
    say(SAY.bin); showMeter();
  }
  function plantStreetTree(b) {
    if (!rest(b, 'tree')) return;
    if (S.planted >= MORE_TREES.length) { say('The street is lined with trees now. Keep them watered and let them grow.'); return; }
    var f = MORE_TREES[S.planted];
    S.trees.push(f); S.crown.push(0); S.planted++;
    addTreeEl(S.trees.length - 1);
    crewMember(Math.max(24, W * f - 30 * k), H * 0.93, 'spade');
    core.hearts(W * f, H * 0.8);
    S.kind = Math.min(100, S.kind + 1);
    say(SAY.tree); showMeter();
  }
  function vetCamp(b) {
    if (!rest(b, 'vet')) return;
    var s = strays[0] || { x: W * 0.5, y: H * 0.96 }, was = S.care;
    if (tent) tent.remove();
    tent = add('t-guides', '<g class="arrive">' + at(s.x, s.y + 2, k, '<path d="M-34 0 L0 -50 L34 0Z" fill="#f5efe6" stroke="#3f9a5a" stroke-width="2.5"/><rect x="-9" y="-26" width="18" height="4.4" fill="#3f9a5a"/><rect x="-2.2" y="-33" width="4.4" height="18" fill="#3f9a5a"/>') + '</g>');
    var mine = tent; setTimeout(function () { mine.remove(); if (tent === mine) tent = null; }, 14000);
    crewMember(Math.max(24, s.x - 56 * k), s.y + 4, 'bag', 12000);
    crewMember(Math.min(W - 24, s.x + 56 * k), s.y + 6, 'bowl', 12000);
    strays.forEach(function (a) { a.thirst = 0; });
    S.care = Math.min(100, S.care + 15);
    S.kind = Math.min(100, S.kind + 2);
    core.hearts(s.x, s.y - 50 * k);
    if (was < 60 && S.care >= 60) { drawWaterPoint(); say(SAY.waterPoint); } else say(SAY.vet);
    showMeter();
  }

  /* ---------- standing up ---------- */
  var BUTTONS = {};
  function stand(name, label, spots, sayKey) {
    var was = clock < S.until[name];
    S.until[name] = clock + 60;
    S.kind = Math.min(100, S.kind + (was ? 0.5 : 3));
    if (!guideEls[name] && !core.still()) {
      var cast = PLACARDS[name].slice().sort(function () { return Math.random() - 0.5; });
      guideEls[name] = add('t-guides', '<g class="arrive">' + spots().map(function (p, i) {
        return '<g class="held" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's">' + at(p[0], p[1], k, core.marcher(cast[i % cast.length])) + '</g>';
      }).join('') + '</g>');
    }
    say(SAY[sayKey]); showMeter();
  }
  var SPOTS = {
    litter: function () { return [[W * 0.1, H * 0.96], [W * 0.9, H * 0.945]]; },
    dump: function () { var x = PIPE_X(); return [[x - 70 * k, H * 0.9], [x + 70 * k, H * 0.9]]; },
    cruel: function () { var s = strays[0] ? strays[0].x : W * 0.5; return [[Math.max(40, s - 60 * k), H * 0.97], [Math.min(W - 40, s + 70 * k), H * 0.95]]; },
    prune: function () { var t = trees[1] ? trees[1].x : W * 0.5; return [[t - 60 * k, H * 0.94], [t + 60 * k, H * 0.935]]; }
  };
  function stepGuides() {
    Object.keys(S.until).forEach(function (name) {
      var el = guideEls[name], left = Math.max(0, Math.ceil(S.until[name] - clock)), b = BUTTONS[name];
      if (b && b.left !== left) {
        b.left = left;
        b.el.setAttribute('aria-pressed', String(left > 0));
        b.el.textContent = left > 0 ? T(b.on) + ' · ' + left + 's' : T(b.off);
      }
      if (!left && el) { el.firstChild.setAttribute('class', 'leave'); setTimeout(function () { el.remove(); }, 1000); guideEls[name] = null; }
    });
  }

  function showMeter() {
    if (!meter) return;
    meter.querySelector('b').textContent = Math.round(S.kind) + '% ' + T('kind');
    meter.querySelector('i').style.width = S.kind + '%';
  }

  /* ---------- the camera ---------- */
  function applyPan(instant) {
    if (!$('fgb')) return;
    var town = view === 'town';
    if (instant) svg.classList.add('no-pan');
    [$('fgb'), $('fgf'), $('traffic')].forEach(function (g) { if (g) g.style.transform = 'translateX(' + (town ? -W : 0) + 'px)'; });
    ['town-back', 'town-mid', 'town-front'].forEach(function (id) { $(id).style.transform = 'translateX(' + (town ? 0 : W * 0.9) + 'px)'; });
    if (instant) { svg.getBoundingClientRect(); svg.classList.remove('no-pan'); }
  }
  function setView(v) {
    if (v === view) return;
    view = v;
    var town = v === 'town';
    panel.classList.toggle('view-town', town);
    svg.classList.toggle('view-town', town);
    svg.setAttribute('aria-label', town ? 'A town beside the river. People drop litter, a sewage pipe runs into the water, strays are shooed away and street trees are cut back too hard. Volunteers can turn it around, slowly.' : 'A damaged forest and river under smoky air. Volunteers plant trees, clean the water and stand up to bulldozers, sand miners and poachers, and nature slowly recovers.');
    applyPan(false);
    core.say(T(town ? SAY.arrive : SAY.back));
    var tab = panel.querySelector(town ? '[data-grow="pan-forest"]' : '[data-grow="pan-town"]');
    setTimeout(function () { if (tab) tab.focus({ preventScroll: true }); }, 1900);
  }
  panel.querySelectorAll('[data-grow="pan-town"]').forEach(function (b) { b.addEventListener('click', function () { setView('town'); }); });
  panel.querySelectorAll('[data-grow="pan-forest"]').forEach(function (b) { b.addEventListener('click', function () { setView('forest'); }); });

  /* ---------- buttons and taps ---------- */
  function rest(b, name) {
    if (rests[name] && Date.now() < rests[name]) return false;
    rests[name] = Date.now() + 5000;
    b.setAttribute('aria-disabled', 'true'); b.classList.add('resting');
    setTimeout(function () { b.removeAttribute('aria-disabled'); b.classList.remove('resting'); }, 5000);
    return true;
  }
  var ACTIONS = {
    street: function (b) { if (rest(b, 'street')) tidyStreet(null); },
    river: function () {
      var x = core.cleanRiver();
      if (x == null) return;
      // a volunteer with a net at the railing, reaching for the litter, and the boat comes out too
      crewMember(Math.max(24, Math.min(W - 24, x)), H * 0.9, 'net');
    },
    care: function (b) { if (rest(b, 'care')) careForStrays(false); },
    litter: function () { stand('litter', 'Stop littering', SPOTS.litter, 'litterStop'); },
    dump: function () { stand('dump', 'Stop dumping', SPOTS.dump, 'dumpStop'); },
    cruel: function () { stand('cruel', 'Stop cruelty', SPOTS.cruel, 'cruelStop'); },
    prune: function () { stand('prune', 'Stop harsh pruning', SPOTS.prune, 'pruneStop'); },
    plant: buildPlant, bins: putUpBin, tree: plantStreetTree, vet: vetCamp
  };
  var LABELS = { litter: ['Stop littering', 'Guides on'], dump: ['Stop dumping in the river', 'Volunteers at the pipe'], cruel: ['Stop cruelty to animals', 'Standing with strays'], prune: ['Stop harsh pruning', 'Protecting trees'] };
  panel.querySelectorAll('[data-town]').forEach(function (b) {
    var name = b.getAttribute('data-town');
    if (LABELS[name]) BUTTONS[name] = { el: b, off: LABELS[name][0], on: LABELS[name][1], left: -1 };
    b.addEventListener('click', function () { if (ACTIONS[name]) ACTIONS[name](b); });
  });

  function click(e) {
    var t = e.target;
    var lit = t.closest('.t-litter-item');
    if (lit) { var item = S.litter.filter(function (l) { return l.el === lit; })[0]; return void (rest(panel.querySelector('[data-town="street"]'), 'street') && tidyStreet(item)); }
    var st = t.closest('.t-stray');
    if (st) { var s = strays.filter(function (a) { return a.el === st; })[0]; if (s) { core.hearts(s.x, s.y - 40 * k); say('The ' + s.type + ' loves the kindness.'); if (s.st === 'wander') { s.st = 'drink'; s.t = 4; s.pause = true; } } return; }
    if (t.closest('.t-pipe')) return ACTIONS.dump();
    if (t.closest('.t-crew')) return ACTIONS.prune();
    if (t.closest('.t-tree')) { var tr = trees.filter(function (q) { return q.el === t.closest('.t-tree'); })[0]; if (tr) { S.crown[tr.i] = Math.min(1, S.crown[tr.i] + 0.15); setCrown(tr); core.hearts(tr.x, H * 0.8); say('Trees need shade, water and a gentle hand.'); } return; }
    var wk = t.closest('.t-walker');
    if (wk) {
      var w = folk.filter(function (q) { return q.el === wk; })[0];
      if (w && w.has) { w.has = false; w.hi.style.display = 'none'; w.st = 'walk'; S.kind = Math.min(100, S.kind + 0.6); core.hearts(w.x, w.y - 50); say(SAY.nudge); showMeter(); }
      else if (shooer && shooer.el === wk) ACTIONS.cruel();
      return;
    }
    say(SAY.hint);
  }

  // Learn & act opens on the town topic while you are looking at the town
  var learnBtn = panel.querySelector('[data-grow="learn"]');
  if (learnBtn) learnBtn.addEventListener('click', function () {
    var d = panel.querySelector('#learn-town');
    if (d) { d.open = view === 'town'; if (view === 'town') setTimeout(function () { d.scrollIntoView({ block: 'nearest' }); }, 50); }
  });

  window.keTown = { active: function () { return view === 'town'; }, click: click, view: function () { return view; }, setView: setView };

  core.on('built', buildTown);
  core.on('restart', function () { S.kind = 0; S.litter = []; S.crown = [1, 1, 1]; S.trees = [.08, .52, .9]; S.planted = 0; S.bins = 0; S.plant = 0; S.care = 0; window.keTownSmog = 0; lastSmog = -1; S.until = { litter: 0, dump: 0, cruel: 0, prune: 0 }; view = 'forest'; panel.classList.remove('view-town'); svg.classList.remove('view-town'); clock = 0; });
  core.on('frame', function (dt) {
    if (!$('town-front')) return;
    clock += dt;
    S.kind = Math.max(0, S.kind - 0.004 * dt);
    if (!core.still()) { stepFolk(dt); stepStrays(dt); }
    stepTrees(dt); stepSewage(dt); stepGuides();
    if (Math.floor(clock) !== Math.floor(clock - dt)) showMeter();
  });
})();
