/* Grow Mode, the town. The camera pans from the forest to a town beside the same river.
   People live here, and what they do (litter, a sewage pipe, unkindness to strays, harsh pruning)
   reaches the river and the air. Volunteers can turn it around, slowly. Nothing is saved or sent. */
(function () {
  var core = window.keGrowCore;
  if (!core) return;
  var svg = core.svg, panel = core.panel, ART = core.ART, rand = core.rand, pick = core.pick, at = core.at, add = core.add, T = core.T;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var W = 800, H = 560, k = 1, view = 'town', clock = 0;
  var B = core.BAND, dp = function (y) { return core.depth(y); };
  // the street's pavement, in front of the road: where people stand and walk
  var padY = function (a, b) { return H * rand(a == null ? 0.715 : a, b == null ? 0.765 : b); };

  // everything that changes over time lives here, so it survives the scene being redrawn after a turn of the phone
  var S = { kind: 0, litter: [], crown: [1, 1, 1], green: [0.3, 0, 0.42], trees: [.08, .52, .9], plantUp: 0, binF: {}, binned: 0, vanAt: -99, planted: 0, far: 0, verge: 0, rail: 0, bank: 0, roof: 0, help: 0, bins: 0, shelters: 0, plant: 0, care: 0, until: { litter: 0, dump: 0, cruel: 0, prune: 0 } };
  var tent = null, lastThirst = 0, lastPlastic = 0, lastSmog = -1, folk = [], strays = [], trees = [], crew = null, shooer = null, guideEls = {}, nextDrop = 6, nextShoo = 35, nextPrune = 50, rests = {}, greeted = false;
  var meter = panel.querySelector('[data-meter="town"]'), hmeter = panel.querySelector('[data-meter="health"]');
  // a model town of 1,000 people: how the air, the water and the land affect how many are ill, and how many lives are lost. Simulated, not real data.
  var POP = 1000, H_ = { sick: 0.05, lost: 0, acc: 0, said: -99, saidLost: -99 };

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
    build: ['Engineers are building a treatment plant on the river, one stage at a time.', 'The plant rises from the water, with a pipe from each drain running into it.', 'More tanks, more pipes. Cleaning sewage is slow, careful work.'],
    built: 'The treatment plant is finished. Both drains now run into it, and clean water flows out into the river.',
    far: 'Saplings go in along the far footpath too, so the whole street is shaded, not just the riverside.',
    verge: ['The paving at the kerb gives way to a green strip. Grass drinks the rain, cools the pavement and catches dust.', 'A green line runs along the river walk now: a path that breathes.'],
    rail: 'Planters of flowers hang on the railing. The river walk looks cared for, and bees have somewhere to land.',
    bank: 'Reeds and native plants take root at the water\'s edge. Their roots hold the bank and filter the water.',
    roof: 'Rooftop gardens and solar panels go up. Roofs that baked in the sun now cool the buildings and make clean power.',
    up: ['The plant is upgraded with a finer filter. The water leaving it is cleaner still.', 'Solar panels go on the plant\'s roof, so it cleans the water with clean power.', 'A third treatment stage and a bigger reed bed: the water leaves the plant almost as clear as the river should be.'],
    upMax: 'The plant has every upgrade it can have. Keep both drains connected and the plant looked after.',
    help: ['The street is as green as it can be. The rest needs you: walk, cycle or share a ride for short trips, and carry a reusable bag and bottle.', 'Sort your waste at home. Wet and dry waste kept apart means less ends up in drains and rivers.', 'Ask your local council or ward office to treat sewage before it reaches the river, and to plant native trees.', 'Join or start a neighbourhood tree and clean-up drive. Plant native species, and water them for the first years.', 'Save water, and never pour oil, paint or medicines down a drain.', 'Care for strays through local animal-welfare groups, and report cruelty to the authorities.', 'Support the people who protect rivers and forests. Your time, your voice and your vote all matter.'],
    bin: ['A new bin has gone up. A bin in the right place is half the battle.', 'Bins make it easy to do the right thing.'],
    binUsed: 'Someone walked to the bin and put their rubbish in it. A bin only works if it is easy to reach.',
    vanComing: 'The bins are filling up, so a garbage van has been sent for. It will empty them and carry the rubbish out of town.',
    treeWake: 'The new tree is in. The dry street trees are greening, and the dead one has new leaves.',
    tree: ['A street tree is planted. Shade, cooler air and a home for birds.', 'A young tree on the pavement. Keep it watered.'],
    vet: 'A vet camp has opened: vaccines, sterilisation and a check-up for the strays, and a collar to show they are looked after.',
    thirsty: 'A stray looks thirsty, especially in the heat. Tap it, or use Care for the strays.',
    plastic: 'A cow is nosing through plastic. Litter on the street is a danger to the animals, too.',
    shelter: ['Volunteers have built an open shelter on the pavement. A safe, shady place to rest.', 'The strays learn quickly where it is safe. They come to rest in the shelter, away from the traffic.'],
    shelterFull: 'There are shelters all along the street now.',
    sheltered: 'A stray is resting in the shelter, out of the traffic. Everyone moves more smoothly now.',
    illness: 'Many residents are ill: coughs from the smoky air, and stomach illness from dirty water. This is what pollution does to people.',
    lost: 'A resident has died of an illness made worse by the dirty air and water. Cleaner air and water save lives.',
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
    '<path class="tail-wag" d="M-12 -17 q-9 -8 -3 -15" stroke="#c98d4e" stroke-width="3.2" fill="none" stroke-linecap="round"/><circle cx="15" cy="-20" r="6.5" fill="#c98d4e"/><ellipse cx="21" cy="-18" rx="3.8" ry="2.8" fill="#e2b98a"/><ellipse cx="11" cy="-23" rx="2.4" ry="4.4" fill="#8a5a2c"/><circle cx="17.5" cy="-22" r="1.2" fill="#4a3728"/><circle class="collar" cx="9" cy="-17" r="3" fill="#3f9a5a"/></g>' + DROP + ZZ;
  var CAT = '<g class="stray-body"><path class="tail-wag" d="M-9 -9 q-12 -2 -9 -14" stroke="#8d8d96" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cy="-10" rx="10" ry="6" fill="#8d8d96"/><g fill="#7a7a83"><rect x="-6" y="-6" width="3" height="7" rx="1.4"/><rect x="5" y="-6" width="3" height="7" rx="1.4"/></g><circle cx="11" cy="-15" r="5.4" fill="#8d8d96"/><path d="M7 -19 L8 -26 L12 -20Z M12 -20 L15 -26 L16 -18Z" fill="#8d8d96"/><circle cx="13" cy="-15.5" r="1.1" fill="#4a3728"/><circle class="collar" cx="7" cy="-12" r="2.5" fill="#3f9a5a"/></g>' + DROP + ZZ;
  var COW = '<g class="stray-body"><ellipse cy="-30" rx="24" ry="12" fill="#fff"/><ellipse cx="-8" cy="-34" rx="7" ry="4.5" fill="#3b3b3f"/><ellipse cx="9" cy="-26" rx="6" ry="4" fill="#3b3b3f"/><g fill="#e8e0d4"><rect x="-17" y="-22" width="4.6" height="22" rx="1.8"/><rect x="-9" y="-21" width="4.6" height="21" rx="1.8"/><rect x="8" y="-21" width="4.6" height="21" rx="1.8"/><rect x="16" y="-22" width="4.6" height="22" rx="1.8"/></g>' +
    '<path class="tail-wag" d="M-23 -36 q-9 5 -6 20" stroke="#3b3b3f" stroke-width="2.4" fill="none"/><ellipse cx="27" cy="-32" rx="8.5" ry="7.4" fill="#fff"/><ellipse cx="32" cy="-28" rx="5" ry="3.6" fill="#f0b6a8"/><circle cx="26" cy="-35" r="1.3" fill="#4a3728"/><path d="M22 -39 L20 -44 M30 -39 L33 -44" stroke="#d8c7a5" stroke-width="2.4" stroke-linecap="round"/><circle class="collar" cx="20" cy="-30" r="3.6" fill="#3f9a5a"/></g>' + DROP + ZZ;
  var COWB = COW.replace(/#fff/g, '#9a6a3a').replace(/#3b3b3f/g, '#5e3d1f');
  var DOG2 = DOG.replace(/#c98d4e/g, '#3d3d42').replace(/#b3763a/g, '#2c2c30').replace(/#8a5a2c/g, '#222226');
  var CAT2 = CAT.replace(/#8d8d96/g, '#e0a060').replace(/#7a7a83/g, '#c98440');
  var ZZ = '<g class="zzz"><text x="16" y="-46" font-size="12" font-weight="800" fill="#4A3728">z</text><text x="25" y="-57" font-size="9" font-weight="800" fill="#4A3728">z</text></g>';
  var SHELTER_X = [.46, .14, .8, .64];
  var SHELTER = '<g class="shelter"><rect x="-30" y="-36" width="4" height="36" fill="#6b4b30"/><rect x="26" y="-36" width="4" height="36" fill="#6b4b30"/><path d="M-40 -36 L0 -56 L40 -36Z" fill="#b5623f" stroke="#7a3f25" stroke-width="2"/><path d="M-28 -40 L-22 -36 M-12 -48 L-6 -36 M8 -48 L14 -36 M26 -40 L30 -36" stroke="#7a3f25" stroke-width="1.5"/><path d="M0 -41 q-5 -5 -8 0 q-2 5 8 10 q10 -5 8 -10 q-3 -5 -8 0Z" fill="#fff" opacity=".9"/><ellipse cy="-2" rx="24" ry="4" fill="#d9bf7a"/><path d="M-20 -3 q4 -3 8 0 M2 -3 q4 -3 8 0 M14 -3 q4 -3 8 0" stroke="#b79a52" stroke-width="1.5" fill="none"/></g>';
  var STREE = '<rect x="-3" y="-34" width="6" height="34" fill="#6b4b30"/><circle cy="-46" r="17" fill="#5d7449"/><circle cx="-10" cy="-39" r="11" fill="#6e8a55"/><circle cx="11" cy="-40" r="11" fill="#52683f"/>';
  // the trees along the far footpath: nobody waters them. Most are dry and brown, several are dead. They green up only as the town improves.
  var FDRY = [1, 0.85, 0.7, 1, 0.9, 0.75, 1, 0.8, 0.95, 0.7];
  var FTREE = function (i) { return '<g class="ftree" data-b="' + FDRY[i % FDRY.length] + '"><rect x="-3" y="-34" width="6" height="34" fill="#6b4b30"/><g class="fbare" style="opacity:0"><path d="M0 -32 L-9 -52 M0 -34 L11 -56 M0 -40 L-2 -64 M-9 -52 L-15 -58 M11 -56 L18 -60 M-2 -64 L4 -70" stroke="#6b4b30" stroke-width="2.4" fill="none" stroke-linecap="round"/></g><g class="fcrown"><circle cy="-46" r="17" fill="#5d7449"/><circle cx="-10" cy="-39" r="11" fill="#6e8a55"/><circle cx="11" cy="-40" r="11" fill="#52683f"/></g></g>'; };
  function dryFar() {
    var imp = Math.min(1, S.planted * 0.1 + S.far * 0.03 + S.kind / 250);
    [].forEach.call(svg.querySelectorAll('.ftree'), function (e) {
      var b = +e.getAttribute('data-b'), d = Math.max(0, b - imp * (b >= 0.95 ? 0.4 : 1)), dead = d >= 0.9;
      var c = e.querySelector('.fcrown'), bare = e.querySelector('.fbare');
      c.style.filter = d > 0.02 ? 'sepia(' + Math.min(1, d * 1.15).toFixed(2) + ') saturate(' + (1 - d * 0.5).toFixed(2) + ') hue-rotate(' + (-d * 24).toFixed(0) + 'deg) brightness(' + (1 + d * 0.1).toFixed(2) + ')' : '';
      c.style.opacity = dead ? '0' : (0.55 + 0.45 * (1 - d)).toFixed(2); bare.style.opacity = dead ? '1' : (d > 0.6 ? '0.55' : '0');
    });
  }
  var BIN = function (over) { return '<g class="t-hit"><rect x="-9" y="-26" width="18" height="26" rx="2" fill="#4b7a52"/><rect x="-11" y="-29" width="22" height="5" rx="2" fill="#3b6342"/><rect x="-5" y="-18" width="10" height="2.4" fill="#dcebc8" opacity=".7"/>' + (over ? '<circle cx="-5" cy="-33" r="4" fill="#e9e5d2"/><circle cx="3" cy="-34" r="4.5" fill="#cf9a63"/><circle cx="8" cy="-31" r="3" fill="#c9d6e8"/>' : '') + '</g>'; };
  var TREE = function (i) { return '<g class="t-tree t-hit" data-i="' + i + '"><rect x="-14" y="-5" width="28" height="7" rx="2" fill="#8a6b4a"/><rect x="-3" y="-52" width="6" height="48" fill="#6b4b30"/><g class="bare" style="opacity:0"><path d="M0 -50 L-12 -74 M0 -54 L14 -80 M0 -60 L-3 -90 M-12 -74 L-20 -82 M14 -80 L24 -84 M-3 -90 L5 -98" stroke="#6b4b30" stroke-width="3" fill="none" stroke-linecap="round"/></g><g class="crown"><circle cy="-66" r="26" fill="#5d7449"/><circle cx="-15" cy="-56" r="15" fill="#6e8a55"/><circle cx="16" cy="-58" r="16" fill="#52683f"/></g></g>'; };

  function building(b, i, base, sc) {
    base = base || B.bld; sc = sc || 0.8;
    var w = b.w * k, h = b.h * k, cols = Math.max(2, Math.floor(w / (19 * k))), rows = Math.max(2, Math.floor((h - 34 * k) / (26 * k))), out = '';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      out += '<rect class="win' + (Math.random() < 0.6 ? ' on' : '') + '" x="' + (-w / 2 + (c + 0.5) * (w / cols) - 4 * k).toFixed(1) + '" y="' + (-h + 16 * k + r * 26 * k).toFixed(1) + '" width="' + 8 * k + '" height="' + 12 * k + '" rx="1.5"/>';
    }
    var extra = '';
    if (b.factory) {
      extra = '<rect x="' + (w * 0.18) + '" y="' + (-h - 62 * k) + '" width="' + 16 * k + '" height="' + 64 * k + '" fill="#8a7a6a"/>' +
        '<g id="t-smoke">' + [0, 1, 2].map(function (n) { return '<circle class="puff" style="animation-delay:-' + n * 2.4 + 's" cx="' + (w * 0.18 + 8 * k) + '" cy="' + (-h - 66 * k) + '" r="' + 11 * k + '"/>'; }).join('') + '</g>';
    }
    if (!b.house) extra += '<g class="groof"><rect x="' + (-w / 2 - 2 * k) + '" y="' + (-h - 7 * k) + '" width="' + (w + 4 * k) + '" height="' + 8 * k + '" fill="#6f9158"/>' + [0.16, 0.5, 0.84].map(function (q) { return '<circle cx="' + (-w / 2 + w * q) + '" cy="' + (-h - 9 * k) + '" r="' + 5 * k + '" fill="#587a48"/>'; }).join('') + '<rect x="' + (-w * 0.3) + '" y="' + (-h - 15 * k) + '" width="' + w * 0.28 + '" height="' + 7 * k + '" fill="#2c4a63" transform="skewX(-18)"/><rect x="' + (w * 0.05) + '" y="' + (-h - 15 * k) + '" width="' + w * 0.28 + '" height="' + 7 * k + '" fill="#2c4a63" transform="skewX(-18)"/></g>';
    if (b.house) extra += '<path d="M' + (-w / 2 - 5 * k) + ' ' + -h + ' L0 ' + (-h - 30 * k) + ' L' + (w / 2 + 5 * k) + ' ' + -h + 'Z" fill="#a35b3a"/><rect x="' + (w * 0.12) + '" y="' + (-h - 34 * k) + '" width="' + 8 * k + '" height="' + 22 * k + '" fill="#7a6a5a"/>';
    return '<g transform="translate(' + (W * b.f).toFixed(1) + ' ' + (H * base).toFixed(1) + ') scale(' + sc + ')"><rect x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + h + '" fill="' + b.c + '"/>' +
      '<rect x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + 7 * k + '" fill="rgba(0,0,0,.16)"/>' + out +
      '<rect x="' + -6 * k + '" y="' + -20 * k + '" width="' + 12 * k + '" height="' + 20 * k + '" fill="#6b4b30"/>' + extra + '</g>';
  }
  var BUILDINGS = [{ f: .05, w: 84, h: 150, c: '#cdbfa8' }, { f: .16, w: 96, h: 200, c: '#b9a88f' }, { f: .28, w: 78, h: 100, c: '#d7c9b0', house: true }, { f: .39, w: 110, h: 170, c: '#c2b196' },
    { f: .51, w: 96, h: 150, c: '#a89885', factory: true }, { f: .63, w: 100, h: 110, c: '#d2c4aa', house: true }, { f: .74, w: 86, h: 190, c: '#b9a88f' }, { f: .85, w: 100, h: 104, c: '#cdbfa8', house: true }, { f: .94, w: 80, h: 165, c: '#c2b196' }];

  var APARTMENTS = [{ f: .1, w: 70, h: 230, c: '#d8ceba' }, { f: .22, w: 80, h: 190, c: '#cfc4ae' }, { f: .34, w: 66, h: 250, c: '#d8ceba' }, { f: .46, w: 84, h: 200, c: '#cfc4ae' }, { f: .58, w: 72, h: 240, c: '#d8ceba' }, { f: .69, w: 82, h: 190, c: '#cfc4ae' }, { f: .8, w: 68, h: 255, c: '#d8ceba' }, { f: .91, w: 80, h: 200, c: '#cfc4ae' }];
  var PIPE_X = function () { return W * 0.28 + 34 * k; };
  var LAMPS = [.12, .45, .78], BINS = [.2, .66], MORE_BINS = [.34, .8, .03, .58, .93, .28], MORE_TREES = [.2, .35, .66, .8, .96, .03, .43, .73];
  // every thing that stands on the ground is drawn in one layer and sorted by where its feet are:
  // the nearer to you (the lower on the screen), the later it is drawn, so the nearer thing hides the farther
  function stand_(html, cls, y) { var g = add('traffic', html, 'ta ' + (cls || '')); g.__y = y == null ? H * 0.73 : y; return g; }
  function addTreeEl(i) {
    var g = stand_(at(W * S.trees[i], H * 0.744, k * dp(H * 0.744) * 2.1, TREE(i)), '', H * 0.744);
    var t = { el: g.querySelector('.t-tree'), crown: g.querySelector('.crown'), bare: g.querySelector('.bare'), x: W * S.trees[i], i: i };
    trees[i] = t; setCrown(t);
  }
  function addBinEl(i) { stand_(at(W * MORE_BINS[i], H * 0.73, k * dp(H * 0.73) * 1.5, BIN(false)), '', H * 0.73); }

  function roadBack() {
    var slabs = '';
    for (var x = 0; x < W; x += 34 * k) slabs += 'M' + x.toFixed(0) + ' ' + H * B.padS + ' V' + H * 0.87;
    for (var r = 1; r < 3; r++) slabs += 'M0 ' + (H * B.padS + r * 0.02 * H).toFixed(0) + ' H' + W;
    return '<rect y="' + H * B.tarTop + '" width="' + W + '" height="' + H * (B.tarBot - B.tarTop) + '" fill="#6b6760"/><rect y="' + (H * B.tarTop - 1) + '" width="' + W + '" height="3" fill="#8f8270"/>' +
      '<path d="M0 ' + H * 0.6825 + ' H' + W + '" stroke="#d9d2c3" stroke-width="1.8" stroke-dasharray="16 14"/>' +
      '<rect y="' + H * B.padS + '" width="' + W + '" height="' + H * 0.17 + '" fill="#b9ab97"/><path d="' + slabs + '" stroke="#a89d8b" stroke-width="1.2" fill="none"/><rect y="' + (H * B.padS - 1) + '" width="' + W + '" height="3" fill="#8f8270"/>' +
      '<rect y="' + H * (B.edge - 0.004) + '" width="' + W + '" height="5" fill="#8a7e6c"/>';
  }
  // the footpath in front of the buildings: paving, a kerb, trees, planters, benches and lamps
  function footpath() {
    var y0 = H * B.bld, slabs = '';
    for (var x = 0; x < W; x += 36 * k) slabs += 'M' + x.toFixed(0) + ' ' + y0 + ' V' + H * B.tarTop;
    for (var r = 1; r < 3; r++) slabs += 'M0 ' + (y0 + r * 0.017 * H).toFixed(0) + ' H' + W;
    return '<rect y="' + y0 + '" width="' + W + '" height="' + H * (B.tarTop - B.bld) + '" fill="#c4b9a6"/><path d="' + slabs + '" stroke="#b0a591" stroke-width="1.3" fill="none"/>' +
      '<rect y="' + (y0 - 1) + '" width="' + W + '" height="3" fill="#9a8e7b"/>';
  }
  function footTrees() {
    var out = '', y = H * 0.636;
    [.02, .105, .215, .335, .45, .575, .69, .8, .9, .985].forEach(function (f, i) {
      out += at(W * f, y + (i % 2) * 2, k * dp(y) * (1.9 + (i % 3) * 0.2), '<ellipse cy="1" rx="22" ry="4" fill="rgba(0,0,0,.14)"/>' + FTREE(i));
    });
    [.06, .27, .4, .52, .63, .75, .86, .95].forEach(function (f, i) {
      out += at(W * f, H * 0.64, k * dp(H * 0.64) * 1.5, '<rect x="-15" y="-9" width="30" height="9" rx="2" fill="#8a6b4a"/><ellipse cy="-11" rx="14" ry="7" fill="' + (i % 2 ? '#5f7d55' : '#6e8a55') + '"/><circle cx="-5" cy="-15" r="2.6" fill="#e9a3b4"/><circle cx="6" cy="-14" r="2.6" fill="#f3d36b"/>');
    });
    [.31, .62].forEach(function (f) { out += at(W * f, H * 0.646, k * dp(H * 0.646) * 1.5, '<rect x="-22" y="-20" width="44" height="5" rx="1.5" fill="#8a6b4a"/><rect x="-20" y="-15" width="4" height="15" fill="#4a3728"/><rect x="16" y="-15" width="4" height="15" fill="#4a3728"/><rect x="-22" y="-32" width="44" height="4" rx="1.5" fill="#8a6b4a"/>'); });
    [.08, .52, .91].forEach(function (f) { var ls = dp(H * 0.648) * 1.6 * k; out += '<g transform="translate(' + W * f + ' ' + H * 0.648 + ') scale(' + ls.toFixed(3) + ')"><rect x="-2" y="-78" width="4" height="78" fill="#4a3728"/><path d="M0 -78 h12" stroke="#4a3728" stroke-width="3"/><circle class="lamp" cx="12" cy="-74" r="4.6"/></g>'; });
    return out;
  }
  function drawShelters() { for (var i = 0; i < S.shelters; i++) addShelter(i); }
  function addShelter(i) { stand_(at(W * SHELTER_X[i], H * 0.738, k * dp(H * 0.738) * 1.3, SHELTER), '', H * 0.738); }

  function buildTown() {
    var d = core.dims(); W = d.W; H = d.H; k = d.k;
    var back = $('town-back'), mid = $('town-mid'), front = $('town-front');
    if (!back) return;
    folk = []; strays = []; trees = []; crew = null; shooer = null; guideEls = {};
    var rf = $('road-f'); if (rf) rf.innerHTML = '';
    var px = PIPE_X(), pipes = [W * 0.13, W * 0.86];
    back.innerHTML = roadBack() + APARTMENTS.map(function (b, i) { return building(b, i, 0.566, 0.62); }).join('') + footpath() + BUILDINGS.map(function (b, i) { return building(b, i, B.bld, 0.8); }).join('') + footTrees() +
      pipes.map(function (x) { return '<g class="t-pipe t-hit"><rect x="' + (x - 22 * k) + '" y="' + H * 0.77 + '" width="' + 44 * k + '" height="' + 38 * k + '" fill="transparent"/></g>'; }).join('');
    mid.innerHTML = '<g id="sew" class="t-pipe t-hit">' + pipes.map(function (x, j) {
      return '<ellipse class="plume" cx="' + (x + 10 * k) + '" cy="' + H * 0.85 + '" rx="' + 50 * k + '" ry="' + 10 * k + '" fill="#6e4f2c"/><ellipse class="plume far" cx="' + (x + (j ? -90 : 90) * k) + '" cy="' + H * 0.87 + '" rx="' + 80 * k + '" ry="' + 12 * k + '" fill="#7a5b35"/>' +
        [0, 1, 2].map(function (n) { return '<circle class="drip" style="animation-delay:-' + (n * 0.45 + j * 0.2) + 's" cx="' + x + '" cy="' + H * 0.805 + '" r="' + 3 * k + '"/>'; }).join('');
    }).join('') + '</g>';
    var lamps = LAMPS.map(function (f) { return [H * 0.74, '<g transform="translate(' + W * f + ' ' + H * 0.74 + ') scale(' + (dp(H * 0.74) * 1.6 * k).toFixed(3) + ')"><rect x="-2" y="-92" width="4" height="92" fill="#4a3728"/><path d="M0 -92 h14" stroke="#4a3728" stroke-width="3"/><circle class="lamp" cx="14" cy="-88" r="5"/></g>']; });
    mid.insertAdjacentHTML('afterbegin', '<g id="t-litter"></g>');
    var rail = '', ry = H * 0.774;
    for (var rx = 6; rx < W; rx += 30 * k) rail += 'M' + rx.toFixed(0) + ' ' + (ry - 11 * k) + ' V' + ry;
    front.innerHTML = '<path d="' + rail + ' M0 ' + (ry - 10 * k) + ' H' + W + ' M0 ' + (ry - 5 * k) + ' H' + W + '" stroke="#5b4a3a" stroke-width="2" fill="none"/>' +
      pipes.map(function (x) { return '<g transform="translate(' + x + ' ' + H * 0.792 + ')"><rect x="' + -20 * k + '" y="' + -12 * k + '" width="' + 40 * k + '" height="' + 8 * k + '" rx="2" fill="#8a8478"/><circle r="' + 9 * k + '" fill="#6b6d6e"/><circle r="' + 6.6 * k + '" fill="#23201d"/><path d="M' + -9 * k + ' 0 A' + 9 * k + ' ' + 9 * k + ' 0 0 1 ' + 9 * k + ' 0" stroke="#9a9c9c" stroke-width="' + 1.6 * k + '" fill="none"/></g>'; }).join('');
    var old = $('traffic'); if (old) [].slice.call(old.querySelectorAll('.ta')).forEach(function (e) { e.remove(); });
    lamps.forEach(function (l) { stand_(l[1], '', l[0]); });
    BINS.forEach(function (f, i) { stand_(at(W * f, H * 0.73, k * dp(H * 0.73) * 1.5, BIN(i === 1)), '', H * 0.73); });
    S.trees.forEach(function (f, i) { addTreeEl(i); });
    for (var b = 0; b < S.bins; b++) addBinEl(b);
    drawPlant(); drawWaterPoint(); drawShelters(); drawGreen();

    // street litter from before
    S.litter.forEach(function (l) { l.el = drawLitter(W * l.xf, H * l.yf, l.kind); });
    // people on the pavement, and the strays on the road
    var n = core.lite() ? 4 : 7;
    for (var i = 0; i < n; i++) newWalker(i, n);
    [['dog', DOG, 1, 0.6], ['cat', CAT, 0.9, 0.3], ['cow', COW, 1.1, 0.8], ['cow', COWB, 1.1, 0.45], ['dog', DOG2, 0.95, 0.2], ['cat', CAT2, 0.9, 0.9]].slice(0, core.lite() ? 4 : 6).forEach(function (a) {
      var s = { type: a[0], x: W * a[3] * rand(0.8, 1), y: H * rand(0.665, 0.76), dir: Math.random() < 0.5 ? 1 : -1, speed: a[0] === 'cow' ? 13 : a[0] === 'cat' ? 24 : 28, st: 'idle', t: rand(1, 4), s: k * a[2], bowl: null, thirst: rand(0, 0.4), tx: 0, ty: 0 };
      s.el = stand_('<rect x="-34" y="-62" width="76" height="66" fill="transparent"/>' + a[1], 't-stray t-hit', s.y);
      strays.push(s); placeStray(s); tagStray(s);
    });
    panel.classList.toggle('view-town', view === 'town'); svg.classList.toggle('view-town', view === 'town');
    applyPan(true);
    dryFar(); showMeter();
    if (!greeted) { greeted = true; core.say(T(SAY.arrive)); }
  }

  /* ---------- people ---------- */
  function walkerMarkup() {
    return '<rect x="-24" y="-66" width="50" height="70" fill="transparent"/>' + core.person('') + '<g class="hi">' + at(15, -24, 0.35, ART[pick(['bottle', 'bag', 'can'])]) + '</g>';
  }
  function newWalker(i, n) {
    var w = { x: (i + 0.5) / n * W + rand(-20, 20), y: H * rand(0.715, 0.765), dir: Math.random() < 0.5 ? 1 : -1, speed: rand(16, 28), st: 'walk', t: 0, has: true };
    w.el = stand_(walkerMarkup(), 't-walker t-hit', w.y);
    w.hi = w.el.querySelector('.hi');
    folk.push(w); placeFolk(w);
  }
  function placeFolk(w) { w.el.__y = w.y; w.el.setAttribute('transform', 'translate(' + w.x.toFixed(1) + ' ' + w.y.toFixed(1) + ') scale(' + (w.dir * k * dp(w.y)).toFixed(3) + ' ' + (k * dp(w.y)).toFixed(3) + ')'); }
  function placeStray(s) {
    // things nearer to you are drawn a little larger
    var sc = s.s * dp(s.y) * 1.15;
    s.el.__y = s.y;
    s.el.setAttribute('transform', 'translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ') scale(' + (s.dir * sc).toFixed(2) + ' ' + sc.toFixed(2) + ')');
  }

  /* ---------- litter on the street ---------- */
  function drawLitter(x, y, kindName) {
    return add('t-litter', at(x, y, k * dp(y) * 0.6, '<g class="sprout"><circle r="30" cy="-8" fill="transparent"/><g transform="rotate(' + Math.round(rand(-40, 40)) + ')">' + ART[kindName] + '</g></g>'), 't-litter-item t-hit');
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
    // volunteers and crews always work from the pavement, never in the lanes
    y = Math.max(H * 0.712, Math.min(y, H * 0.765));
    var g = stand_('<g class="arrive">' + at(x, y, k * dp(y), core.person(tool)) + '</g>', '', y);
    core.spot(g, Math.min(ms || 3800, 5000));
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 2700); }, ms || 60000);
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
    var x = w.x + w.dir * 12 * k, y = w.y - 26 * k, tx = x + w.dir * rand(20, 50), ty = H * rand(0.84, 0.9);
    var g = add('fx', '<g style="--dx:' + (tx - x).toFixed(0) + 'px;--dy:' + (ty - y).toFixed(0) + 'px;animation-duration:1.5s" class="toss">' + at(0, 0, 0.3, ART[pick(['bottle', 'bag', 'can'])]) + '</g>');
    g.setAttribute('transform', 'translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')');
    setTimeout(function () { g.remove(); core.riverLitter(); core.hurtRiver(0.35); }, 1500);
    say(SAY.throw);
  }
  function guided() { return clock < S.until.litter; }
  // every bin on the street, where it stands in the world
  function binPos() {
    var all = BINS.concat(MORE_BINS.slice(0, S.bins));
    return all.map(function (f, i) { return { x: W * f, i: i }; });
  }
  function binIn(w) {
    w.has = false; w.hi.style.display = 'none';
    S.binF[w.bi] = (S.binF[w.bi] || 0) + 1; S.binned++;
    S.kind = Math.min(100, S.kind + 0.4); core.hearts(w.x, w.y - 50); showMeter();
    if (S.binned === 1) say(SAY.binUsed);
    // once a few bins are filling up, the garbage van is sent for
    var full = Object.keys(S.binF).filter(function (i) { return S.binF[i] > 0; }).length, total = Object.keys(S.binF).reduce(function (a, i) { return a + S.binF[i]; }, 0);
    if (total >= 3 && clock - S.vanAt > 40 && window.keRoad && window.keRoad.callVan && window.keRoad.callVan()) { S.vanAt = clock; say(SAY.vanComing); }
  }
  window.keBins = {
    stops: function () { var p = binPos(); return Object.keys(S.binF).filter(function (i) { return S.binF[i] > 0 && p[i]; }).map(function (i) { return p[i].x; }).sort(function (a, b) { return a - b; }); },
    empty: function (x) {
      var p = binPos(), n = 0;
      p.forEach(function (b) { if (Math.abs(b.x - x) < 20 * k && S.binF[b.i]) { n += S.binF[b.i]; S.binF[b.i] = 0; core.hearts(b.x, H * 0.7); } });
      return n;
    }
  };
  function stepFolk(dt) {
    nextDrop -= dt;
    if (S.litter.length > 8 && clock - lastPlastic > 45) { lastPlastic = clock; say(SAY.plastic); }
    folk.forEach(function (w) {
      if (w.st === 'walk') {
        w.x += w.dir * w.speed * dt;
        if (w.x > W + 50) { w.x = -50; w.has = true; w.hi.style.display = ''; }
        if (w.x < -50) { w.x = W + 50; w.has = true; w.hi.style.display = ''; }
      } else if (w.st === 'tobin') {
        var dxb = w.bx - w.x; w.dir = dxb > 0 ? 1 : -1; w.x += w.dir * w.speed * 1.3 * dt;
        if (Math.abs(dxb) < 10 * k) { w.st = 'bin'; w.t = 1.8; core.spot(w.el, 4200, 'Someone puts rubbish in a bin'); }
      } else {
        w.t -= dt;
        if (w.t <= 0) {
          if (w.st === 'bin') binIn(w);
          else if (w.st === 'drop') { w.has = false; w.hi.style.display = 'none'; dropLitter(w.x + w.dir * 10 * k, Math.min(H * 0.768, w.y + 3)); say(SAY.litter); }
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
      // someone remembers the bin: they walk to the nearest one and put it in
      var bp = binPos().sort(function (a, b) { return Math.abs(a.x - w.x) - Math.abs(b.x - w.x); })[0];
      if (bp && Math.abs(bp.x - w.x) < W * 0.4) { w.st = 'tobin'; w.bx = bp.x; w.bi = bp.i; }
      else { w.has = false; w.hi.style.display = 'none'; S.kind = Math.min(100, S.kind + 0.4); core.hearts(w.x, w.y - 50); showMeter(); }
    } else if (w.y > H * 0.74 && Math.random() < 0.45) { w.st = 'throw'; w.t = 2.6; core.spot(w.el, 5200, 'Someone is throwing rubbish into the river'); }
    else { w.st = 'drop'; w.t = 2.4; core.spot(w.el, 5200, 'Someone is littering'); }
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
  var ROAD_EDGE = 0.935;
  // each stray has its own life: it wanders, stops to rest, follows a person, goes to drink, or sleeps in a shelter
  function nextAct(s) {
    s.sheltered = false; s.el.classList.remove('napping');
    var r = Math.random();
    if (r < 0.1) { s.st = 'idle'; s.t = rand(1.5, 3.5); return; }
    if (r < 0.2) {
      s.t = rand(8, 16);
      if (S.shelters && Math.random() < Math.min(0.9, 0.35 + 0.2 * S.shelters)) {
        var sx = W * SHELTER_X[Math.floor(Math.random() * S.shelters)];
        s.st = 'shelter'; s.tx = sx + rand(-12, 12) * k; s.ty = H * 0.738; return;
      }
      s.st = 'rest'; s.el.classList.add('napping'); return;
    }
    if (r < 0.3 && S.care >= 60) { s.st = 'wander'; s.tx = W * 0.36 + rand(-20, 20) * k; s.ty = H * 0.735; s.t = 14; return; }
    if (r < 0.55 && folk.length) { var w = pick(folk); s.st = 'wander'; s.tx = Math.max(30, Math.min(W - 30, w.x + rand(-40, 40) * k)); s.ty = H * rand(0.715, 0.76); s.t = 12; return; }
    s.st = 'wander'; s.t = 14;
    s.tx = Math.max(30, Math.min(W - 30, s.x + rand(-220, 220) * k)); s.ty = H * rand(0.665, 0.76);
  }
  function strayArrive(s) {
    if (s.st === 'tobowl') { s.st = 'drink'; s.t = 7; s.thirst = 0; s.dir = s.bx > s.x ? 1 : -1; return; }
    if (s.st === 'clear') { s.st = 'idle'; s.t = rand(4, 8); return; }
    if (s.st === 'shelter') {
      s.st = 'rest'; s.sheltered = true; s.t = rand(12, 24); s.el.classList.add('napping');
      S.kind = Math.min(100, S.kind + 0.25); showMeter();
      if (clock - sheltersaid > 70) { sheltersaid = clock; say(SAY.sheltered); }
      return;
    }
    nextAct(s);
  }
  var sheltersaid = -99;
  function stepStrays(dt) {
    var wp = S.care >= 60 ? W * 0.36 : -1;
    var veh = window.keRoad ? window.keRoad.vehicles() : [];
    strays.forEach(function (s) {
      s.thirst = Math.min(1, s.thirst + dt * 0.012 * (hot() ? 1.6 : 1) * (1 - S.care / 150));
      if (wp > 0 && Math.abs(s.x - wp) < 46 * k && s.thirst > 0.3) s.thirst = 0;
      if (s.thirst > 0.75 && clock - lastThirst > 40) { lastThirst = clock; core.spot(s.el, 5000); say(SAY.thirsty); }
      tagStray(s);
      s.t -= dt;
      var calm = s.st === 'wander' || s.st === 'idle' || s.st === 'rest' || s.st === 'shelter';
      // they notice a vehicle coming and step off the road to let it pass
      if (calm && s.y < H * B.tarBot) {
        var coming = veh.some(function (v) { var d = (s.x - v.x) * v.dir; return d > 0 && d < 300 * k; });
        // a dozing cow takes a moment to notice, and the traffic waits for it
        if (coming && !s.alert) s.alert = clock + (s.type === 'cow' ? rand(1.5, 4) : s.type === 'dog' ? rand(0.3, 1.5) : rand(0.2, 1)) * (s.st === 'rest' ? 1.6 : 1);
        if (!coming) s.alert = 0;
        if (coming && clock >= s.alert) { s.alert = 0; s.st = 'clear'; s.tx = s.x + rand(-60, 60) * k; s.ty = H * rand(0.72, 0.735); s.sheltered = false; s.el.classList.remove('napping'); }
      }
      if (s.st === 'wander' || s.st === 'shelter' || s.st === 'clear' || s.st === 'tobowl') {
        var sp = s.speed * (s.thirst > 0.75 ? 0.6 : 1) * (s.st === 'clear' ? 3 : 1);
        var dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy);
        if (d < 3) strayArrive(s);
        else {
          s.x += dx / d * sp * dt; s.y += dy / d * sp * dt * 0.8;
          if (Math.abs(dx) > 2) s.dir = dx > 0 ? 1 : -1;
          if (s.st === 'wander' && s.t <= 0) nextAct(s);
        }
      } else if (s.st === 'idle' || s.st === 'rest') {
        if (s.t <= 0) nextAct(s);
      } else if (s.st === 'flee') {
        s.x += s.dir * 70 * dt;
        if (s.t <= 0 || s.x < 20 || s.x > W - 20) { s.st = 'idle'; s.t = rand(3, 6); s.el.classList.remove('scared'); }
      } else if (s.st === 'drink') {
        if (s.t <= 0) { s.st = 'idle'; s.t = rand(2, 5); if (s.bowl) { s.bowl.remove(); s.bowl = null; } }
      }
      s.y = Math.max(H * 0.658, Math.min(H * 0.765, s.y));
      s.x = Math.max(16, Math.min(W - 16, s.x));
      placeStray(s);
    });
    nextShoo -= dt;
    if (shooer) {
      var sh = shooer;
      if (clock < S.until.cruel && sh.st !== 'go') { sh.st = 'go'; sh.dir = sh.x < W / 2 ? -1 : 1; sh.el.querySelector('.stick').style.display = 'none'; }
      if (sh.st === 'come') {
        sh.x += sh.dir * 24 * dt;
        if (Math.abs(sh.x - sh.target.x) < 46 * k) { sh.st = 'wave'; sh.t = 3; core.spot(sh.el, 5200, 'Someone is shooing a stray away'); core.spot(sh.target.el, 5200, 'A stray is being driven away'); }
      } else if (sh.st === 'wave') {
        sh.t -= dt;
        if (sh.t <= 0) {
          var a = sh.target; a.st = 'flee'; a.t = 5; a.el.classList.remove('napping'); a.dir = a.x < sh.x ? -1 : 1; a.el.classList.add('scared');
          core.flash('fx', at(a.x, a.y - 56 * k, k, '<text text-anchor="middle" font-size="22" font-weight="800" fill="#c9552b">!</text>'), 'rise-in', 1600);
          sh.st = 'go'; sh.dir = sh.x < W / 2 ? -1 : 1; say(SAY.shoo);
        }
      } else {
        sh.x += sh.dir * 28 * dt;
        if (sh.x < -60 || sh.x > W + 60) { sh.el.remove(); shooer = null; return; }
      }
      sh.el.__y = sh.y;
      sh.el.setAttribute('transform', 'translate(' + sh.x.toFixed(1) + ' ' + sh.y.toFixed(1) + ') scale(' + (sh.dir * k * dp(sh.y)).toFixed(3) + ' ' + (k * dp(sh.y)).toFixed(3) + ')');
    } else if (nextShoo <= 0 && !core.still()) {
      nextShoo = rand(35, 60) * (1 + S.kind / 25 + S.care / 30);
      if (clock < S.until.cruel || Math.random() < (S.kind + S.care) / 150) { careForStrays(true); return; }
      var calm = strays.filter(function (s) { return (s.st === 'wander' || s.st === 'idle') && s.x > 60 && s.x < W - 60; });
      if (!calm.length) return;
      var t = pick(calm), left = t.x > W / 2;
      var sx = left ? t.x + 200 * k : t.x - 200 * k;
      shooer = { x: Math.max(-40, Math.min(W + 40, sx)), y: t.y - 4, dir: left ? -1 : 1, st: 'come', target: t, t: 0 };
      shooer.el = stand_(shooPerson(), 't-walker t-hit', shooer.y);
    }
  }
  // a volunteer sets down water; the strays come to drink
  function careForStrays(quiet) {
    var s = strays.slice().sort(function (a, b) { return b.thirst - a.thirst; })[0];
    if (!s) return false;
    // the volunteer sets the bowl on the pavement, not in the road, and the stray walks up to it
    var bx = Math.max(40, Math.min(W - 40, s.x + rand(-60, 60) * k)), by = H * 0.735;
    core.spot(s.el, 6000, 'A volunteer sets down water for a thirsty stray'); s.st = 'tobowl'; s.t = 20; s.tx = bx - 28 * k; s.ty = by; s.bx = bx; s.el.classList.remove('napping'); s.sheltered = false;
    crewMember(bx + 34 * k, by + 2, 'bowl', 9000);
    s.bowl = stand_(at(bx, by + 2, k * dp(by) * 1.2, '<ellipse rx="11" ry="4" fill="#B5623F"/><ellipse cy="-1" rx="8.5" ry="2.6" fill="#8fcbcd"/>'), '', by + 3);
    core.hearts(s.x, s.y - 40 * k);
    S.kind = Math.min(100, S.kind + 1);
    say(SAY.bowl); showMeter();
    return true;
  }

  /* ---------- the street trees, and the crews who cut them back too hard ---------- */
  // S.crown is how full the tree is; S.green is how healthy its leaves are: dry and brown, or green, or dead and bare
  function setCrown(t) {
    var g = S.green[t.i] == null ? 1 : S.green[t.i], d = 1 - g, dead = g < 0.12;
    t.crown.style.transformBox = 'fill-box'; t.crown.style.transformOrigin = '50% 100%';
    t.crown.style.transform = 'scale(' + ((0.3 + 0.7 * S.crown[t.i]) * (0.72 + 0.28 * g)).toFixed(3) + ')';
    t.crown.style.filter = d > 0.02 ? 'sepia(' + Math.min(1, d * 1.15).toFixed(2) + ') saturate(' + (1 - d * 0.45).toFixed(2) + ') hue-rotate(' + (-d * 22).toFixed(0) + 'deg) brightness(' + (1 + d * 0.12).toFixed(2) + ')' : '';
    t.crown.style.opacity = dead ? '0' : '1';
    if (t.bare) t.bare.style.opacity = dead ? '1' : '0';
  }
  var dryT = 0;
  function stepTrees(dt) {
    trees.forEach(function (t) {
      var regrow = (0.004 + S.kind * 0.0002) * dt * (clock < S.until.prune ? 3 : 1);
      if (crew && crew.tree === t && crew.st === 'cut') return;
      if (S.crown[t.i] < 1) { S.crown[t.i] = Math.min(1, S.crown[t.i] + regrow); setCrown(t); }
      // leaves slowly recover only where people care (a dead tree needs a new planting to wake)
      var gr = S.green[t.i] == null ? 1 : S.green[t.i];
      if (gr >= 0.12 && gr < 1) { S.green[t.i] = Math.min(1, gr + (S.kind * 0.0004 + S.planted * 0.0008) * dt); setCrown(t); }
    });
    dryT -= dt; if (dryT <= 0) { dryT = 2; dryFar(); }
    nextPrune -= dt;
    if (crew) {
      var c = crew;
      if (clock < S.until.prune && c.st !== 'go') { c.st = 'go'; c.dir = c.x < W / 2 ? -1 : 1; say(SAY.pruneStop); }
      if (c.st === 'come') {
        c.x += c.dir * 30 * dt;
        if (Math.abs(c.x - c.tree.x) < 40 * k) { c.st = 'cut'; c.t = 8; core.spot(c.el, 6000, 'A worker is pruning a street tree too hard'); core.spot(c.tree.el, 6000, 'A street tree is being cut back'); say(SAY.prune); }
      } else if (c.st === 'cut') {
        c.t -= dt;
        S.crown[c.tree.i] = Math.max(0, S.crown[c.tree.i] - dt * 0.1); setCrown(c.tree);
        if (Math.random() < dt * 3) core.flash('fx', at(c.tree.x + rand(-22, 22) * k, H * 0.69, k, '<g class="rise-in"><ellipse rx="6" ry="3" fill="#6e8a55"/></g>'), '', 900);
        if (c.t <= 0) { c.st = 'go'; c.dir = c.x < W / 2 ? -1 : 1; }
      } else {
        c.x += c.dir * 38 * dt;
        if (c.x < -60 || c.x > W + 60) { c.el.remove(); crew = null; return; }
      }
      c.el.__y = c.y;
      c.el.setAttribute('transform', 'translate(' + c.x.toFixed(1) + ' ' + c.y.toFixed(1) + ') scale(' + (c.dir * k * dp(c.y)).toFixed(3) + ' ' + (k * dp(c.y)).toFixed(2) + ')');
    } else if (nextPrune <= 0 && !core.still()) {
      nextPrune = rand(50, 80) * (1 + S.kind / 40);
      if (clock < S.until.prune) return;
      var full = trees.filter(function (t) { return S.crown[t.i] > 0.8 && (S.green[t.i] == null || S.green[t.i] > 0.4); });
      if (!full.length) return;
      var tr = pick(full), left = tr.x > W / 2;
      crew = { x: left ? tr.x + 240 * k : tr.x - 240 * k, y: H * 0.735, dir: left ? -1 : 1, st: 'come', tree: tr, t: 0 };
      crew.el = stand_('<rect x="-24" y="-66" width="50" height="70" fill="transparent"/>' + core.worker('saw'), 't-crew t-hit', crew.y);
    }
  }

  /* ---------- the sewage pipe ---------- */
  function stepSewage(dt) {
    var base = Math.max(0.25, 1 - S.kind / 130) * (1 - S.plant / 100 * 0.93), flow = clock < S.until.dump ? Math.min(base, 0.2) : base;
    var sew = $('sew');
    if (sew) { sew.style.opacity = (0.25 + 0.75 * flow).toFixed(2); sew.classList.toggle('treated', S.plant >= 100); }
    core.hurtRiver(0.02 * flow * dt);
    // the town's air: smoke and fumes ease as trees are planted, the plant is built and people grow kinder
    var clean = Math.min(1, S.planted * 0.09 + S.far * 0.03 + S.verge * 0.04 + S.rail * 0.01 + S.bank * 0.01 + S.roof * 0.06 + S.plant / 100 * 0.35 + S.kind / 100 * 0.25 + S.bins * 0.02);
    if (S.plant > 0 && window.keGrow && window.keGrow.state().water < 0.75) core.healRiver(0.06 * (S.plant / 100) * dt);
    var smog = 0.22 * (1 - clean);
    window.keTownSmog = smog;
    var sm = $('t-smoke'); if (sm) sm.style.opacity = (1 - clean * 0.85).toFixed(2);
    if (Math.abs(smog - lastSmog) > 0.004) { lastSmog = smog; core.repaint(); }
  }

  /* ---------- real fixes: the plant, bins, street trees, the vet camp ---------- */
  // The treatment plant is built ON the river. A pipe from each drain runs into it, and clean water pours out the far side.
  function drawPlant() {
    var mid = $('town-mid'), old = $('t-plant');
    if (!mid) return;
    if (old) old.remove();
    var p = S.plant / 100;
    if (p <= 0) return;
    var cx = W * 0.3, by = H * 0.872, s = k * 0.95, done = p >= 1, o = '';
    var pipes = [W * 0.13, W * 0.86], y0 = H * 0.806;
    var yIn = by - 8 * s;
    // the two intake pipes, grey on the outside with the raw sewage still moving inside
    // the plant stands on the left bank. The left drain runs a short pipe straight to it; the right drain's pipe runs the whole way along the water's edge
    pipes.forEach(function (x, j) {
      var d = j ? 'M' + x + ' ' + y0 + ' C' + x + ' ' + (yIn - 10 * s) + ' ' + (x - 40 * s) + ' ' + yIn + ' ' + (x - 90 * s) + ' ' + yIn + ' L' + (cx + 112 * s) + ' ' + yIn
                : 'M' + x + ' ' + y0 + ' C' + x + ' ' + (yIn - 10 * s) + ' ' + (x + 20 * s) + ' ' + yIn + ' ' + (x + 60 * s) + ' ' + yIn + ' L' + (cx - 112 * s) + ' ' + yIn;
      o += '<path d="' + d + '" stroke="#5f6264" stroke-width="' + 11 * s + '" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path class="chan" d="' + d + '" stroke="#7a5b35" stroke-width="' + 5 * s + '" fill="none" stroke-dasharray="9 9" stroke-linecap="round"/>';
    });
    var st = function (min, html) { return p >= min ? '<g class="pl-st">' + html + '</g>' : ''; };
    o += '<g transform="translate(' + cx.toFixed(1) + ' ' + by.toFixed(1) + ') scale(' + s + ')">' +
      // foundation on piles standing in the water
      '<rect x="-122" y="-9" width="248" height="9" fill="#8e9794"/>' + [-110, -70, -30, 10, 50, 90, 118].map(function (x) { return '<rect x="' + x + '" y="0" width="5" height="12" fill="#5d6361"/>'; }).join('') +
      st(0.25, '<rect x="-112" y="-34" width="50" height="26" fill="#cfd8d6"/><ellipse cx="-87" cy="-34" rx="25" ry="6" fill="#8fb8c0"/><path d="M-100 -16 h26" stroke="#9aa8a5" stroke-width="2"/>') +
      st(0.5, '<rect x="-54" y="-34" width="50" height="26" fill="#cfd8d6"/><ellipse cx="-29" cy="-34" rx="25" ry="6" fill="#8fb8c0"/><circle class="bub" cx="-36" cy="-36" r="2" fill="#e4ecea"/><circle class="bub b2" cx="-24" cy="-37" r="2.4" fill="#e4ecea"/><circle class="bub b3" cx="-16" cy="-35" r="1.8" fill="#e4ecea"/>') +
      st(0.75, '<rect x="8" y="-46" width="64" height="38" fill="#d9d2c3"/><rect x="4" y="-52" width="72" height="8" fill="#8a6a4a"/><rect x="58" y="-72" width="9" height="22" fill="#8a7a6a"/><rect x="16" y="-38" width="9" height="12" fill="#8fb8c0"/><rect x="32" y="-38" width="9" height="12" fill="#8fb8c0"/><rect x="48" y="-26" width="12" height="18" fill="#6b4b30"/>') +
      st(1, '<rect x="80" y="-22" width="42" height="14" fill="#8a6b4a"/><rect x="82" y="-26" width="38" height="6" fill="#5f7d55"/>' + [86, 94, 102, 110, 116].map(function (x, i) { return '<path d="M' + x + ' -26 q' + (i % 2 ? 3 : -3) + ' -16 ' + (i % 2 ? 1 : -1) + ' -30" stroke="#587a48" stroke-width="2.4" fill="none"/><ellipse cx="' + (x + (i % 2 ? 1 : -1)) + '" cy="-58" rx="1.8" ry="4" fill="#6b4b30"/>'; }).join('')) +
      (S.plantUp >= 1 ? '<rect x="112" y="-20" width="11" height="12" fill="#5f7d55"/><rect x="-122" y="-20" width="9" height="12" fill="#5f7d55"/>' : '') +
      (S.plantUp >= 2 ? '<rect x="12" y="-60" width="22" height="6" fill="#2c4a63" transform="skewX(-18)"/><rect x="40" y="-60" width="22" height="6" fill="#2c4a63" transform="skewX(-18)"/>' : '') +
      (S.plantUp >= 3 ? '<circle cx="-62" cy="-48" r="7" fill="#3f8a52"/><path d="M-66 -48 l3 3 l6 -6" stroke="#fff" stroke-width="2" fill="none"/>' : '') +
      (done ? '' : '<path d="M-122 -50 L126 -2 M126 -50 L-122 -2" stroke="#b5623f" stroke-width="2" stroke-dasharray="5 4" opacity=".55"/>') +
      '<rect class="t-plantb t-hit" x="-130" y="-78" width="262" height="96" fill="transparent"/></g>';
    if (done) {
      // clean water leaves the plant on the downstream side and spreads into the river
      var ox = cx + 8 * s;
      o += '<g class="cleanout"><rect x="' + (ox - 4 * s) + '" y="' + (by + 1 * s) + '" width="' + 22 * s + '" height="' + 6 * s + '" rx="2" fill="#8e9794"/><ellipse class="cplume" cx="' + (ox + 40 * s) + '" cy="' + (by + 24 * s) + '" rx="' + 90 * s + '" ry="' + 10 * s + '" fill="#8fcbcd"/>' +
        [0, 1, 2].map(function (n) { return '<circle class="drip" style="fill:#bfe6e6;animation-delay:-' + n * 0.3 + 's" cx="' + (ox + 7 * s) + '" cy="' + (by + 8 * s) + '" r="' + 2.6 * s + '"/>'; }).join('') + '</g>';
    }
    mid.insertAdjacentHTML('beforeend', '<g id="t-plant" class="' + (done ? 'done' : 'building') + '">' + o + '</g>');
  }
  var waterPointDrawn = false;
  function drawWaterPoint() {
    waterPointDrawn = false;
    if (S.care < 60 || !$('t-litter')) return;
    waterPointDrawn = true;
    add('t-litter', at(W * 0.36, H * 0.74, k * dp(H * 0.74) * 1.4, '<rect x="-12" y="-9" width="24" height="9" rx="2" fill="#8a6b4a"/><ellipse cy="-9" rx="13" ry="3.6" fill="#8fcbcd"/>'));
  }
  function buildPlant(b) {
    if (!rest(b, 'plant')) return;
    if (S.plant >= 100) {
      if (S.plantUp >= 3) { say(SAY.upMax); return; }
      S.plantUp++; core.healRiver(4); S.kind = Math.min(100, S.kind + 0.5);
      drawPlant(); crewMember(W * 0.3 + 40 * k, H * 0.762, 'spade'); core.hearts(W * 0.3, H * 0.8);
      say(SAY.up[S.plantUp - 1]); showMeter(); return;
    }
    S.plant = Math.min(100, S.plant + 12);
    S.kind = Math.min(100, S.kind + 0.5);
    // every stage cleans the river a little: the drains that fed it now run into the plant instead
    core.healRiver(S.plant >= 100 ? 8 : 3.5);
    drawPlant(); plantLabel();
    crewMember(W * 0.3 + (S.plant % 24 ? -40 : 40) * k, H * 0.762, 'spade');
    core.hearts(W * 0.3, H * 0.8);
    say(S.plant >= 100 ? SAY.built : SAY.build); showMeter();
  }
  function putUpBin(b) {
    if (!rest(b, 'bins')) return;
    if (S.bins >= MORE_BINS.length) { say('There are bins all along the street now.'); return; }
    var x = W * MORE_BINS[S.bins];
    addBinEl(S.bins); S.bins++;
    crewMember(Math.max(24, x - 16 * k), H * 0.735, 'bag');
    S.kind = Math.min(100, S.kind + 0.5);
    say(SAY.bin); showMeter();
  }
  function plantStreetTree() {
    if (S.planted >= MORE_TREES.length) { say('The street is lined with trees now. Keep them watered and let them grow.'); return; }
    var f = MORE_TREES[S.planted];
    S.trees.push(f); S.crown.push(0); S.green.push(0.75); S.planted++;
    // the street trees that were dry turn greener, and a dead one wakes with new leaves
    var woke = false;
    trees.forEach(function (t) { var g = S.green[t.i]; if (g == null || g >= 1) return; if (g < 0.12) woke = true; S.green[t.i] = Math.min(1, (g < 0.12 ? 0.3 : g) + 0.28); setCrown(t); core.spot(t.el, 4500); });
    addTreeEl(S.trees.length - 1);
    crewMember(Math.max(24, W * f - 16 * k), H * 0.76, 'spade');
    core.hearts(W * f, H * 0.69);
    S.kind = Math.min(100, S.kind + 1);
    say(woke ? SAY.treeWake : SAY.tree); showMeter();
  }
  /* ---------- greening the town, step by step ---------- */
  var FAR_TREES = [.16, .245, .38, .49, .62, .73, .83, .93], RAIL = [.05, .17, .29, .41, .53, .65, .77, .9], BANK = [.06, .46, .56, .66, .77, .92];
  var PHASES = [
    { id: 'tree', label: 'Plant a street tree', done: function () { return S.planted >= MORE_TREES.length; } },
    { id: 'far', label: 'Plant trees on the far footpath', done: function () { return S.far >= FAR_TREES.length; } },
    { id: 'verge', label: 'Make a green path', done: function () { return S.verge >= 2; } },
    { id: 'rail', label: 'Hang planters on the railing', done: function () { return S.rail >= RAIL.length; } },
    { id: 'bank', label: 'Plant the river bank', done: function () { return S.bank >= BANK.length; } },
    { id: 'roof', label: 'Green the rooftops', done: function () { return S.roof >= 1; } },
    { id: 'help', label: 'How you can help', done: function () { return false; } }
  ];
  function phase() { return PHASES.filter(function (p) { return !p.done(); })[0]; }
  function plantLabel() {
    var b = panel.querySelector('[data-town="plant"]'), en = S.plant > 0 ? 'Upgrade the treatment plant' : 'Build a treatment plant';
    if (!b || b.getAttribute('data-en') === en) return;
    b.setAttribute('data-en', en); b.textContent = T(en);
  }
  function greenLabel() {
    var b = panel.querySelector('[data-town="tree"]'), en = phase().label;
    if (!b || b.getAttribute('data-en') === en) return;
    b.setAttribute('data-en', en); b.textContent = T(en);
  }
  function pop(layer, html) { var l = $(layer); if (l) l.insertAdjacentHTML('beforeend', '<g class="pop">' + html + '</g>'); }
  var farTree = function (f, i) { var y = H * 0.634; return at(W * f, y, k * dp(y) * 2, '<ellipse cy="1" rx="22" ry="4" fill="rgba(0,0,0,.14)"/>' + FTREE(i).replace(/data-b="[^"]*"/, 'data-b="0"')); };
  var tuft = function (x, y, s) { return at(x, y, s, '<path d="M-6 0 q-1 -9 -4 -12 M0 0 q0 -11 1 -15 M6 0 q1 -8 5 -11" stroke="#587a48" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-9" cy="-12" r="1.8" fill="#f2c94c"/><circle cx="10" cy="-11" r="1.8" fill="#e9a3b4"/>'); };
  function vergeHtml(j) {
    var y = j ? H * 0.757 : H * 0.641, h = j ? H * 0.013 : H * 0.011, out = '<rect y="' + y + '" width="' + W + '" height="' + h + '" fill="#79a05f"/><rect y="' + y + '" width="' + W + '" height="2" fill="#92b878"/>';
    for (var x = 14 * k; x < W; x += 46 * k) out += tuft(x + (j ? 18 * k : 0), y + h, k * dp(y) * 1.2);
    return out;
  }
  var planterHtml = function (f) { var y = H * 0.774; return at(W * f, y, k * dp(y) * 1.6, '<rect x="-16" y="-12" width="32" height="12" rx="2" fill="#8a6b4a"/><ellipse cy="-14" rx="16" ry="8" fill="#5f7d55"/><circle cx="-8" cy="-19" r="3" fill="#e9a3b4"/><circle cx="2" cy="-21" r="3" fill="#f2c94c"/><circle cx="9" cy="-18" r="3" fill="#e9a3b4"/>'); };
  var reedHtml = function (f, i) { var y = H * 0.806; return at(W * f, y, k * dp(y) * 1.8, [-12, -5, 2, 9, 15].map(function (x, n) { return '<path d="M' + x + ' 0 q' + (n % 2 ? 4 : -4) + ' -18 ' + (n % 2 ? 2 : -2) + ' -34" stroke="#587a48" stroke-width="2.4" fill="none"/><ellipse cx="' + (x + (n % 2 ? 2 : -2)) + '" cy="-36" rx="2.2" ry="5" fill="#6b4b30"/>'; }).join('') + '<path d="M-20 0 q6 -14 10 0 M12 0 q6 -12 10 0" stroke="#6f9158" stroke-width="2.4" fill="none"/>'); };
  function drawGreen() {
    for (var i = 0; i < S.far; i++) $('town-back').insertAdjacentHTML('beforeend', farTree(FAR_TREES[i], i));
    for (var j = 0; j < S.verge; j++) $('town-back').insertAdjacentHTML('beforeend', vergeHtml(j));
    for (i = 0; i < S.rail; i++) $('town-front').insertAdjacentHTML('beforeend', planterHtml(RAIL[i]));
    for (i = 0; i < S.bank; i++) $('town-mid').insertAdjacentHTML('beforeend', reedHtml(BANK[i], i));
    $('town-back').classList.toggle('roofs-green', S.roof >= 1);
    greenLabel(); plantLabel();
  }
  function greenNext(b) {
    if (!rest(b, 'tree')) return;
    var p = phase().id;
    if (p === 'tree') { plantStreetTree(); }
    else if (p === 'far') {
      var f = FAR_TREES[S.far]; pop('town-back', farTree(f, S.far)); S.far++;
      crewMember(Math.max(24, W * f - 16 * k), H * 0.712, 'spade'); core.hearts(W * f, H * 0.6);
      S.kind = Math.min(100, S.kind + 1); say(SAY.far);
    } else if (p === 'verge') {
      pop('town-back', vergeHtml(S.verge)); crewMember(W * (S.verge ? 0.7 : 0.3), H * (S.verge ? 0.762 : 0.716), 'spade'); S.verge++;
      S.kind = Math.min(100, S.kind + 1.5); say(SAY.verge[Math.min(1, S.verge - 1)]);
    } else if (p === 'rail') {
      var r = RAIL[S.rail]; pop('town-front', planterHtml(r)); S.rail++;
      crewMember(Math.max(24, W * r - 18 * k), H * 0.762, 'bag'); core.hearts(W * r, H * 0.74);
      S.kind = Math.min(100, S.kind + 1); say(SAY.rail);
    } else if (p === 'bank') {
      var q = BANK[S.bank]; pop('town-mid', reedHtml(q, S.bank)); S.bank++;
      crewMember(Math.max(24, W * q - 18 * k), H * 0.762, 'spade'); core.hearts(W * q, H * 0.79);
      core.healRiver(1.5); S.kind = Math.min(100, S.kind + 1); say(SAY.bank);
    } else if (p === 'roof') {
      S.roof = 1; $('town-back').classList.add('roofs-green'); core.hearts(W * 0.5, H * 0.4);
      S.kind = Math.min(100, S.kind + 3); say(SAY.roof);
    } else {
      // everything the game can do is done: what is left needs real people
      say(SAY.help[S.help % SAY.help.length]); S.help++; core.hearts(W * 0.5, H * 0.6);
      S.kind = Math.min(100, S.kind + 0.3);
    }
    greenLabel(); showMeter();
  }
  function buildShelter(b) {
    if (!rest(b, 'shelter')) return;
    if (S.shelters >= SHELTER_X.length) { say(SAY.shelterFull); return; }
    var i = S.shelters++;
    addShelter(i);
    crewMember(Math.max(24, W * SHELTER_X[i] - 26 * k), H * 0.76, 'spade');
    core.hearts(W * SHELTER_X[i], H * 0.7);
    S.kind = Math.min(100, S.kind + 1.5);
    say(SAY.shelter); showMeter();
  }
  function vetCamp(b) {
    if (!rest(b, 'vet')) return;
    var s = strays[0] || { x: W * 0.5, y: H * 0.74 }, was = S.care;
    if (tent) tent.remove();
    tent = stand_('<g class="arrive">' + at(s.x, Math.max(H * 0.712, Math.min(s.y, H * 0.765)) + 2, k * dp(s.y) * 1.3, '<path d="M-34 0 L0 -50 L34 0Z" fill="#f5efe6" stroke="#3f9a5a" stroke-width="2.5"/><rect x="-9" y="-26" width="18" height="4.4" fill="#3f9a5a"/><rect x="-2.2" y="-33" width="4.4" height="18" fill="#3f9a5a"/>') + '</g>');
    var mine = tent; setTimeout(function () { mine.remove(); if (tent === mine) tent = null; }, 14000);
    crewMember(Math.max(24, s.x - 30 * k), s.y + 3, 'bag', 12000);
    crewMember(Math.min(W - 24, s.x + 30 * k), s.y + 4, 'bowl', 12000);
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
    S.until[name] = clock + 1e9;
    S.kind = Math.min(100, S.kind + (was ? 0.5 : 3));
    if (!guideEls[name] && !core.still()) {
      var cast = PLACARDS[name].slice().sort(function () { return Math.random() - 0.5; });
      guideEls[name] = stand_('<g class="arrive">' + spots().map(function (p, i) {
        return '<g class="held" style="animation-delay:-' + (i * 0.4).toFixed(1) + 's">' + at(p[0], p[1], k * dp(p[1]), core.marcher(cast[i % cast.length])) + '</g>';
      }).join('') + '</g>');
    }
    say(SAY[sayKey]); showMeter();
  }
  var SPOTS = {
    litter: function () { return [[W * 0.1, H * 0.735], [W * 0.9, H * 0.75]]; },
    dump: function () { return [[W * 0.13 + 30 * k, H * 0.745], [W * 0.86 - 30 * k, H * 0.745]]; },
    cruel: function () { var s = strays[0] ? strays[0].x : W * 0.5; return [[Math.max(40, s - 34 * k), H * 0.735], [Math.min(W - 40, s + 38 * k), H * 0.75]]; },
    prune: function () { var t = trees[1] ? trees[1].x : W * 0.5; return [[t - 34 * k, H * 0.735], [t + 34 * k, H * 0.75]]; }
  };
  function stepGuides() {
    Object.keys(S.until).forEach(function (name) {
      var el = guideEls[name], left = Math.max(0, Math.ceil(S.until[name] - clock)), b = BUTTONS[name];
      if (b && b.left !== left) {
        b.left = left;
        b.el.setAttribute('aria-pressed', String(left > 0));
        b.el.textContent = left > 0 ? T(b.on) + (left > 1e6 ? '' : ' · ' + left + 's') : T(b.off);
      }
      if (!left && el) { el.firstChild.setAttribute('class', 'leave'); setTimeout(function () { el.remove(); }, 2700); guideEls[name] = null; }
    });
  }

  // the town's health follows the air, the river and the land, and gets better only as they do
  function stepHealth(dt) {
    var st = window.keGrow ? window.keGrow.state() : { air: 0, water: 0, land: 0 };
    var smog = Math.min(1, (window.keTownSmog || 0) / 0.22);
    var airBad = 1 - Math.min(1, 0.5 * st.air + 0.5 * (1 - smog));
    var waterBad = (1 - st.water) * (1 - S.plant / 100 * 0.7);
    var landBad = 1 - st.land;
    var P = 0.45 * airBad + 0.35 * waterBad + 0.2 * landBad;
    var target = 0.03 + 0.45 * P;
    H_.sick += (target - H_.sick) * Math.min(1, dt * 0.05);
    // lives are lost only while pollution is high, and the count never goes back down
    H_.acc += Math.max(0, P - 0.45) * 0.02 * dt;
    while (H_.acc >= 1) { H_.acc -= 1; H_.lost++; if (clock - H_.saidLost > 60) { H_.saidLost = clock; say(SAY.lost); } }
    if (H_.sick > 0.3 && clock - H_.said > 150) { H_.said = clock; say(SAY.illness); }
  }
  function showHealth() {
    if (!hmeter) return;
    var sick = Math.round(POP * H_.sick);
    hmeter.querySelector('b').textContent = Math.round(100 - H_.sick * 100) + '% ' + T('well');
    hmeter.querySelector('i').style.width = (100 - H_.sick * 100) + '%';
    hmeter.querySelector('.health-note').textContent = T('Sick') + ': ' + sick + ' / 1,000 · ' + T('Lives lost') + ': ' + H_.lost + ' (' + T('simulated') + ')';
  }
  function showMeter() {
    if (!meter) return;
    showHealth();
    meter.querySelector('b').textContent = Math.round(S.kind) + '% ' + T('kind');
    meter.querySelector('i').style.width = S.kind + '%';
  }

  /* ---------- the camera ---------- */
  function applyPan(instant) {
    if (!$('fgb')) return;
    var town = view === 'town';
    if (instant) svg.classList.add('no-pan');
    // the town is on the left and the forest on the right, and the river runs from one to the other
    [$('traffic'), $('litter')].forEach(function (g) { if (g) g.style.transform = 'translateX(' + (town ? 0 : -W) + 'px)'; });
    [$('fgb'), $('fgf')].forEach(function (g) { if (g) g.style.transform = 'translateX(' + (town ? W : 0) + 'px)'; });
    ['town-back', 'town-mid', 'town-front'].forEach(function (id) { $(id).style.transform = 'translateX(' + (town ? 0 : -W * 0.9) + 'px)'; });
    core.setCam(town ? 0 : W);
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
    river: function (b) {
      if (!rest(b, 'river')) return;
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
    plant: buildPlant, bins: putUpBin, tree: greenNext, vet: vetCamp, shelter: buildShelter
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
    if (st) { var s = strays.filter(function (a) { return a.el === st; })[0];       if (s) { core.hearts(s.x, s.y - 40 * k); say('The ' + s.type + ' loves the kindness.'); if (s.st === 'wander' || s.st === 'idle' || s.st === 'rest') { s.st = 'drink'; s.t = 4; s.el.classList.remove('napping'); } } return; }
    if (t.closest('.junk')) return ACTIONS.river(panel.querySelector('[data-town="river"]'));
    if (t.closest('.t-plantb')) return ACTIONS.plant(panel.querySelector('[data-town="plant"]'));
    if (t.closest('.t-pipe')) return ACTIONS.dump();
    if (t.closest('.t-crew')) return ACTIONS.prune();
    if (t.closest('.t-tree')) { var tr = trees.filter(function (q) { return q.el === t.closest('.t-tree'); })[0]; if (tr) { S.crown[tr.i] = Math.min(1, S.crown[tr.i] + 0.15); if (S.green[tr.i] >= 0.12) S.green[tr.i] = Math.min(1, S.green[tr.i] + 0.06); setCrown(tr); core.hearts(tr.x, H * 0.69); say('Trees need shade, water and a gentle hand.'); } return; }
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

  window.keTown = { plantBox: function () { if (S.plant <= 0) return null; var s = k * 0.95; return { x0: W * 0.3 - 126 * s, x1: W * 0.3 + 126 * s }; }, roadAnimals: function () { return strays.filter(function (s) { return s.y < H * B.tarBot && s.st !== 'shelter'; }).map(function (s) { return { x: s.x, y: s.y }; }); }, active: function () { return view === 'town'; }, click: click, view: function () { return view; }, setView: setView };

  core.on('built', buildTown);
  core.on('restart', function () { S.kind = 0; S.litter = []; S.crown = [1, 1, 1]; S.green = [0.3, 0, 0.42]; S.trees = [.08, .52, .9]; S.plantUp = 0; S.binF = {}; S.binned = 0; S.vanAt = -99; S.planted = 0; S.far = 0; S.verge = 0; S.rail = 0; S.bank = 0; S.roof = 0; S.help = 0; S.bins = 0; S.plant = 0; S.care = 0; window.keTownSmog = 0; lastSmog = -1; S.until = { litter: 0, dump: 0, cruel: 0, prune: 0 }; S.shelters = 0; H_.sick = 0.05; H_.lost = 0; H_.acc = 0; H_.said = -99; H_.saidLost = -99; view = 'town'; greeted = false; panel.classList.add('view-town'); svg.classList.add('view-town'); clock = 0; });
  core.on('frame', function (dt) {
    if (!$('town-front')) return;
    clock += dt;
    S.kind = Math.max(0, S.kind - 0.004 * dt);
    if (!core.still()) { stepFolk(dt); stepStrays(dt); }
    stepTrees(dt); stepSewage(dt); stepGuides(); stepHealth(dt);
    if (Math.floor(clock) !== Math.floor(clock - dt)) showMeter();
  });
})();
