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
  var toggle = box.querySelector('.toggle');
  var done = panel.querySelector('.grow-done');
  var meter = function (n) { return panel.querySelector('[data-meter="' + n + '"]'); };
  var meters = { forest: meter('forest'), river: meter('river'), air: meter('air') };

  var FOREST_FULL = 50, RIVER_FULL = 36, LITTER = 24;
  var W, H, k, planted, cleaned, litter, slots, arrived, residents, built = false;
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
  // temporary things remove themselves; lasting layers are trimmed so the page stays quick
  function flash(parent, markup, cls, ms) { var g = add(parent, markup, cls); setTimeout(function () { g.remove(); }, ms); return g; }
  function trim(id, max) { var n = $(id).childNodes; while (n.length > max) n[0].remove(); }

  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), out = 0;
    [16, 8, 0].forEach(function (s) { out |= Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s; });
    return '#' + (out + 0x1000000).toString(16).slice(1);
  }

  // a volunteer in a green cap and vest
  function person(tool) {
    var kit = {
      spade: '<path d="M9 -30 L20 -6" stroke="#4A3728" stroke-width="2.8"/><path d="M16 -8 L27 -6 L22 4Z" fill="#6b6f73"/>',
      net: '<path d="M8 -28 L30 -6" stroke="#4A3728" stroke-width="2.6"/><ellipse cx="34" cy="-3" rx="10" ry="6" fill="none" stroke="#4A3728" stroke-width="2"/>',
      bowl: '<path d="M12 -20 h16 c0 6 -4 9 -8 9 s-8 -3 -8 -9Z" fill="#B5623F"/><ellipse cx="20" cy="-20" rx="8" ry="2" fill="#8fcbcd"/>'
    }[tool];
    return '<g class="work"><path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="#3d4a5c" stroke-width="5" stroke-linecap="round"/><rect x="-9" y="-36" width="18" height="22" rx="7" fill="#26686C"/><path d="M-5 -34 V-17 M5 -34 V-17" stroke="#F2C14E" stroke-width="3"/><circle cy="-44" r="8" fill="#c68a5e"/><path d="M-9 -46 a9 8 0 0 1 18 0 h6 v2.5 h-24Z" fill="#5d7449"/><path d="M5 -30 L14 -22" stroke="#c68a5e" stroke-width="4" stroke-linecap="round"/>' + kit + '</g>';
  }
  function volunteer(x, y, tool) {
    var g = add('people', '<g class="arrive">' + at(x, y, k, person(tool)) + '</g>');
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 900); }, 4200);
    trim('people', 7);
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
    [0.525, 0.562, 0.6, 0.638, 0.676, 0.712].forEach(function (row, r) {
      for (var x = 22 + (r % 2) * gap / 2; x < W - 18; x += gap) {
        list.push({ x: x + rand(-gap * 0.13, gap * 0.13), y: H * (row + rand(-0.006, 0.006)), tree: null });
      }
    });
    return list;
  }

  function build() {
    var narrow = panel.clientWidth < 640;
    W = narrow ? 520 : 1000;
    H = narrow ? 620 : 560;
    k = narrow ? 0.85 : 1;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var m = function (x, y) { return (W * x) + ' ' + (H * y); };
    var river = 'M0 ' + H * 0.73 + ' C' + m(0.25, 0.70) + ' ' + m(0.4, 0.77) + ' ' + m(0.6, 0.74) + ' S' + m(0.86, 0.71) + ' ' + m(1, 0.74) +
      ' V' + H * 0.87 + ' C' + m(0.8, 0.84) + ' ' + m(0.62, 0.9) + ' ' + m(0.42, 0.87) + ' S' + m(0.14, 0.84) + ' 0 ' + H * 0.87 + 'Z';

    svg.innerHTML =
      '<rect id="sky" width="' + W + '" height="' + H + '"/>' +
      '<circle id="sun" cx="' + W * 0.84 + '" cy="' + H * 0.12 + '" r="34"/>' +
      '<g id="clouds"></g>' +
      '<path id="peak2" d="M' + m(0.34, 0.56) + ' L' + m(0.6, 0.2) + ' L' + m(0.9, 0.56) + 'Z"/>' +
      '<path id="peak1" d="M' + m(-0.04, 0.56) + ' L' + m(0.24, 0.14) + ' L' + m(0.54, 0.56) + 'Z"/>' +
      '<g id="scar"><path d="M' + m(0.6, 0.2) + ' L' + m(0.7, 0.32) + ' L' + m(0.65, 0.32) + ' L' + m(0.73, 0.4) + ' L' + m(0.68, 0.4) + ' L' + m(0.78, 0.5) + ' L' + m(0.58, 0.5) + ' L' + m(0.62, 0.4) + ' L' + m(0.56, 0.36) + 'Z" fill="#a47a55"/>' +
      '<path d="M' + m(0.62, 0.32) + ' L' + m(0.69, 0.32) + ' M' + m(0.6, 0.4) + ' L' + m(0.72, 0.4) + '" stroke="#7a5c42" stroke-width="4"/></g>' +
      '<path id="land1" d="' + hill(H * 0.5, 10, -26, 4) + '"/>' +
      '<path id="land2" d="' + hill(H * 0.6, -6, 18, -4) + '"/>' +
      '<g id="grass"></g><g id="stumps"></g><g id="woods"></g><g id="machines"></g><g id="perch"></g>' +
      '<path id="river" d="' + river + '"/>' +
      '<g id="slick" fill="#3d3526"></g><g id="shine" fill="none" stroke="#e8f4f3" stroke-width="2.5" stroke-linecap="round"></g>' +
      '<g id="water-life"></g><g id="litter"></g>' +
      '<path id="bank" d="M0 ' + H * 0.87 + ' C' + m(0.14, 0.84) + ' ' + m(0.22, 0.84) + ' ' + m(0.42, 0.87) + ' S' + m(0.8, 0.84) + ' ' + m(1, 0.87) + ' V' + H + ' H0Z"/>' +
      '<g id="bank-green"></g><g id="animals"></g><g id="people"></g><g id="air"></g>' +
      '<rect id="haze" width="' + W + '" height="' + H + '" fill="#8a7a62"/>' +
      '<g id="smog"></g><g id="wind" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"></g><g id="fx"></g>';

    [[0.06, 0.66], [0.17, 0.59], [0.29, 0.68], [0.39, 0.62], [0.5, 0.57], [0.57, 0.68], [0.69, 0.6], [0.93, 0.62]].forEach(function (p) {
      add('stumps', at(W * p[0], H * p[1], k, ART.stump));
    });
    $('machines').innerHTML =
      '<g class="machine" id="dozer">' + at(W * 0.2, H * 0.69, k, ART.dozer) + '</g>' +
      '<g class="machine" id="digger">' + at(W * 0.8, H * 0.645, k, ART.digger) + '</g>';
    [[0.18, 0.09], [0.45, 0.2], [0.68, 0.07], [0.9, 0.25]].forEach(function (p, i) {
      add('smog', at(W * p[0], H * p[1], k, '<g class="drifting" style="animation-delay:-' + i * 3 + 's">' + ART.smog + '</g>'));
    });
    [[0.14, 0.12], [0.5, 0.07], [0.72, 0.21]].forEach(function (p, i) {
      add('clouds', at(W * p[0], H * p[1], k, '<g class="drifting" style="animation-delay:-' + i * 5 + 's">' + ART.cloud + '</g>'));
    });
    $('wind').innerHTML = [[0.08, 0.3], [0.42, 0.34], [0.7, 0.28], [0.25, 0.45]].map(function (p, i) {
      return '<path class="breeze" style="animation-delay:-' + i * 1.3 + 's" d="M' + W * p[0] + ' ' + H * p[1] + ' q 26 -10 54 0 t 54 -4 q 10 -8 2 -13"/>';
    }).join('');
    $('slick').innerHTML = [[0.18, 0.79], [0.5, 0.82], [0.77, 0.78]].map(function (p) {
      return '<ellipse cx="' + W * p[0] + '" cy="' + H * p[1] + '" rx="' + W * 0.09 + '" ry="11"/>';
    }).join('');
    $('shine').innerHTML = [[0.12, 0.77], [0.34, 0.83], [0.55, 0.79], [0.72, 0.84], [0.88, 0.78]].map(function (p) {
      return '<path d="M' + W * p[0] + ' ' + H * p[1] + ' q 14 -6 28 0 t 28 0"/>';
    }).join('');

    litter = [];
    var kinds = ['bottle', 'bag', 'can', 'tyre'];
    for (var i = 0; i < LITTER; i++) {
      var x = W * (0.03 + 0.94 * (i + 0.5) / LITTER) + rand(-7, 7), y = H * [0.76, 0.805, 0.845][i % 3] + rand(-5, 5);
      var g = add('litter', at(x, y, k * 0.85, '<g class="bob" style="animation-delay:-' + i * 0.3 + 's"><circle r="20" fill="transparent"/><g transform="rotate(' + rand(-50, 50) + ')">' + ART[kinds[i % 4]] + '</g></g>'), 'junk');
      litter.push({ el: g, x: x, y: y });
    }
    slots = makeSlots(narrow ? 46 : 56);
    built = true;
  }

  /* ---------- who comes back, and when ---------- */
  // Places are fractions of the scene. `home` is where volunteers can reach the animal.
  function resident(layer, name, x, y, s, cls, extra) {
    var px = W * x, py = H * y;
    var g = add(layer, '<g class="' + cls + '">' + at(px, py, k * s, (extra || '') + ART[name] + (extra ? '</g>' : '')) + '</g>', 'friend');
    g.setAttribute('data-name', name);
    if (layer === 'animals') residents.push({ x: px, y: py, el: g });
    return g;
  }
  var walk = function (name, x, y, s) { resident('animals', name, x, y, s || 1, 'walk-in'); };
  var fly = function (name, x, y, s) { resident('air', name, x, y, s || 1, 'fly-in'); };
  var sit = function (name, x, y, s) { resident('perch', name, x, y, s || 1, 'rise-in'); };
  var swim = function (name, x, y, s) { resident('water-life', name, x, y, s || 1, 'rise-in', '<g class="cruise" style="animation-delay:-' + rand(0, 6).toFixed(1) + 's">'); };
  var float = function (name, x, y, s) { resident('water-life', name, x, y, s || 1, 'rise-in'); };
  var shoal = function (name, list) { list.forEach(function (p) { swim(name, p[0], p[1], p[2]); }); };

  var LAND = [
    [3, 'The birds are coming back.', function () { [[0.3, 0.2], [0.35, 0.15], [0.41, 0.22]].forEach(function (p) { fly('bird', p[0], p[1]); }); }],
    [6, 'Butterflies have found the flowers.', function () { fly('butterfly', 0.12, 0.54); fly('butterfly', 0.63, 0.5); }],
    [9, 'Rabbits have hopped home.', function () { walk('rabbit', 0.07, 0.945); walk('rabbit', 0.135, 0.975, 0.75); }],
    [12, 'The bulldozer has gone. Parrots are calling.', function () { fly('parrot', 0.17, 0.33); fly('parrot', 0.23, 0.37, 0.85); }],
    [15, 'Squirrels are racing through the grass.', function () { walk('squirrel', 0.22, 0.99, 0.9); }],
    [18, 'A deer has returned.', function () { walk('deer', 0.31, 0.955); }],
    [22, 'A peacock is dancing again.', function () { walk('peacock', 0.44, 0.97); }],
    [24, 'The digger has gone. The mountain can rest.', function () { [[0.62, 0.16], [0.68, 0.19], [0.73, 0.14]].forEach(function (p) { fly('bird', p[0], p[1], 0.8); }); }],
    [28, 'A fox has found a den.', function () { walk('fox', 0.57, 0.955); }],
    [32, 'Monkeys are back in the trees.', function () { walk('monkey', 0.65, 0.985); sit('monkey', 0.36, 0.56, 0.7); }],
    [36, 'An owl has moved in.', function () { sit('owl', 0.09, 0.53, 0.8); }],
    [41, 'The elephants are home.', function () { walk('elephant', 0.77, 0.97); walk('elephant', 0.885, 0.99, 0.55); }],
    [46, 'A hornbill! Only healthy forests have them.', function () { fly('hornbill', 0.78, 0.37); }],
    [52, 'A tiger is walking the forest again.', function () { walk('tiger', 0.93, 0.945, 0.85); }],
    [60, 'A fawn has been born.', function () { walk('deer', 0.375, 0.995, 0.55); }]
  ];
  var WATER = [
    [3, 'Look, the first fish!', function () { shoal('fish', [[0.2, 0.8], [0.62, 0.815, 0.8]]); }],
    [6, 'A silver shoal is swimming in.', function () { shoal('silver', [[0.4, 0.785, 0.7], [0.43, 0.8, 0.6], [0.37, 0.805, 0.65]]); }],
    [9, 'Frogs are singing on the bank.', function () { walk('frog', 0.5, 0.885, 0.8); walk('frog', 0.83, 0.88, 0.65); }],
    [12, 'Ducks are paddling.', function () { float('duck', 0.29, 0.77); float('duck', 0.345, 0.782, 0.65); }],
    [15, 'Lotus flowers are opening.', function () { [[0.1, 0.775], [0.56, 0.845], [0.93, 0.79]].forEach(function (p) { float('lotus', p[0], p[1]); }); }],
    [18, 'Blue and gold fish have arrived.', function () { shoal('bluefish', [[0.1, 0.83, 0.85], [0.74, 0.8, 0.9]]); shoal('goldfish', [[0.5, 0.83, 0.75]]); }],
    [21, 'A turtle is basking.', function () { float('turtle', 0.68, 0.775); }],
    [24, 'A kingfisher is diving for lunch.', function () { fly('kingfisher', 0.46, 0.66); }],
    [28, 'Big river fish are back.', function () { shoal('rohu', [[0.27, 0.835, 1.35], [0.82, 0.83, 1.2]]); }],
    [32, 'A river dolphin! The water is truly clean.', function () { float('dolphin', 0.55, 0.79); }],
    [36, 'A heron is wading.', function () { walk('heron', 0.19, 0.88); }],
    [42, 'Otters are playing.', function () { float('otter', 0.4, 0.835); float('otter', 0.46, 0.845, 0.75); }]
  ];

  function arrivals(list, key, count) {
    var news = '';
    list.forEach(function (stage) {
      if (count >= stage[0] && !arrived[key + stage[0]]) {
        arrived[key + stage[0]] = true;
        stage[2]();
        news = stage[1];
        if (residents.length) {
          var r = residents[residents.length - 1];
          setTimeout(function () { volunteer(r.x - 42, r.y, 'bowl'); hearts(r.x, r.y - 40); }, 2600);
        }
      }
    });
    return news;
  }

  /* ---------- the look of things ---------- */
  function paint() {
    var land = Math.min(1, planted / FOREST_FULL), water = Math.min(1, cleaned / RIVER_FULL), air = (land + water) / 2;
    var set = function (id, colour) { $(id).style.fill = colour; };
    set('sky', mix('#a89a84', '#cfe8ee', air));
    set('peak1', mix('#8f8170', '#86a07a', air));
    set('peak2', mix('#a2937f', '#a3ba9a', air));
    set('land1', mix('#b69a73', '#93b26f', land));
    set('land2', mix('#a3825a', '#739a55', land));
    set('bank', mix('#9c7d5c', '#86a865', land));
    set('river', mix('#6b5a41', '#2a8189', water));
    set('sun', mix('#b9795a', '#F7C04F', air));
    $('scar').style.opacity = 1 - land * 0.95;
    $('stumps').style.opacity = 1 - land;
    $('slick').style.opacity = (1 - water) * 0.65;
    $('shine').style.opacity = water * 0.85;
    $('haze').style.opacity = (1 - air) * 0.42;
    $('smog').style.opacity = Math.max(0, 1 - air * 1.35) * 0.75;
    $('clouds').style.opacity = Math.max(0, air * 1.6 - 0.5);
    $('wind').style.opacity = Math.max(0, air * 2 - 1) * 0.75;
    $('dozer').classList.toggle('gone', planted >= 12);
    $('digger').classList.toggle('gone', planted >= 24);

    var fill = function (m, text, part) { m.querySelector('b').textContent = text; m.querySelector('i').style.width = part * 100 + '%'; };
    fill(meters.forest, planted + ' planted', land);
    fill(meters.river, cleaned + ' clean-ups', water);
    fill(meters.air, Math.round(air * 100) + '% fresh', air);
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

  function growTree(slot) {
    var depth = (slot.y / H - 0.52) / 0.2;
    var s = k * (0.5 + depth * 0.32) * rand(0.9, 1.12);
    var g = add('woods', at(slot.x, slot.y, s, '<g class="sprout">' + ART[pick(['round', 'round', 'pine', 'pine', 'blossom'])] + '</g>'));
    g.setAttribute('data-y', slot.y);
    // nearer trees must be drawn over farther ones
    var after = Array.prototype.filter.call($('woods').childNodes, function (n) { return n !== g && +n.getAttribute('data-y') > slot.y; })[0];
    if (after) $('woods').insertBefore(g, after);
    slot.tree = g;
    slot.scale = s;
  }

  // the forest is full: it can still grow taller, flower, and be visited
  function thrive() {
    var full = slots.filter(function (sl) { return sl.tree; });
    var slot = pick(full);
    if (slot && slot.scale < k * 1.05) {
      slot.scale *= 1.1;
      slot.tree.firstChild.setAttribute('transform', 'translate(' + slot.x + ' ' + slot.y + ') scale(' + slot.scale + ')');
    }
    var turn = planted % 6;
    if (turn === 0) flash('fx', at(W * -0.05, H * rand(0.1, 0.4), k, '<g class="cross">' + [0, 1, 2, 3, 4].map(function (i) { return at(i * 26, (i % 2) * 16, 0.8, ART.bird); }).join('') + '</g>'), '', 7000);
    if (turn === 2) flash('fx', at(rand(W * 0.1, W * 0.9), H * rand(0.5, 0.66), k, '<g class="flutter">' + ART.butterfly + '</g>'), '', 6000);
    if (turn === 4 && residents.length) { var r = pick(residents); volunteer(r.x - 42, r.y, 'bowl'); hearts(r.x, r.y - 40); }
  }

  function plant(x, y) {
    planted++;
    var free = slots.filter(function (sl) { return !sl.tree; });
    if (free.length) {
      var slot = x == null ? pick(free) : free.reduce(function (best, sl) {
        return Math.hypot(sl.x - x, (sl.y - y) * 2) < Math.hypot(best.x - x, (best.y - y) * 2) ? sl : best;
      });
      growTree(slot);
      grass(slot.x, slot.y + 2, 1);
      volunteer(Math.max(20, slot.x - 24), slot.y + 4, 'spade');
    } else {
      thrive();
    }
    // green spreads across the land and along the near bank with every planting
    grass(rand(0, W), H * rand(0.55, 0.715), 0.9);
    grass(x != null && y > H * 0.87 ? x : rand(0, W), H * rand(0.9, 0.99), 1.1);
    greenery(rand(10, W - 10), H * rand(0.9, 0.995));
    var news = arrivals(LAND, 'land', planted);
    status.textContent = news || (planted < FOREST_FULL ? pick(['A volunteer planted a sapling.', 'The grass is spreading.', 'Roots are holding the soil.', 'The air smells a little fresher.'])
      : pick(['The forest keeps thriving.', 'New flowers are opening.', 'The animals love it here.']));
    paint();
  }

  /* ---------- cleaning ---------- */
  function clean(item) {
    cleaned++;
    var x, y;
    item = item || (litter.length ? pick(litter) : null);
    if (item) {
      litter.splice(litter.indexOf(item), 1);
      item.el.classList.add('lifted');
      setTimeout(function () { item.el.remove(); }, 700);
      x = item.x; y = item.y;
    } else {
      x = rand(30, W - 30); y = H * rand(0.76, 0.85);
      // nothing left to pick up: keep the river lively
      var turn = cleaned % 4;
      if (turn === 0) { float(pick(['fish', 'silver', 'bluefish', 'goldfish', 'rohu']), x / W, y / H, rand(0.45, 0.8)); trim('water-life', 40); }
      if (turn === 1) flash('fx', at(x, y, k, '<g class="splash">' + ART.goldfish + '</g>'), '', 1600);
      if (turn === 2) flash('fx', at(W * -0.05, H * rand(0.1, 0.35), k, '<g class="cross">' + [0, 1, 2].map(function (i) { return at(i * 46, i * 12, 1, ART.kingfisher); }).join('') + '</g>'), '', 7000);
    }
    flash('fx', '<ellipse class="ripple" cx="' + x + '" cy="' + y + '" rx="28" ry="7"/>', '', 1300);
    volunteer(x - 30, H * 0.885, 'net');
    var news = arrivals(WATER, 'water', cleaned);
    status.textContent = news || (cleaned < RIVER_FULL ? (item ? 'Cleared. The water is getting cleaner.' : 'Scrubbing the water. It takes patience.') : pick(['The river is sparkling.', 'More life in the water every day.']));
    paint();
  }

  function reset() {
    build();
    planted = 0; cleaned = 0; arrived = {}; residents = [];
    paint();
    status.textContent = 'Smoke in the air, machines on the land, litter in the river. Volunteers are here: tap the land to plant and the water to clean.';
    volunteer(W * 0.44, H * 0.95, 'spade');
    volunteer(W * 0.62, H * 0.885, 'net');
  }

  svg.addEventListener('click', function (e) {
    var p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    var friend = e.target.closest('.friend');
    if (friend) {
      hearts(p.x, p.y - 20);
      status.textContent = 'The ' + friend.getAttribute('data-name').replace(/^(silver|bluefish|goldfish|rohu)$/, 'fish') + ' loves the care.';
      return;
    }
    var junk = e.target.closest('.junk');
    if (junk) return clean(litter.filter(function (l) { return l.el === junk; })[0]);
    if (p.y > H * 0.73 && p.y < H * 0.87) {
      return clean(litter.slice().sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); })[0]);
    }
    plant(p.x, p.y);
  });

  // buttons do the same things for keyboard and screen-reader users
  panel.querySelector('[data-grow="tree"]').addEventListener('click', function () { plant(null, null); });
  panel.querySelector('[data-grow="clean"]').addEventListener('click', function () { clean(null); });
  panel.querySelector('[data-grow="reset"]').addEventListener('click', reset);

  box.hidden = false;
  toggle.addEventListener('click', function () {
    var on = toggle.getAttribute('aria-checked') !== 'true';
    toggle.setAttribute('aria-checked', String(on));
    if (window.keSquash) window.keSquash(toggle);
    hero.classList.toggle('growing', on);
    panel.hidden = !on;
    if (!on) return;
    if (!built) reset();
    panel.scrollIntoView({ block: 'nearest' });
  });
})();
