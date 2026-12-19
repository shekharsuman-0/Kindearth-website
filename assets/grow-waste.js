/* Grow Mode: where the town's rubbish goes.
   The garbage van empties the bins and drives out of town to a waste site on the river bank, far from the sand mine, on the right of the forest.
   With no plant, the rubbish is tipped in an open dump and washes into the river. Building a recycling plant closes the dump:
   paper, plastic and metal are sorted and baled, food waste becomes compost. A floating barrier also catches rubbish in the river. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, panel = core.panel, T = core.T, B = core.BAND, dp = core.depth, rand = core.rand;
  var W = 800, H = 560, k = 1, clock = 0, leakT = 6, trapT = 25;
  var Z = { dump: 1, plant: 0, trap: 0, delivered: 0, up: 0 };
  var rests = {};
  var SX = 0.8; // the waste site is on the far right of the forest bank, well away from the sand mine
  var siteX = function () { return W + W * SX; };
  var inForest = function () { return window.keTown && window.keTown.view() === 'forest'; };
  var say = function (t) { core.say(T(t)); };
  var sayF = function (t) { if (inForest()) say(t); };
  var SAY = {
    dump: 'The town\'s rubbish has nowhere to go. It is tipped in an open dump on the river bank, and rain and wind wash it into the water.',
    leak: ['Rubbish from the open dump keeps washing into the river.', 'Plastic from the dump drifts downstream. Rivers carry what we throw away.'],
    build: ['Workers are building a recycling plant on the river bank, away from the mine and the town: sorting, baling and composting in one place.', 'The plant takes shape: a sorting shed, a conveyor, and bays for paper, plastic and metal.', 'More walls, belts and bays. A plant like this takes time to build.'],
    done: 'The recycling plant is running. The garbage van now brings the rubbish here: paper, plastic and metal are sorted and sent for recycling, and food waste becomes compost. The open dump is closed.',
    already: 'The recycling plant has every upgrade it can have. Keep the bins in use and the van coming.',
    up: ['A second sorting line is added. More rubbish is sorted, and less of it is wasted.', 'Solar panels go on the roof, so the plant runs on clean power.', 'A compost yard and a repair shop for old goods: almost nothing leaves this plant as waste.'],
    trap: 'A floating barrier now crosses the river. It catches rubbish before it drifts downstream, and volunteers lift it out.',
    trapAlready: 'The barrier is already in the river. Volunteers empty it from time to time.',
    trapEmpty: 'Volunteers lift the rubbish caught by the barrier out of the river and send it to be sorted.',
    tipDump: 'The van tips the town\'s rubbish at the open dump. With no plant to handle it, the pile grows, and the river pays the price.',
    tipPlant: 'The van tips the town\'s rubbish at the recycling plant. It is sorted: paper, plastic and metal for recycling, food waste for compost.'
  };
  var acts = {};

  /* ---------- drawing ---------- */
  function put(html, yf, cls) {
    var g = core.add('traffic', html, 'wsite ' + (cls || ''));
    g.__y = H * yf; return g;
  }
  function stage(p, min, html) { return p >= min ? '<g class="pl-st">' + html + '</g>' : ''; }
  function drawDump() {
    var lv = Z.dump; if (lv <= 0 || Z.plant >= 100) return;
    var y = H * 0.752, s = k * dp(y) * 1.5, x = siteX() - 10 * s;
    var g = put('<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')">' +
      '<path d="M-' + (30 + lv * 14) + ' 0 Q-' + (16 + lv * 8) + ' -' + (18 + lv * 12) + ' 0 -' + (22 + lv * 14) + ' Q' + (18 + lv * 8) + ' -' + (16 + lv * 10) + ' ' + (32 + lv * 14) + ' 0Z" fill="#6e6354"/>' +
      '<g>' + [[-22, -8, '#8fb8c0'], [-8, -16, '#b5623f'], [8, -10, '#e0b84e'], [-14, -22, '#cfd8d6'], [14, -20, '#8fb8c0'], [26, -6, '#b5623f'], [0, -28, '#e9a3b4']].slice(0, 3 + lv * 2).map(function (c) { return '<rect x="' + c[0] + '" y="' + c[1] + '" width="9" height="6" rx="1.5" fill="' + c[2] + '" transform="rotate(' + (c[0] * 3) + ' ' + c[0] + ' ' + c[1] + ')"/>'; }).join('') + '</g>' +
      '<g class="leak">' + [0, 1, 2].map(function (n) { return '<circle class="drip" style="fill:#7a7468;animation-delay:-' + n * 0.3 + 's" cx="' + (34 + lv * 12) + '" cy="-2" r="3"/>'; }).join('') + '</g></g>', 0.752, 'dump');
    // the dirty runoff on the water just below it
    put('<ellipse class="plume" cx="' + (x + (40 + lv * 12) * s).toFixed(1) + '" cy="' + (H * 0.815).toFixed(1) + '" rx="' + (46 + lv * 12) * s + '" ry="' + 7 * s + '" fill="#6e4f2c"/>', 0.8, 'dump');
  }
  function drawPlant() {
    var p = Z.plant / 100; if (p <= 0) return;
    var y = H * 0.752, s = k * dp(y) * 1.8, x = siteX(), done = p >= 1;
    var bales = Math.min(8, 3 + Math.floor(Z.delivered * 0.8)), cols = ['#8fb8c0', '#d2b98a', '#a8aeb0'];
    put('<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')">' +
      '<rect x="-84" y="-4" width="168" height="7" fill="#9a8f7d"/>' +
      stage(p, 0.17, '<path d="M-84 -4 V-22 M-60 -4 V-22 M60 -4 V-22 M84 -4 V-22 M-84 -18 H-60 M60 -18 H84" stroke="#6b5a41" stroke-width="2.4" fill="none"/>') +
      stage(p, 0.34, '<rect x="-56" y="-58" width="112" height="54" fill="#cfd8d6"/><path d="M-62 -58 L0 -76 L62 -58Z" fill="#6b8f5a"/><rect x="-14" y="-34" width="28" height="30" fill="#4a5560"/><rect x="-46" y="-46" width="14" height="12" fill="#8fb8c0"/><rect x="32" y="-46" width="14" height="12" fill="#8fb8c0"/>') +
      stage(p, 0.5, '<path class="beltbg" d="M-30 -8 L24 -40" stroke="#4a5560" stroke-width="6" stroke-linecap="round"/><path class="beltdash" d="M-30 -8 L24 -40" stroke="#b0b8bb" stroke-width="2" stroke-dasharray="7 7" fill="none"/>') +
      stage(p, 0.67, '<g>' + Array.apply(null, Array(bales)).map(function (_, i) { return '<rect x="' + (58 + (i % 4) * 7) + '" y="' + (-12 - Math.floor(i / 4) * 11) + '" width="8" height="10" fill="' + cols[i % 3] + '" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>'; }).join('') + '</g>') +
      stage(p, 0.84, '<path d="M-82 -4 Q-70 -22 -56 -4Z" fill="#5f7d55"/><path d="M-78 -4 Q-68 -16 -58 -4Z" fill="#6f9158"/>') +
      stage(p, 1, '<rect x="-48" y="-82" width="30" height="8" fill="#2c4a63" transform="skewX(-18)"/><rect x="-10" y="-82" width="30" height="8" fill="#2c4a63" transform="skewX(-18)"/><rect x="-36" y="-102" width="72" height="20" rx="3" fill="#fff" stroke="#3f8a52" stroke-width="2.4"/><circle cx="-24" cy="-92" r="6" fill="#3f8a52"/><text x="8" y="-88" text-anchor="middle" textLength="46" lengthAdjust="spacingAndGlyphs" font-size="9" font-weight="800" font-family="sans-serif" fill="#3f8a52">RECYCLING</text>') +
      (Z.up >= 1 ? '<path class="beltbg" d="M-44 -10 L-10 -30" stroke="#4a5560" stroke-width="5" stroke-linecap="round"/><path class="beltdash" d="M-44 -10 L-10 -30" stroke="#b0b8bb" stroke-width="2" stroke-dasharray="7 7" fill="none"/>' : '') +
      (Z.up >= 2 ? '<rect x="-50" y="-70" width="24" height="6" fill="#2c4a63" transform="skewX(-18)"/><rect x="-20" y="-70" width="24" height="6" fill="#2c4a63" transform="skewX(-18)"/><rect x="10" y="-70" width="24" height="6" fill="#2c4a63" transform="skewX(-18)"/>' : '') +
      (Z.up >= 3 ? '<path d="M-84 -4 Q-72 -26 -58 -4Z" fill="#4d6b45"/><rect x="84" y="-26" width="20" height="22" fill="#cfd8d6"/><path d="M82 -26 L94 -34 L106 -26Z" fill="#6b8f5a"/>' : '') +
      '</g>', 0.752, 'plant');
  }
  function drawTrap() {
    if (!Z.trap) return;
    var x = W + W * 0.93, y = H * 0.86, s = k * dp(y) * 1.5, floats = '', caught = '';
    for (var i = 0; i < 9; i++) floats += '<circle cx="' + (-54 + i * 13.5) + '" cy="' + (-1 + i * 0.1) + '" r="5" fill="#e0792f" stroke="#fff" stroke-width="1.4"/>';
    [[-40, -9, '#8fb8c0'], [-22, -8, '#b5623f'], [-6, -10, '#e0b84e'], [14, -8, '#cfd8d6']].forEach(function (c) { caught += '<rect x="' + c[0] + '" y="' + c[1] + '" width="8" height="5" rx="1.5" fill="' + c[2] + '"/>'; });
    put('<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')"><path d="M-56 0 H56" stroke="#5b4a3a" stroke-width="1.6"/><g class="bob">' + floats + caught + '</g></g>', 0.86, 'trap');
  }
  function draw() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k;
    [].slice.call(svg.querySelectorAll('#traffic .wsite')).forEach(function (e) { e.remove(); });
    drawDump(); drawPlant(); drawTrap(); label();
  }
  function crew(dx) {
    var y = H * 0.77, s = k * dp(y), g = put('<g class="arrive">' + core.person('spade') + '</g>', 0.77, 'crew');
    g.setAttribute('transform', 'translate(' + (siteX() + dx * k).toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + s.toFixed(3) + ')');
    core.spot(g, 5200, 'Workers are building the recycling plant');
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }, 60000);
  }
  // once the plant stands, the button offers to upgrade it
  function label() {
    var b = panel.querySelector('[data-waste="plant"]'), en = Z.plant >= 100 ? 'Upgrade the recycling plant' : 'Build a recycling plant';
    if (!b || b.getAttribute('data-en') === en) return;
    b.setAttribute('data-en', en); b.textContent = T(en);
  }
  function rest(b, name) {
    if (rests[name] && Date.now() < rests[name]) return false;
    rests[name] = Date.now() + 5000;
    b.setAttribute('aria-disabled', 'true'); b.classList.add('resting');
    setTimeout(function () { b.removeAttribute('aria-disabled'); b.classList.remove('resting'); }, 5000);
    return true;
  }

  /* ---------- what the buttons do ---------- */
  acts.plant = function (b) {
    if (!rest(b, 'plant')) return;
    if (Z.plant >= 100) {
      if (Z.up >= 3) { say(SAY.already); return; }
      Z.up++; core.healRiver(3);
      [].slice.call(svg.querySelectorAll('#traffic .wsite.plant')).forEach(function (e) { e.remove(); }); drawPlant();
      crew((Math.random() < 0.5 ? -1 : 1) * 54); core.hearts(siteX() - W, H * 0.7);
      say(SAY.up[Z.up - 1]); return;
    }
    Z.plant = Math.min(100, Z.plant + 17);
    [].slice.call(svg.querySelectorAll('#traffic .wsite.plant, #traffic .wsite.dump')).forEach(function (e) { e.remove(); });
    var done = Z.plant >= 100;
    if (done) Z.dump = 0;
    drawDump(); drawPlant();
    crew((Math.random() < 0.5 ? -1 : 1) * 54);
    core.hearts(siteX() - W, H * 0.7);
    core.healRiver(done ? 6 : 1.5);
    say(done ? SAY.done : SAY.build[Math.min(2, Math.floor(Z.plant / 40))]);
    label();
  };
  acts.trap = function (b) {
    if (!rest(b, 'trap')) return;
    if (Z.trap) { say(SAY.trapAlready); return; }
    Z.trap = 1; drawTrap(); core.healRiver(2.5); say(SAY.trap);
  };
  panel.querySelectorAll('[data-waste]').forEach(function (b) {
    b.addEventListener('click', function () { var f = acts[b.getAttribute('data-waste')]; if (f) f(b); });
  });

  // the van has reached the site
  window.keWaste = {
    x: siteX,
    deliver: function (load) {
      if (Z.plant >= 100) {
        Z.delivered += load;
        [].slice.call(svg.querySelectorAll('#traffic .wsite.plant')).forEach(function (e) { e.remove(); }); drawPlant();
        sayF(SAY.tipPlant);
      } else {
        Z.dump = Math.min(3, Math.max(1, Z.dump) + 1);
        [].slice.call(svg.querySelectorAll('#traffic .wsite.dump')).forEach(function (e) { e.remove(); }); drawDump();
        sayF(SAY.tipDump);
      }
    }
  };

  core.on('built', draw);
  core.on('restart', function () { Z = { dump: 1, plant: 0, trap: 0, delivered: 0, up: 0 }; leakT = 6; trapT = 25; });
  core.on('frame', function (dt) {
    clock += dt;
    if (!svg.querySelector('#traffic')) return;
    // an open dump keeps shedding rubbish into the river, until the plant closes it
    if (Z.dump > 0 && Z.plant < 100) {
      core.hurtRiver(0.03 * Z.dump * (Z.trap ? 0.25 : 1) * dt);
      leakT -= dt;
      if (leakT <= 0) { leakT = rand(8, 12) / Z.dump * (Z.trap ? 2.5 : 1); core.riverLitter(); if (clock > 20 && Math.random() < 0.35) sayF(SAY.leak[Math.floor(Math.random() * SAY.leak.length)]); }
    }
    if (Z.trap) {
      trapT -= dt;
      if (trapT <= 0) { trapT = 40; core.healRiver(0.8); sayF(SAY.trapEmpty); }
    }
  });
})();
