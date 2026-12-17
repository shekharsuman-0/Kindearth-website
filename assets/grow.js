/* Grow Mode: bring a damaged forest back to life.
   Plant trees and animals return to the land; clear the river and life returns to the water.
   Everything is drawn here. Nothing is saved or sent. */
(function () {
  var hero = document.querySelector('.hero');
  var box = document.querySelector('.grow-switch');
  var panel = document.querySelector('.grow-panel');
  if (!hero || !box || !panel) return;

  var svg = panel.querySelector('.game');
  var status = panel.querySelector('.grow-status');
  var toggle = box.querySelector('.toggle');
  var meters = { forest: panel.querySelector('[data-meter="forest"]'), river: panel.querySelector('[data-meter="river"]') };
  var done = panel.querySelector('.grow-done');

  var TREES = 16, LITTER = 12;
  var W, H, trees, cleared, litter, arrived, built = false;
  var $ = function (id) { return svg.querySelector('#' + id); };
  var rand = function (a, b) { return a + Math.random() * (b - a); };

  function add(parent, markup) {
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = markup;
    $(parent).appendChild(g);
    return g;
  }
  var at = function (x, y, s, inner) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + inner + '</g>'; };

  // blend two "#rrggbb" colours
  function mix(a, b, t) {
    var x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), out = 0;
    [16, 8, 0].forEach(function (s) { out |= Math.round(((x >> s) & 255) * (1 - t) + ((y >> s) & 255) * t) << s; });
    return '#' + (out + 0x1000000).toString(16).slice(1);
  }

  /* ---------- drawings (feet at 0,0) ---------- */
  var ART = {
    stump: '<path d="M-9 0 L-7 -12 H7 L9 0Z" fill="#7a5c42"/><ellipse cy="-12" rx="7" ry="2.6" fill="#c9a57b"/>',
    pine: '<rect x="-3" y="-20" width="6" height="20" fill="#4A3728"/><path d="M0 -78 L20 -44 H9 L24 -16 H-24 L-9 -44 H-20Z" fill="#5d7449"/>',
    round: '<rect x="-3" y="-28" width="6" height="28" fill="#4A3728"/><circle cy="-46" r="23" fill="#7E9266"/><circle cx="-13" cy="-36" r="14" fill="#6d8456"/>',
    blossom: '<rect x="-3" y="-28" width="6" height="28" fill="#4A3728"/><circle cy="-46" r="23" fill="#8aa070"/><g fill="#F0B3A6"><circle cx="-10" cy="-52" r="4"/><circle cx="8" cy="-57" r="4"/><circle cx="13" cy="-40" r="4"/><circle cx="-4" cy="-37" r="4"/></g>',

    bird: '<path class="flap" d="M-13 0 q6.5 -9 13 0 q6.5 -9 13 0" fill="none" stroke="#4A3728" stroke-width="3" stroke-linecap="round"/>',
    butterfly: '<g class="flap"><ellipse cx="-6" cy="-3" rx="6" ry="8" fill="#B5623F"/><ellipse cx="6" cy="-3" rx="6" ry="8" fill="#B5623F"/><circle cx="-6" cy="-4" r="2" fill="#F8E7C9"/><circle cx="6" cy="-4" r="2" fill="#F8E7C9"/></g><rect x="-1.2" y="-10" width="2.4" height="15" rx="1.2" fill="#4A3728"/>',
    rabbit: '<ellipse cx="0" cy="-11" rx="14" ry="11" fill="#e8ded0"/><circle cx="12" cy="-22" r="8" fill="#e8ded0"/><ellipse cx="9" cy="-36" rx="3.2" ry="10" fill="#e8ded0"/><ellipse cx="16" cy="-35" rx="3.2" ry="10" transform="rotate(14 16 -35)" fill="#d8cbb8"/><circle cx="-14" cy="-13" r="5" fill="#fff"/><circle cx="15" cy="-23" r="1.6" fill="#4A3728"/>',
    deer: '<g fill="#a9764f"><rect x="-22" y="-26" width="4.5" height="26"/><rect x="-12" y="-26" width="4.5" height="26"/><rect x="11" y="-26" width="4.5" height="26"/><rect x="20" y="-26" width="4.5" height="26"/><ellipse cy="-34" rx="29" ry="15"/><path d="M15 -40 L28 -66 L38 -62 L28 -32Z"/><ellipse cx="37" cy="-66" rx="12" ry="8"/><ellipse cx="28" cy="-75" rx="3" ry="8" transform="rotate(-35 28 -75)"/></g><g stroke="#4A3728" stroke-width="3" fill="none" stroke-linecap="round"><path d="M33 -73 L30 -90 M31 -82 L23 -89 M38 -73 L43 -90 M41 -82 L50 -88"/></g><circle cx="41" cy="-68" r="1.8" fill="#4A3728"/><g fill="#f5efe6"><circle cx="-12" cy="-40" r="2.4"/><circle cx="0" cy="-37" r="2.4"/><circle cx="-4" cy="-44" r="2"/><circle cx="-28" cy="-37" r="4"/></g>',
    peacock: '<g class="fan"><path d="M0 -16 C-48 -20 -52 -74 0 -78 C52 -74 48 -20 0 -16Z" fill="#3f7d63"/><g fill="#26686C" stroke="#F2D9A6" stroke-width="2"><circle cx="-28" cy="-40" r="5"/><circle cx="-18" cy="-62" r="5"/><circle cx="0" cy="-69" r="5"/><circle cx="18" cy="-62" r="5"/><circle cx="28" cy="-40" r="5"/></g></g><ellipse cy="-20" rx="10" ry="15" fill="#2b5f8a"/><circle cy="-40" r="7" fill="#2b5f8a"/><path d="M0 -47 v-7 M-4 -46 l-3 -6 M4 -46 l3 -6" stroke="#2b5f8a" stroke-width="1.6"/><path d="M-2 -39 h4 l-2 5Z" fill="#F2C14E"/><path d="M-4 -6 v6 M4 -6 v6" stroke="#4A3728" stroke-width="2"/>',
    fox: '<g fill="#c8683c"><path d="M-22 -18 C-50 -14 -52 -34 -40 -38 C-40 -26 -30 -24 -20 -28Z"/><ellipse cy="-18" rx="23" ry="11"/><rect x="-15" y="-14" width="4" height="14"/><rect x="10" y="-14" width="4" height="14"/><circle cx="21" cy="-30" r="10"/><path d="M14 -37 L13 -50 L22 -40Z M24 -40 L32 -49 L30 -35Z M27 -32 L41 -27 L26 -23Z"/></g><path d="M-41 -37 C-49 -34 -48 -25 -40 -22 C-43 -28 -41 -32 -37 -34Z" fill="#f5efe6"/><circle cx="24" cy="-31" r="1.7" fill="#2c1f16"/>',
    elephant: '<g fill="#8f8f92"><rect x="-34" y="-30" width="14" height="30" rx="4"/><rect x="-14" y="-30" width="14" height="30" rx="4"/><rect x="12" y="-30" width="14" height="30" rx="4"/><rect x="28" y="-30" width="12" height="30" rx="4"/><ellipse cx="0" cy="-48" rx="44" ry="30"/><circle cx="40" cy="-62" r="22"/><path d="M52 -66 C70 -60 66 -30 72 -14 C74 -8 66 -6 63 -12 C56 -28 60 -44 46 -50Z"/></g><ellipse cx="30" cy="-60" rx="13" ry="19" fill="#7d7d81"/><circle cx="50" cy="-67" r="2.4" fill="#2c1f16"/><path d="M52 -48 q10 10 18 4" stroke="#f5efe6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M-43 -52 q-12 10 -10 24" stroke="#8f8f92" stroke-width="4" fill="none" stroke-linecap="round"/>',

    fish: '<g class="swim"><path d="M-14 0 C-6 -11 10 -10 16 0 C10 10 -6 11 -14 0Z" fill="#F2A65A"/><path d="M-13 0 L-24 -8 V8Z" fill="#E8907A"/><circle cx="9" cy="-2" r="1.8" fill="#2c1f16"/></g>',
    duck: '<g class="bob"><ellipse cy="-6" rx="17" ry="9" fill="#f5efe6"/><circle cx="13" cy="-18" r="7.5" fill="#f5efe6"/><path d="M19 -19 L29 -16 L19 -14Z" fill="#F2A03A"/><circle cx="15" cy="-20" r="1.4" fill="#2c1f16"/><path d="M-8 -8 q8 8 16 0" stroke="#d8cbb8" stroke-width="2" fill="none"/></g>',
    turtle: '<g class="bob"><ellipse cy="-7" rx="19" ry="11" fill="#5d7449"/><path d="M-10 -12 L0 -5 L10 -12 M0 -5 V3" stroke="#a3b18a" stroke-width="2" fill="none"/><circle cx="22" cy="-7" r="6" fill="#8aa070"/><circle cx="24" cy="-9" r="1.3" fill="#2c1f16"/></g>',

    bottle: '<rect x="-5" y="-9" width="10" height="18" rx="4" fill="#cfe3d8" opacity=".9"/><rect x="-2.5" y="-14" width="5" height="6" fill="#c8683c"/>',
    bag: '<path d="M-11 8 C-14 -6 -8 -8 -6 -4 L-4 -12 L1 -5 L6 -12 L8 -3 C13 -6 13 4 10 9Z" fill="#e9e6e0"/>',
    can: '<rect x="-7" y="-9" width="14" height="17" rx="2" fill="#b7b9bd"/><rect x="-7" y="-4" width="14" height="6" fill="#B5623F"/>',
    tyre: '<circle r="11" fill="none" stroke="#2c2724" stroke-width="6"/>',

    dozer: '<g><rect x="-52" y="-22" width="86" height="22" rx="11" fill="#3a332d"/><g fill="#8a8078"><circle cx="-40" cy="-11" r="6"/><circle cx="-18" cy="-11" r="6"/><circle cx="4" cy="-11" r="6"/><circle cx="23" cy="-11" r="6"/></g><path d="M-48 -24 H28 V-44 H6 V-70 H-32 V-44 H-48Z" fill="#E0A32E"/><rect x="-27" y="-65" width="28" height="22" fill="#cfe0e0"/><circle cx="-13" cy="-56" r="6" fill="#b07a52"/><path d="M-20 -60 a7 6 0 0 1 14 0Z" fill="#f5efe6"/><rect x="14" y="-62" width="6" height="18" fill="#3a332d"/><g class="push"><path d="M44 -36 C58 -26 58 -10 48 0 H40 C46 -12 46 -24 38 -32Z" fill="#c4881f"/><rect x="26" y="-22" width="18" height="6" fill="#3a332d"/></g><g class="smoke" fill="#8d857c"><circle cx="17" cy="-72" r="6"/><circle cx="23" cy="-86" r="9"/><circle cx="14" cy="-103" r="12"/></g></g>',
    digger: '<g><rect x="-34" y="-20" width="72" height="20" rx="10" fill="#3a332d"/><g fill="#8a8078"><circle cx="-22" cy="-10" r="5.5"/><circle cx="2" cy="-10" r="5.5"/><circle cx="26" cy="-10" r="5.5"/></g><path d="M-20 -22 H38 V-46 H20 V-62 H-8 V-46 H-20Z" fill="#E0A32E"/><rect x="-4" y="-58" width="20" height="18" fill="#cfe0e0"/><circle cx="6" cy="-49" r="5" fill="#b07a52"/><path d="M0 -52 a6 5 0 0 1 12 0Z" fill="#f5efe6"/><g class="dig"><path d="M-14 -36 L-54 -72 L-78 -30" fill="none" stroke="#c4881f" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path d="M-92 -34 L-68 -32 L-70 -14 C-84 -10 -94 -20 -92 -34Z" fill="#3a332d"/></g><g class="smoke" fill="#b39a78"><circle cx="-82" cy="-8" r="7"/><circle cx="-96" cy="-4" r="5"/><circle cx="-68" cy="-3" r="5"/></g></g>'
  };

  // a volunteer in a green cap and vest; "tool" is a spade or a net
  function person(tool) {
    var kit = tool === 'net'
      ? '<path d="M8 -28 L30 -6" stroke="#4A3728" stroke-width="2.6"/><ellipse cx="34" cy="-3" rx="10" ry="6" fill="none" stroke="#4A3728" stroke-width="2"/>'
      : '<path d="M9 -30 L20 -6" stroke="#4A3728" stroke-width="2.8"/><path d="M16 -8 L27 -6 L22 4Z" fill="#6b6f73"/>';
    return '<g class="work"><path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="#3d4a5c" stroke-width="5" stroke-linecap="round"/><rect x="-9" y="-36" width="18" height="22" rx="7" fill="#26686C"/><path d="M-5 -34 V-17 M5 -34 V-17" stroke="#F2C14E" stroke-width="3"/><circle cy="-44" r="8" fill="#c68a5e"/><path d="M-9 -46 a9 8 0 0 1 18 0 h6 v2.5 h-24Z" fill="#5d7449"/><path d="M5 -30 L14 -22" stroke="#c68a5e" stroke-width="4" stroke-linecap="round"/>' + kit + '</g>';
  }

  /* ---------- the scene ---------- */
  function hill(y, a, b, c) {
    return 'M0 ' + (y + a) * 1 + ' C' + W * 0.2 + ' ' + (y + b) + ' ' + W * 0.34 + ' ' + (y - b) + ' ' + W * 0.52 + ' ' + (y + c) +
      ' S' + W * 0.82 + ' ' + (y - a) + ' ' + W + ' ' + (y + b) + ' V' + H + ' H0Z';
  }

  function build() {
    var narrow = panel.clientWidth < 640;
    W = narrow ? 520 : 1000;
    H = narrow ? 600 : 540;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var m = function (x, y) { return (W * x) + ' ' + (H * y); };
    var river = 'M0 ' + H * 0.73 + ' C' + m(0.25, 0.70) + ' ' + m(0.4, 0.77) + ' ' + m(0.6, 0.74) + ' S' + m(0.86, 0.71) + ' ' + m(1, 0.74) +
      ' V' + H * 0.87 + ' C' + m(0.8, 0.84) + ' ' + m(0.62, 0.9) + ' ' + m(0.42, 0.87) + ' S' + m(0.14, 0.84) + ' 0 ' + H * 0.87 + 'Z';

    svg.innerHTML =
      '<rect id="sky" width="' + W + '" height="' + H + '"/>' +
      '<circle id="sun" cx="' + W * 0.84 + '" cy="' + H * 0.13 + '" r="34" fill="#E58E5F"/>' +
      '<path id="peak2" d="M' + m(0.34, 0.56) + ' L' + m(0.6, 0.2) + ' L' + m(0.9, 0.56) + 'Z"/>' +
      '<path id="peak1" d="M' + m(-0.04, 0.56) + ' L' + m(0.24, 0.14) + ' L' + m(0.54, 0.56) + 'Z"/>' +
      // the cuts dug into the mountain, which heal as the land recovers
      '<g id="scar"><path d="M' + m(0.6, 0.2) + ' L' + m(0.7, 0.32) + ' L' + m(0.65, 0.32) + ' L' + m(0.73, 0.4) + ' L' + m(0.68, 0.4) + ' L' + m(0.78, 0.5) + ' L' + m(0.58, 0.5) + ' L' + m(0.62, 0.4) + ' L' + m(0.56, 0.36) + 'Z" fill="#a47a55"/>' +
      '<path d="M' + m(0.62, 0.32) + ' L' + m(0.69, 0.32) + ' M' + m(0.6, 0.4) + ' L' + m(0.72, 0.4) + '" stroke="#7a5c42" stroke-width="4"/></g>' +
      '<path id="land1" d="' + hill(H * 0.5, 10, -26, 4) + '"/>' +
      '<path id="land2" d="' + hill(H * 0.6, -6, 18, -4) + '"/>' +
      '<g id="stumps"></g><g id="woods"></g><g id="machines"></g>' +
      '<path id="river" d="' + river + '"/>' +
      '<g id="slick" fill="#3d3526"></g><g id="shine" fill="none" stroke="#e8f4f3" stroke-width="2.5" stroke-linecap="round"></g>' +
      '<g id="water-life"></g><g id="litter"></g>' +
      '<path id="bank" d="M0 ' + H * 0.87 + ' C' + m(0.14, 0.84) + ' ' + m(0.22, 0.84) + ' ' + m(0.42, 0.87) + ' S' + m(0.8, 0.84) + ' ' + m(1, 0.87) + ' V' + H + ' H0Z"/>' +
      '<g id="front"></g><g id="people"></g><g id="animals"></g><g id="air"></g>';

    var k = narrow ? 0.85 : 1;
    [[0.06, 0.66], [0.17, 0.59], [0.29, 0.68], [0.39, 0.62], [0.5, 0.57], [0.57, 0.68], [0.69, 0.6], [0.93, 0.62], [0.46, 0.94], [0.88, 0.96]].forEach(function (p) {
      add('stumps', at(W * p[0], H * p[1], k, ART.stump));
    });
    $('machines').innerHTML =
      '<g class="machine" id="dozer">' + at(W * 0.2, H * 0.69, k, ART.dozer) + '</g>' +
      '<g class="machine" id="digger">' + at(W * 0.8, H * 0.645, k, ART.digger) + '</g>';
    $('slick').innerHTML = [[0.18, 0.79], [0.5, 0.82], [0.77, 0.78]].map(function (p) {
      return '<ellipse cx="' + W * p[0] + '" cy="' + H * p[1] + '" rx="' + W * 0.09 + '" ry="11"/>';
    }).join('');
    $('shine').innerHTML = [[0.12, 0.77], [0.34, 0.83], [0.55, 0.79], [0.72, 0.84], [0.88, 0.78]].map(function (p) {
      return '<path d="M' + W * p[0] + ' ' + H * p[1] + ' q 14 -6 28 0 t 28 0"/>';
    }).join('');

    litter = [];
    var kinds = ['bottle', 'bag', 'can', 'tyre'];
    for (var i = 0; i < LITTER; i++) {
      var x = W * (0.05 + 0.9 * (i + 0.5) / LITTER) + rand(-10, 10), y = H * (i % 2 ? 0.765 : 0.825) + rand(-6, 6);
      var g = add('litter', at(x, y, k, '<g class="bob" style="animation-delay:-' + i * 0.4 + 's"><circle r="24" fill="transparent"/><g transform="rotate(' + rand(-50, 50) + ')">' + ART[kinds[i % 4]] + '</g></g>'));
      g.setAttribute('class', 'junk');
      litter.push({ el: g, x: x, y: y });
    }
    built = true;
  }

  /* ---------- what returns, and when ---------- */
  function group(cls, markup) { add(cls[0], '<g class="' + cls[1] + '">' + markup + '</g>'); }
  var walkIn = ['animals', 'walk-in'], flyIn = ['air', 'fly-in'], swimIn = ['water-life', 'rise-in'];

  var LAND = [
    { n: 3, say: 'The birds are coming back.', show: function (k) { [[0.3, 0.2], [0.36, 0.15], [0.42, 0.22], [0.7, 0.13]].forEach(function (p) { group(flyIn, at(W * p[0], H * p[1], k, ART.bird)); }); } },
    { n: 5, say: 'Butterflies are back.', show: function (k) { [[0.12, 0.56], [0.63, 0.5]].forEach(function (p) { group(flyIn, '<g class="flutter">' + at(W * p[0], H * p[1], k, ART.butterfly) + '</g>'); }); } },
    { n: 6, say: 'Rabbits have hopped home.', show: function (k) { group(walkIn, at(W * 0.12, H * 0.95, k, '<g class="hop">' + ART.rabbit + '</g>') + at(W * 0.2, H * 0.975, k * 0.8, '<g class="hop" style="animation-delay:-.7s">' + ART.rabbit + '</g>')); } },
    { n: 8, say: 'A deer has returned to the forest.', show: function (k) { group(walkIn, at(W * 0.34, H * 0.955, k, ART.deer)); } },
    { n: 10, say: 'A peacock is dancing again.', show: function (k) { group(walkIn, at(W * 0.53, H * 0.965, k, ART.peacock)); } },
    { n: 13, say: 'A fox has found a den.', show: function (k) { group(walkIn, at(W * 0.68, H * 0.95, k, ART.fox)); } },
    { n: 16, say: 'The elephants are home.', show: function (k) { group(walkIn, at(W * 0.84, H * 0.97, k, ART.elephant)); group(walkIn, at(W * 0.95, H * 0.985, k * 0.55, ART.elephant)); } }
  ];
  var fish = function (k, x, y, delay) { return at(W * x, H * y, k, '<g class="cruise" style="animation-delay:-' + delay + 's">' + ART.fish + '</g>'); };
  var WATER = [
    { n: 3, say: 'Look, the first fish!', show: function (k) { group(swimIn, fish(k, 0.2, 0.8, 0) + fish(k * 0.8, 0.62, 0.815, 2)); } },
    { n: 6, say: 'More fish are swimming back.', show: function (k) { group(swimIn, fish(k, 0.4, 0.785, 1) + fish(k * 0.85, 0.82, 0.805, 3) + fish(k * 0.7, 0.08, 0.83, 4)); } },
    { n: 9, say: 'Ducks are paddling on the clear water.', show: function (k) { group(swimIn, at(W * 0.3, H * 0.77, k, ART.duck) + at(W * 0.36, H * 0.78, k * 0.65, ART.duck)); } },
    { n: 12, say: 'A turtle is back. The river is clean.', show: function (k) { group(swimIn, at(W * 0.7, H * 0.775, k, ART.turtle)); group(['water-life', 'rise-in'], at(W * 0.53, H * 0.8, k, '<g class="leap">' + ART.fish + '</g>')); } }
  ];

  function arrivals(list, key, count) {
    var k = W < 640 ? 0.85 : 1, news = '';
    list.forEach(function (stage) {
      if (count >= stage.n && !arrived[key + stage.n]) {
        arrived[key + stage.n] = true;
        stage.show(k);
        news = stage.say;
      }
    });
    return news;
  }

  function paint() {
    var land = Math.min(1, trees / TREES), water = cleared / LITTER, all = (land + water) / 2;
    var set = function (id, colour) { $(id).style.fill = colour; };
    set('sky', mix('#d3c6b0', '#dcecea', all));
    set('peak1', mix('#a99a86', '#8fa383', all));
    set('peak2', mix('#bcae98', '#a9ba9c', all));
    set('land1', mix('#c3a67e', '#a9bd8b', land));
    set('land2', mix('#b08d63', '#8aa06e', land));
    set('bank', mix('#a98a66', '#9db57c', land));
    set('river', mix('#77664a', '#2f7f86', water));
    $('sun').style.fill = mix('#c9825f', '#F2B950', all);
    $('scar').style.opacity = 1 - land * 0.92;
    $('stumps').style.opacity = 1 - land * 0.85;
    $('slick').style.opacity = (1 - water) * 0.6;
    $('shine').style.opacity = water * 0.8;
    $('dozer').classList.toggle('gone', trees >= 5);
    $('digger').classList.toggle('gone', trees >= 10);

    meters.forest.querySelector('b').textContent = Math.min(trees, TREES) + ' of ' + TREES + ' trees';
    meters.forest.querySelector('i').style.width = land * 100 + '%';
    meters.river.querySelector('b').textContent = cleared + ' of ' + LITTER + ' pieces cleared';
    meters.river.querySelector('i').style.width = water * 100 + '%';
    var whole = trees >= TREES && cleared >= LITTER;
    done.hidden = !whole;
    if (whole) status.textContent = 'You did it. The forest is home again.';
  }

  // volunteers stay for a while; only the latest few are on screen
  function volunteer(x, y, tool) {
    var g = add('people', '<g class="arrive">' + at(x, y, W < 640 ? 0.85 : 1, person(tool)) + '</g>');
    setTimeout(function () { g.setAttribute('class', 'leave'); setTimeout(function () { g.remove(); }, 900); }, 4200);
    var all = $('people').childNodes;
    while (all.length > 6) all[0].remove();
  }

  function plant(x, y) {
    var front = y > H * 0.87;
    y = front ? Math.min(H * 0.985, Math.max(y, H * 0.91)) : Math.min(H * 0.71, Math.max(y, H * 0.54));
    x = Math.min(W - 30, Math.max(30, x));
    if (trees >= 40) { status.textContent = 'The forest is full and happy.'; return; }
    var s = (W < 640 ? 0.85 : 1) * (front ? 1.05 : 0.6 + (y / H - 0.54) * 2);
    var kinds = ['round', 'pine', 'blossom'];
    add(front ? 'front' : 'woods', at(x, y, s, '<g class="sprout">' + ART[kinds[trees % 3]] + '</g>'));
    trees++;
    volunteer(Math.max(20, x - 30 * s), y + 2, 'spade');
    var news = arrivals(LAND, 'land', trees);
    status.textContent = news || (trees < TREES ? 'A volunteer planted a tree. Keep going.' : cleared < LITTER ? 'The forest is back. Now clear the river.' : '');
    paint();
  }

  function clear(item) {
    if (!item) { status.textContent = trees < TREES ? 'The river is clean. Now plant the forest.' : 'The river is clean.'; return; }
    litter.splice(litter.indexOf(item), 1);
    item.el.classList.add('lifted');
    setTimeout(function () { item.el.remove(); }, 700);
    cleared++;
    volunteer(item.x - 30, H * 0.885, 'net');
    var news = arrivals(WATER, 'water', cleared);
    status.textContent = news || 'Cleared. The water is getting cleaner.';
    paint();
  }

  var nearest = function (x, y) {
    return litter.slice().sort(function (a, b) { return Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y); })[0];
  };

  function reset() {
    build();
    trees = 0; cleared = 0; arrived = {};
    paint();
    status.textContent = 'This forest is being cut down and its river is full of litter. Volunteers are here: tap the land to plant, and the litter to clear it.';
    volunteer(W * 0.44, H * 0.95, 'spade');
    volunteer(W * 0.62, H * 0.885, 'net');
  }

  svg.addEventListener('click', function (e) {
    var p = svg.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    p = p.matrixTransform(svg.getScreenCTM().inverse());
    var junk = e.target.closest('.junk');
    if (junk) return clear(litter.filter(function (l) { return l.el === junk; })[0]);
    if (p.y > H * 0.73 && p.y < H * 0.87) return clear(nearest(p.x, p.y));
    if (p.y < H * 0.46) { status.textContent = 'Plant trees and the birds will come.'; return; }
    plant(p.x, p.y);
  });

  // buttons do the same things for keyboard and screen-reader users
  panel.querySelector('[data-grow="tree"]').addEventListener('click', function () {
    // spread trees out in turn rather than at random, so they do not pile up
    var i = trees % TREES, col = (i * 7 + 3) % TREES;
    plant(W * (0.05 + 0.9 * col / (TREES - 1)), H * (i % 4 === 3 ? 0.93 : 0.56 + (i % 3) * 0.06));
  });
  panel.querySelector('[data-grow="clean"]').addEventListener('click', function () { clear(litter[Math.floor(Math.random() * litter.length)]); });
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
