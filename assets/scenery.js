/* Living scenery for the home page: rolling waves between sections and a little
   life down both sides of each one. Decoration only; the page reads fine without it. */
(function () {
  var home = document.body.classList.contains('home');
  var art = window.keArt;
  if (!home || !art) return;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';

  function el(tag, cls, html) {
    var node = document.createElement(tag);
    node.className = cls;
    node.setAttribute('aria-hidden', 'true');
    if (html) node.innerHTML = html;
    return node;
  }
  // one of the drawings (feet at 0,0) framed in its own little picture
  function pic(name, box, cls, style) {
    return '<svg class="bit ' + cls + '" viewBox="' + box + '" style="' + style + '" focusable="false"><g>' + art[name] + '</g></svg>';
  }
  var many = function (n, make) { var out = ''; for (var i = 0; i < n; i++) out += make(i); return out; };
  var rand = function (a, b) { return (a + Math.random() * (b - a)).toFixed(1); };

  var tree = function (name, side, x, w, delay) { return pic(name, '-28 -82 56 82', 'sway', side + ':' + x + ';bottom:0;width:' + w + 'px;animation-delay:-' + delay + 's'); };
  var tufts = function () { return many(14, function (i) { return pic('tuft', '-12 -19 26 20', 'sway', (i % 2 ? 'right' : 'left') + ':' + (Math.floor(i / 2) * 2.3) + '%;bottom:-2px;width:' + rand(26, 46) + 'px;animation-delay:-' + rand(0, 4) + 's'); }); };

  /* ---------- each section has its own world ---------- */
  var WORLDS = {
    // a meadow: trees at both edges, grass, butterflies
    mission: tree('round', 'left', '1%', 130, 0) + tree('pine', 'left', '8%', 80, 2) + tree('blossom', 'right', '2%', 120, 1) + tree('round', 'right', '9%', 74, 3) + tufts() +
      pic('butterfly', '-13 -12 26 20', 'flit', 'left:7%;top:26%;width:34px') + pic('butterfly', '-13 -12 26 20', 'flit', 'right:9%;top:42%;width:28px;animation-delay:-3s'),
    // a forest edge with birds overhead
    care: tree('pine', 'left', '0', 96, 1) + tree('pine', 'left', '4%', 66, 3) + tree('pine', 'right', '0', 100, 2) + tree('pine', 'right', '4.5%', 60, 0) +
      pic('bird', '-15 -12 30 16', 'soar', 'top:9%;width:40px') + pic('bird', '-15 -12 30 16', 'soar', 'top:15%;width:28px;animation-delay:-9s'),
    // evening: fireflies and blossom petals rising down the sides
    belief: many(26, function (i) { return '<i class="spark" style="' + (i % 2 ? 'right' : 'left') + ':' + rand(1, 22) + '%;animation-delay:-' + rand(0, 12) + 's;animation-duration:' + rand(9, 16) + 's"></i>'; }) +
      tree('blossom', 'left', '2%', 150, 0) + tree('blossom', 'right', '2%', 130, 2),
    // under the water: fish crossing and bubbles rising
    notify: ['fish', 'silver', 'goldfish', 'bluefish', 'silver', 'rohu', 'fish'].map(function (name, i) {
      return pic(name, '-26 -14 44 28', 'dart', 'top:' + (8 + i * 13) + '%;width:' + (34 + (i % 3) * 14) + 'px;animation-duration:' + (19 + i * 4) + 's;animation-delay:-' + i * 5 + 's');
    }).join('') + many(18, function (i) { return '<i class="bubble" style="left:' + rand(1, 98) + '%;width:' + (5 + i % 4 * 3) + 'px;height:' + (5 + i % 4 * 3) + 'px;animation-delay:-' + rand(0, 10) + 's"></i>'; })
  };

  /* ---------- waves ---------- */
  // one wave shape, repeated; sliding it by a whole wavelength loops without a seam
  var shape = 'M0 40' + many(8, function (i) { return ' Q' + (i * 360 + 90) + ' 8 ' + (i * 360 + 180) + ' 40 T' + (i * 360 + 360) + ' 40'; }) + ' V80 H0Z';
  function waves(into) {
    into.insertBefore(el('div', 'waves', '<svg viewBox="0 0 2880 80" preserveAspectRatio="none" focusable="false">' +
      ['back', 'mid', 'front'].map(function (n) { return '<g class="roll ' + n + '"><path d="' + shape + '"/></g>'; }).join('') + '</svg>'), into.firstChild);
  }

  var sections = [];
  var found = {
    mission: document.getElementById('mission'),
    care: document.getElementById('care'),
    belief: (document.querySelector('.belief') || {}).parentNode,
    notify: document.getElementById('notify')
  };
  Object.keys(found).forEach(function (name) {
    var section = found[name];
    if (!section) return;
    section.classList.add('world', 'world-' + name);
    section.insertBefore(el('div', 'scene', WORLDS[name]), section.firstChild);
    waves(section);
    sections.push(section);
  });
  var footer = document.querySelector('.site-footer');
  if (footer) { footer.classList.add('world', 'world-footer'); waves(footer); sections.push(footer); }

  // a quiet street: a skyline with lit windows, a dog, a cat on a wall, a cow and a bowl of water
  function streetScene() {
    var wins = '';
    [[10, 38], [10, 52], [34, 30], [34, 46], [58, 40], [58, 55], [82, 34], [82, 50], [106, 42]].forEach(function (p, i) {
      wins += '<rect class="win w' + (i % 3) + '" x="' + (p[0] + 6) + '" y="' + p[1] + '" width="7" height="8" rx="1"/>';
    });
    var city = '<svg class="city" viewBox="0 0 400 100" preserveAspectRatio="xMidYMax slice" focusable="false" aria-hidden="true">' +
      '<g class="blocks"><rect x="10" y="32" width="24" height="68"/><rect x="34" y="24" width="24" height="76"/><rect x="58" y="36" width="24" height="64"/><rect x="82" y="28" width="24" height="72"/><rect x="106" y="38" width="24" height="62"/>' +
      '<rect x="270" y="30" width="26" height="70"/><rect x="296" y="40" width="22" height="60"/><rect x="318" y="26" width="26" height="74"/><rect x="344" y="36" width="24" height="64"/></g>' +
      '<g>' + wins + '</g><g class="lamp"><rect x="226" y="40" width="3" height="60"/><circle class="glow" cx="227.5" cy="38" r="7"/></g>' +
      '<rect class="pave" x="0" y="92" width="400" height="8"/></svg>';
    var dog = '<svg class="pet dog wander" style="width:58px;bottom:4px" viewBox="0 0 64 42" aria-hidden="true"><path class="wag" d="M14 17 q-9 -4 -7 -13" fill="none" stroke="#9a6a3c" stroke-width="3.4" stroke-linecap="round"/><g class="leg l1"><rect x="19" y="26" width="4" height="13" rx="2"/></g><g class="leg l2"><rect x="25" y="26" width="4" height="13" rx="2"/></g><g class="leg l1"><rect x="37" y="26" width="4" height="13" rx="2"/></g><g class="leg l2"><rect x="43" y="26" width="4" height="13" rx="2"/></g><ellipse cx="30" cy="23" rx="17" ry="8.5" fill="#b98550"/><circle cx="49" cy="15" r="8" fill="#b98550"/><ellipse cx="56" cy="18" rx="5" ry="3.6" fill="#e0c19a"/><circle cx="59" cy="17" r="1.6" fill="#3a2a20"/><path d="M44 8 q-5 6 -1 12 q5 -3 4 -10z" fill="#7a5230"/><circle cx="51" cy="13" r="1.4" fill="#3a2a20"/></svg>';
    var cow = '<svg class="pet cow wander" style="width:96px;bottom:4px" viewBox="0 0 100 62" aria-hidden="true"><path class="tail" d="M10 22 q-7 6 -5 22" fill="none" stroke="#6b5646" stroke-width="2.4" stroke-linecap="round"/><g class="leg l1"><rect x="20" y="38" width="6" height="20" rx="2.5" fill="#6b5646"/></g><g class="leg l2"><rect x="30" y="38" width="6" height="20" rx="2.5" fill="#6b5646"/></g><g class="leg l2"><rect x="58" y="38" width="6" height="20" rx="2.5" fill="#6b5646"/></g><g class="leg l1"><rect x="68" y="38" width="6" height="20" rx="2.5" fill="#6b5646"/></g><rect x="12" y="18" width="66" height="26" rx="13" fill="#f4ede0"/><ellipse cx="32" cy="27" rx="9" ry="6" fill="#8a5a3a"/><ellipse cx="58" cy="35" rx="8" ry="5" fill="#8a5a3a"/><path d="M72 18 l12 -2 l7 18 q-3 8 -11 7 q-8 -2 -8 -23z" fill="#f4ede0"/><ellipse cx="86" cy="38" rx="8" ry="6" fill="#e8b8a0"/><path d="M76 15 q-3 -8 -8 -8 M84 14 q3 -8 8 -8" fill="none" stroke="#d6cdb8" stroke-width="2.6" stroke-linecap="round"/><circle cx="82" cy="27" r="1.6" fill="#3a2a20"/></svg>';
    var cat = '<svg class="pet cat" style="width:30px;left:calc(72% + 40px);bottom:24px" viewBox="0 0 34 40" aria-hidden="true"><path class="swish" d="M24 34 q10 -2 8 -14" fill="none" stroke="#d98b3a" stroke-width="4" stroke-linecap="round"/><ellipse cx="15" cy="29" rx="9" ry="10" fill="#d98b3a"/><circle cx="15" cy="13" r="8" fill="#d98b3a"/><path d="M8 8 l1 -8 l6 5z M22 8 l-1 -8 l-6 5z" fill="#d98b3a"/><ellipse class="blink" cx="11.5" cy="13" rx="1.6" ry="2" fill="#2d2118"/><ellipse class="blink" cx="18.5" cy="13" rx="1.6" ry="2" fill="#2d2118"/></svg>';
    // a park bench with its feet on the pavement; the cat sits on the seat
    var bench = '<svg class="bench" viewBox="0 0 70 40" style="width:70px;left:72%;bottom:6px" aria-hidden="true"><rect x="9" y="4" width="4" height="20" fill="#5b4331"/><rect x="57" y="4" width="4" height="20" fill="#5b4331"/><rect x="6" y="7" width="58" height="4" rx="1.5" fill="#8a6a4a"/><rect x="6" y="13" width="58" height="4" rx="1.5" fill="#8a6a4a"/><rect x="3" y="21" width="64" height="5" rx="1.5" fill="#9a7752"/><rect x="3" y="25" width="64" height="1.5" fill="#6f5339"/><rect x="9" y="26" width="4" height="14" fill="#5b4331"/><rect x="57" y="26" width="4" height="14" fill="#5b4331"/></svg>';
    var bowl = '<svg class="bowl" viewBox="0 0 40 24" style="width:38px;left:9%;bottom:6px" aria-hidden="true"><ellipse cx="20" cy="9" rx="16" ry="4" fill="#b9c6c9"/><path d="M4 9 q2 12 16 12 q14 0 16 -12z" fill="#8aa0a6"/><ellipse class="bowl-water" cx="20" cy="9" rx="13" ry="2.8" fill="#6fb7c4"/></svg>';
    // someone drops litter, and a volunteer comes along, picks it up and carries it off
    function person(shirt, hair, cls, extra, flip) {
      return '<svg class="person ' + cls + '" viewBox="0 0 26 46" aria-hidden="true"><g class="body"' + (flip ? ' transform="translate(26 0) scale(-1 1)"' : '') + '>' +
        '<g class="leg l1"><rect x="8" y="28" width="4" height="15" rx="2"/></g><g class="leg l2"><rect x="14" y="28" width="4" height="15" rx="2"/></g>' +
        '<rect x="6" y="13" width="14" height="19" rx="6" fill="' + shirt + '"/><circle cx="13" cy="8" r="6" fill="#e8b98f"/><path d="M7 7 q1 -7 7 -7 q5 0 5 6 q-4 -3 -12 1z" fill="' + hair + '"/>' + extra + '</g></svg>';
    }
    function cycle(lx, delay, item) {
      return '<div class="cycle" style="--lx:' + lx + ';animation-delay:' + delay + '"><span class="walker thrower" style="animation-delay:' + delay + '">' + person('#e0457b', '#3a2a20', 'a', '<rect x="17" y="17" width="3" height="3" rx="1" fill="#e8b98f"/>', false) + '</span>' +
        '<i class="litter ' + item + '" style="animation-delay:' + delay + '"></i>' +
        '<span class="walker helper" style="animation-delay:' + delay + '">' + person('#5f8a4a', '#7a5230', 'b', '<path d="M3 14 q-3 8 0 12 l6 0 l0 -12z" fill="#b9a27a"/><path d="M12 -1 h10 v3 h-10z" fill="#5f8a4a"/><path d="M13 22 q4 3 8 0" stroke="#fff" stroke-width="1.5" fill="none"/>', true) + '</span></div>';
    }
    return city + dog + cow + bench + cat + bowl + cycle('46%', '0s', 'bottle') + cycle('24%', '-9s', 'paper');
  }

  // the trees card: a lush forest, two rows deep, swaying in a steady wind that carries leaves across
  function forestScene() {
    var T = function (name, left, w, bottom, op, delay, dur) {
      return pic(name, '-28 -82 56 82', 'wind', 'left:' + left + '%;bottom:' + bottom + 'px;width:' + w + 'px;opacity:' + op + ';animation-delay:-' + delay + 's;animation-duration:' + dur + 's');
    };
    var back = [[-3, 'pine', 54, 0], [9, 'round', 58, 1.2], [21, 'pine', 50, 2.1], [33, 'round', 60, .4], [46, 'pine', 56, 3], [58, 'round', 54, 1.7], [70, 'pine', 52, 2.6], [82, 'round', 60, .9], [93, 'pine', 54, 3.3]]
      .map(function (t, i) { return T(t[1], t[0], t[2], 20, 0.55, t[3], 4 + (i % 3) * 0.7); }).join('');
    var front = [[2, 'round', 92, 0], [22, 'pine', 80, 1.4], [40, 'round', 70, 2.4], [62, 'pine', 88, .8], [80, 'round', 96, 2.9]]
      .map(function (t, i) { return T(t[1], t[0], t[2], -4, 1, t[3], 3.4 + (i % 2) * 0.8); }).join('');
    var bushes = many(9, function (i) { return pic('tuft', '-12 -19 26 20', 'wind', 'left:' + (i * 11.5) + '%;bottom:-2px;width:' + rand(30, 46) + 'px;animation-delay:-' + rand(0, 4) + 's;animation-duration:' + rand(2.4, 3.6) + 's'); });
    var leaves = many(12, function (i) {
      return '<i class="gust" style="top:' + rand(8, 62) + '%;width:' + (8 + i % 3 * 3) + 'px;height:' + (8 + i % 3 * 3) + 'px;background:' + ['#7E9266', '#9bb27a', '#b7c58f', '#6d8456'][i % 4] + ';animation-delay:-' + rand(0, 9) + 's;animation-duration:' + rand(6, 10) + 's"></i>';
    });
    return back + front + bushes + leaves;
  }

  // the wildlife card: a deer, a rabbit, a tortoise, a lizard and a snake, each walking in its own way
  function wildScene() {
    var legs = function (xs, y, h, w, fill) { return xs.map(function (x, i) { return '<g class="leg l' + (i % 2 ? 2 : 1) + '"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + w / 2 + '" fill="' + fill + '"/></g>'; }).join(''); };
    var deer = '<svg class="pet deer wander" style="width:74px;bottom:5px" viewBox="0 0 80 64" aria-hidden="true">' + legs([20, 27, 50, 57], 38, 24, 3.6, '#9a6a3c') +
      '<ellipse cx="14" cy="32" rx="4" ry="3" fill="#f4ead8"/><ellipse cx="36" cy="36" rx="23" ry="10.5" fill="#b98550"/><circle cx="28" cy="32" r="1.6" fill="#f4ead8"/><circle cx="38" cy="30" r="1.6" fill="#f4ead8"/><circle cx="46" cy="34" r="1.6" fill="#f4ead8"/><circle cx="33" cy="38" r="1.4" fill="#f4ead8"/>' +
      '<path d="M50 34 L57 12 L66 15 L62 40z" fill="#b98550"/><ellipse cx="66" cy="14" rx="7.5" ry="5" transform="rotate(18 66 14)" fill="#b98550"/><circle cx="72" cy="17" r="1.8" fill="#3a2a20"/><circle cx="67" cy="12" r="1.3" fill="#3a2a20"/><path d="M60 11 l-5 -3 l2 6z" fill="#8a5a3a"/>' +
      '<path d="M62 8 L59 0 M60 4 L55 2 M65 8 L68 0 M67 4 L72 2" fill="none" stroke="#4a3728" stroke-width="1.6" stroke-linecap="round"/></svg>';
    var rabbit = '<svg class="pet rabbit wander" style="width:42px;bottom:5px" viewBox="0 0 44 36" aria-hidden="true"><g class="hopper">' +
      '<circle cx="5" cy="24" r="4" fill="#fbf6ec"/><ellipse cx="18" cy="25" rx="13" ry="9" fill="#c9b79a"/><ellipse cx="14" cy="31" rx="7" ry="3.5" fill="#b8a585"/><circle cx="33" cy="19" r="7" fill="#c9b79a"/>' +
      '<ellipse cx="31" cy="7" rx="2.6" ry="8" transform="rotate(-8 31 7)" fill="#c9b79a"/><ellipse cx="37" cy="8" rx="2.6" ry="8" transform="rotate(10 37 8)" fill="#c9b79a"/><ellipse cx="31" cy="7" rx="1.2" ry="5.5" transform="rotate(-8 31 7)" fill="#e8b8a0"/>' +
      '<circle cx="36" cy="18" r="1.4" fill="#3a2a20"/><circle cx="40" cy="21" r="1.5" fill="#d98b8b"/><ellipse cx="26" cy="33" rx="4" ry="2.4" fill="#b8a585"/></g></svg>';
    var tortoise = '<svg class="pet tortoise wander" style="width:52px;bottom:4px" viewBox="0 0 56 32" aria-hidden="true">' + legs([13, 19, 36, 42], 22, 8, 5, '#8fa066') +
      '<path d="M4 25 L1 29 L7 27z" fill="#8fa066"/><ellipse cx="51" cy="19" rx="5.5" ry="4" fill="#a9b77d"/><circle cx="53" cy="18" r="1.1" fill="#3a2a20"/><path d="M44 21 q3 -4 4 -2 l0 4z" fill="#8fa066"/>' +
      '<path d="M7 25 Q9 3 28 3 Q47 3 49 25Z" fill="#6f8a4e"/><path d="M14 22 Q15 10 28 9 M42 22 Q41 10 28 9 M28 9 V24 M18 24 Q28 18 38 24" fill="none" stroke="#4f6b36" stroke-width="1.6"/><rect x="5" y="23" width="46" height="3.5" rx="1.7" fill="#c9b27a"/></svg>';
    var lizard = '<svg class="pet lizard wander" style="width:58px;bottom:4px" viewBox="0 0 70 26" aria-hidden="true">' + legs([25, 30, 44, 49], 15, 9, 2.6, '#6c8257') +
      '<path d="M19 14 Q8 14 3 22 Q2 24 5 23 Q11 18 20 18z" fill="#7e9266"/><ellipse cx="36" cy="14" rx="18" ry="5.2" fill="#7e9266"/><ellipse cx="57" cy="13" rx="8" ry="4.4" fill="#8da474"/><circle cx="59" cy="11.5" r="1.3" fill="#2d2118"/>' +
      '<circle cx="30" cy="12" r="1.3" fill="#c9d6a0"/><circle cx="38" cy="11.5" r="1.3" fill="#c9d6a0"/><circle cx="45" cy="12.5" r="1.3" fill="#c9d6a0"/><path d="M65 14 l5 -1.5 m-5 2 l5 1.5" stroke="#c9552b" stroke-width="1" fill="none"/></svg>';
    var d1 = 'M4 16 Q14 4 24 16 T44 16 T64 16', d2 = 'M4 16 Q14 28 24 16 T44 16 T64 16';
    var snake = '<svg class="pet snake wander" style="width:72px;bottom:3px" viewBox="0 0 80 28" aria-hidden="true"><path d="' + d1 + '" fill="none" stroke="#8a9a4e" stroke-width="6" stroke-linecap="round">' +
      (calm ? '' : '<animate attributeName="d" dur="1.4s" repeatCount="indefinite" values="' + d1 + ';' + d2 + ';' + d1 + '"/>') + '</path>' +
      '<ellipse cx="68" cy="16" rx="7" ry="4.6" fill="#8a9a4e"/><circle cx="70" cy="14.5" r="1.2" fill="#2d2118"/><path d="M75 16 l5 -1.5 m-5 1.5 l5 2" stroke="#c9552b" stroke-width="1" fill="none"/></svg>';
    return deer + rabbit + tortoise + lizard + snake;
  }

  // cards get their own weather
  var cards = document.querySelectorAll('.care-card');
  [
    forestScene(),
    '<svg viewBox="0 0 400 90" preserveAspectRatio="none" focusable="false">' + many(3, function (i) { return '<path class="tide t' + i + '" d="M-200 ' + (34 + i * 16) + many(8, function () { return ' q25 -16 50 0 t50 0'; }) + ' V90 H-200Z"/>'; }) + '</svg>',
    wildScene(),
    streetScene()
  ].forEach(function (html, i) { if (cards[i]) cards[i].appendChild(el('div', 'card-life card-life-' + i, html)); });

  // tap or touch a street animal: it hops and a heart floats up
  document.querySelectorAll('.card-life-3 .pet').forEach(function (p) {
    p.style.pointerEvents = 'auto'; p.style.cursor = 'pointer';
    p.addEventListener('click', function () {
      p.classList.add('happy'); setTimeout(function () { p.classList.remove('happy'); }, 350);
      var h = el('span', 'pet-heart', '\u2665'), r = p.getBoundingClientRect(), host = p.parentNode.getBoundingClientRect();
      h.style.left = (r.left - host.left + r.width / 2) + 'px'; h.style.bottom = (host.bottom - r.top) + 'px';
      p.parentNode.appendChild(h); setTimeout(function () { h.remove(); }, 1600);
    });
  });

  if (calm) return;

  // now and then a passer-by stops a moving dog or cow, or sits beside the cat, and pats the animal on the forehead
  (function () {
    var host = document.querySelector('.card-life-3'), world = host && host.closest('.world');
    if (!host || !world) return;
    var cat = host.querySelector('.cat'), dog = host.querySelector('.dog'), cow = host.querySelector('.cow'), bench = host.querySelector('.bench');
    var LOOKS = [['#3d7ea6', '#3a2a20', '#e8b98f'], ['#c9552b', '#7a5230', '#c98f66'], ['#7a5af0', '#2d2118', '#e8b98f'], ['#2f8f6b', '#3a2a20', '#a8714a']];
    var busy = false, look = LOOKS[0], lastPat = {};
    var pick = function () { look = LOOKS[Math.floor(Math.random() * LOOKS.length)]; return look; };
    function walker(flip) {
      var c = look;
      return '<svg class="person" viewBox="0 0 26 46" style="width:34px;height:auto;display:block" aria-hidden="true"><g class="body"' + (flip ? ' transform="translate(26 0) scale(-1 1)"' : '') + '>' +
        '<g class="leg l1"><rect x="8" y="28" width="4" height="15" rx="2"/></g><g class="leg l2"><rect x="14" y="28" width="4" height="15" rx="2"/></g>' +
        '<rect x="6" y="13" width="14" height="19" rx="6" fill="' + c[0] + '"/><circle cx="13" cy="8" r="6" fill="' + c[2] + '"/><path d="M7 7 q1 -7 7 -7 q5 0 5 6 q-4 -3 -12 1z" fill="' + c[1] + '"/>' +
        '<rect class="armp" x="16" y="15" width="3.4" height="13" rx="1.7" fill="' + c[2] + '"/></g></svg>';
    }
    function sitter() {
      var c = look;
      return '<svg class="sitter" viewBox="0 0 30 56" style="width:30px;height:auto;left:calc(72% + 12px)" aria-hidden="true">' +
        '<rect x="25" y="36" width="4.5" height="17" rx="2" fill="#4a3728"/><rect x="25" y="52" width="8" height="4" rx="2" fill="#3a2a20"/><rect x="8" y="32" width="21" height="5.5" rx="2.7" fill="#4a3728"/>' +
        '<rect x="6" y="14" width="14" height="22" rx="6" fill="' + c[0] + '"/><circle cx="13" cy="8" r="6" fill="' + c[2] + '"/><path d="M7 7 q1 -7 7 -7 q5 0 5 6 q-4 -3 -12 1z" fill="' + c[1] + '"/>' +
        '<rect class="armp" x="16" y="17" width="3.4" height="18" rx="1.7" fill="' + c[2] + '"/></svg>';
    }
    function heart(x, bottom) {
      var h = document.createElement('span'); h.className = 'pet-heart'; h.textContent = '\u2665'; h.setAttribute('aria-hidden', 'true');
      h.style.left = x + 'px'; h.style.bottom = bottom + 'px'; host.appendChild(h); setTimeout(function () { h.remove(); }, 1600);
    }
    function hearts(x, bottom, n) { for (var i = 0; i < n; i++) setTimeout(function () { heart(x + (Math.random() * 10 - 5), bottom); }, i * 950); }
    function walk(el, from, to, done) {
      var secs = Math.max(0.5, Math.abs(to - from) / 42);
      el.style.transition = 'none'; el.style.left = from + 'px';
      void el.offsetWidth;
      el.style.transition = 'left ' + secs.toFixed(2) + 's linear'; el.style.left = to + 'px';
      setTimeout(done, secs * 1000 + 80);
    }
    function mk(flip, left) {
      var el = document.createElement('span'); el.className = 'petter walking'; el.setAttribute('aria-hidden', 'true');
      el.innerHTML = walker(flip); el.style.left = left + 'px'; host.appendChild(el); return el;
    }
    // a dog or a cow that is walking: it stops, the stranger comes up to its head, pats it, and both go on their way
    function patMoving(pet, bottom) {
      var hr = host.getBoundingClientRect(), pr = pet.getBoundingClientRect(), front = pr.right - hr.left;
      if (pr.left - hr.left < 6 || front > hr.width - 90) return false;
      busy = true; pick(); pet.classList.add('halt');
      var el = mk(true, hr.width + 8);
      walk(el, hr.width + 8, front - 4, function () {
        el.classList.remove('walking'); el.classList.add('petting'); hearts(front - 8, bottom, 4);
        setTimeout(function () {
          el.innerHTML = walker(false); el.classList.remove('petting'); el.classList.add('walking'); pet.classList.remove('halt');
          walk(el, front - 4, hr.width + 8, function () { el.remove(); busy = false; });
        }, 4200);
      });
      return true;
    }
    // the cat on the bench: someone walks over, sits down beside her and pats her
    function patCat() {
      if (!bench || !cat) return false;
      var hr = host.getBoundingClientRect(), bl = bench.getBoundingClientRect().left - hr.left;
      busy = true; pick();
      var el = mk(false, -40), seat = host.querySelector('.sitter');
      if (seat) seat.remove();
      host.insertBefore(el, null);
      walk(el, -40, bl - 14, function () {
        el.remove(); host.insertAdjacentHTML('beforeend', sitter()); seat = host.querySelector('.sitter');
        void seat.offsetWidth; seat.classList.add('on');
        var cr = cat.getBoundingClientRect(); hearts(cr.left - hr.left + cr.width * 0.45, 52, 4);
        setTimeout(function () {
          seat.classList.remove('on');
          setTimeout(function () {
            seat.remove();
            var out = mk(true, bl - 14);
            walk(out, bl - 14, -40, function () { out.remove(); busy = false; });
          }, 500);
        }, 4600);
      });
      return true;
    }
    function visit() {
      var next = 11000 + Math.random() * 11000;
      if (!busy && world.classList.contains('awake')) {
        // whoever was patted longest ago goes first, so the cat, the dog and the cow all get their turn
        var tries = [{ n: 'cat', go: function () { return patCat(); } }, { n: 'dog', go: function () { return patMoving(dog, 30); } }, { n: 'cow', go: function () { return patMoving(cow, 40); } }]
          .sort(function (a, b) { return (lastPat[a.n] || 0) - (lastPat[b.n] || 0) || Math.random() - 0.5; });
        for (var i = 0; i < tries.length; i++) if (tries[i].go()) { lastPat[tries[i].n] = Date.now(); break; }
      }
      setTimeout(visit, next);
    }
    setTimeout(visit, 5000);
  })();

  // only animate what is on screen
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) { list.forEach(function (e) { e.target.classList.toggle('awake', e.isIntersecting); }); }, { rootMargin: '80px' });
    sections.forEach(function (s) { io.observe(s); });
  } else sections.forEach(function (s) { s.classList.add('awake'); });

  // the waves swell while you scroll and settle when you stop
  var last = window.scrollY, swell = 0, running = false;
  function settle() {
    var now = window.scrollY;
    swell = Math.min(1, swell * 0.93 + Math.abs(now - last) / 260);
    last = now;
    document.documentElement.style.setProperty('--swell', swell.toFixed(3));
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      // the side scenery drifts a little slower than the page
      s.style.setProperty('--drift', ((r.top + r.height / 2 - window.innerHeight / 2) * 0.05).toFixed(1) + 'px');
    });
    if (swell > 0.004) requestAnimationFrame(settle); else running = false;
  }
  window.addEventListener('scroll', function () { if (!running) { running = true; requestAnimationFrame(settle); } }, { passive: true });
  settle();
})();
