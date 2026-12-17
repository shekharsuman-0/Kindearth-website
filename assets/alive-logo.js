/* The big logo, alive: leaves sprout and sway, the river flows, the tree breathes.
   It splits the logo picture by colour, so the artwork itself is unchanged.
   Without this file (or with reduced motion) the plain picture is shown. */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  var W = 1240, H = Math.round(W * 617 / 1618), PAD = 36;
  var cache = {}, scene = null, born = null, visible = true, running = false;
  var gust = 0, falling = [], nextFall = 0;

  var canvas = document.createElement('canvas');
  canvas.className = 'hero-logo alive-logo';
  canvas.width = W + PAD * 2;
  canvas.height = H + PAD * 2;
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', 'KindEarth');
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  function layer(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  // Sage pixels are leaves, teal pixels are water, everything else is tree and lettering
  function split(img) {
    var src = layer(W, H), sx = src.getContext('2d', { willReadFrequently: true });
    sx.drawImage(img, 0, 0, W, H);
    var data = sx.getImageData(0, 0, W, H), p = data.data, n = W * H;
    var kind = new Uint8Array(n), i, k;
    for (i = 0, k = 0; i < n; i++, k += 4) {
      if (p[k + 3] < 8) continue;
      kind[i] = p[k + 1] > p[k] + 4 ? (p[k + 2] > p[k] + 25 ? 2 : 1) : 3;
    }

    // Soft outline pixels belong to the leaf or water they edge, or they would be left behind
    for (var pass = 0; pass < 3; pass++) {
      var before = kind.slice();
      for (i = W; i < n - W; i++) {
        if (!p[i * 4 + 3] || p[i * 4 + 3] > 245 || (before[i] !== 3 && before[i] !== 0)) continue;
        var near = [before[i - 1], before[i + 1], before[i - W], before[i + W]];
        if (near.indexOf(2) !== -1) kind[i] = 2; else if (near.indexOf(1) !== -1) kind[i] = 1;
      }
    }

    // Where a twig crosses a leaf, fill the leaf in behind it so no gap shows when it sways
    var leafPix = new Uint8Array(n), colour = null;
    for (i = 0; i < n; i++) if (kind[i] === 1) { leafPix[i] = 1; if (!colour && p[i * 4 + 3] > 250) colour = [p[i * 4], p[i * 4 + 1], p[i * 4 + 2]]; }
    var filled = new Uint8Array(n);
    [1, W].forEach(function (step) {
      for (var j = 0; j < n; j++) {
        if (kind[j] !== 3) continue;
        var a = false, b = false, d;
        for (d = 1; d <= 9; d++) {
          if (j - d * step >= 0 && leafPix[j - d * step]) a = true;
          if (j + d * step < n && leafPix[j + d * step]) b = true;
        }
        if (a && b) filled[j] = 1;
      }
    });
    for (i = 0; i < n; i++) if (filled[i]) leafPix[i] = 1;

    // Each separate patch of sage is one leaf
    var seen = new Uint8Array(n), leaves = [], stack = [];
    for (i = 0; i < n; i++) {
      if (!leafPix[i] || seen[i]) continue;
      var px = [], x0 = W, y0 = H, x1 = 0, y1 = 0, jx = 0, jy = 0, joins = 0;
      stack.push(i); seen[i] = 1;
      while (stack.length) {
        var q = stack.pop(), x = q % W, y = (q / W) | 0;
        px.push(q);
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        [x > 0 ? q - 1 : -1, x < W - 1 ? q + 1 : -1, q - W, q + W].forEach(function (m) {
          if (m < 0 || m >= n) return;
          if (kind[m] === 3) { jx += x; jy += y; joins++; }
          if (leafPix[m] && !seen[m]) { seen[m] = 1; stack.push(m); }
        });
      }
      if (px.length < 120) continue;
      var lw = x1 - x0 + 1, lh = y1 - y0 + 1;
      var c = layer(lw, lh), cx = c.getContext('2d'), out = cx.createImageData(lw, lh);
      px.forEach(function (q) {
        var o = (((q / W) | 0) - y0) * lw + (q % W - x0), s = q * 4, t = o * 4;
        if (filled[q] && colour) { out.data[t] = colour[0]; out.data[t + 1] = colour[1]; out.data[t + 2] = colour[2]; out.data[t + 3] = 255; }
        else { out.data[t] = p[s]; out.data[t + 1] = p[s + 1]; out.data[t + 2] = p[s + 2]; out.data[t + 3] = p[s + 3]; }
      });
      cx.putImageData(out, 0, 0);
      // the leaf turns around the spot where it joins its twig
      leaves.push({
        img: c, x: x0, y: y0,
        px: joins ? jx / joins : x0 + lw / 2,
        py: joins ? jy / joins : y1
      });
    }
    leaves.sort(function (a, b) { return a.px - b.px; });
    leaves.forEach(function (l, idx) { l.phase = idx * 1.7; l.delay = 0.35 + idx * 0.13; });

    function only(type) {
      var c = layer(W, H), cx = c.getContext('2d'), out = cx.createImageData(W, H);
      var wx0 = W, wx1 = 0;
      for (var j = 0; j < n; j++) {
        if (kind[j] !== type) continue;
        var s = j * 4;
        out.data[s] = p[s]; out.data[s + 1] = p[s + 1]; out.data[s + 2] = p[s + 2]; out.data[s + 3] = p[s + 3];
        var x = j % W; if (x < wx0) wx0 = x; if (x > wx1) wx1 = x;
      }
      cx.putImageData(out, 0, 0);
      return { img: c, x0: wx0, x1: wx1 };
    }
    return { leaves: leaves, water: only(2), bark: only(3).img };
  }

  var ease = function (t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };

  function drawLeaf(l, angle, size) {
    ctx.save();
    ctx.translate(l.px, l.py);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.drawImage(l.img, l.x - l.px, l.y - l.py);
    ctx.restore();
  }

  function draw(now) {
    if (!visible) { running = false; return; }
    if (born === null) born = now;
    var t = (now - born) / 1000;
    gust *= 0.975;
    var wind = 0.55 + 0.45 * Math.sin(t * 0.45) * Math.sin(t * 0.23);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(PAD, PAD);
    // a slow breath, rooted at the foot of the tree
    var breath = 1 + 0.006 * Math.sin(t * 1.25);
    ctx.translate(150, H); ctx.scale(1, breath); ctx.translate(-150, -H);

    scene.leaves.forEach(function (l) {
      var sway = Math.sin(t * 1.9 + l.phase) * (0.05 * wind + gust * 0.16) + Math.sin(t * 5.3 + l.phase * 2) * gust * 0.07;
      var size = ease((t - l.delay) / 0.7);
      if (size > 0) drawLeaf(l, sway, size);
    });

    // the river: ripples travel outwards, and stay still where it leaves the trunk
    var w = scene.water, flow = Math.min(1, t / 1.4), span = w.x1 - w.x0;
    var end = w.x0 + span * flow;
    for (var x = w.x0; x < end; x += 2) {
      var far = (x - w.x0) / span;
      var dy = Math.sin(x * 0.022 - t * 3.1) * 7 * Math.min(1, far * 2.2);
      ctx.drawImage(w.img, x, 0, 2, H, x, dy, 2, H);
    }

    ctx.drawImage(scene.bark, 0, 0);

    // now and then a leaf lets go and drifts down
    if (t > nextFall && scene.leaves.length) {
      if (nextFall) falling.push({ leaf: scene.leaves[Math.floor(Math.random() * scene.leaves.length)], at: t });
      nextFall = t + 5 + Math.random() * 4;
    }
    falling = falling.filter(function (f) { return t - f.at < 4.5; });
    falling.forEach(function (f) {
      var a = (t - f.at) / 4.5, l = f.leaf;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - a) * 1.8);
      ctx.translate(Math.sin(a * 9) * 38 + a * 90, a * a * (H - l.py) * 0.95);
      drawLeaf(l, a * 5, 0.55);
      ctx.restore();
    });

    ctx.restore();
    requestAnimationFrame(draw);
  }

  function start() {
    if (running || !scene || !visible) return;
    running = true;
    requestAnimationFrame(draw);
  }

  function load() {
    var night = root.getAttribute('data-theme') === 'night';
    var img = hero.querySelector(night ? 'img.logo-night' : 'img.logo-day');
    if (!img) return;
    var key = img.getAttribute('src');
    if (cache[key]) { scene = cache[key]; falling = []; start(); return; }
    var pic = new Image();
    pic.onload = function () {
      try { scene = cache[key] = split(pic); } catch (e) { return; } // keep the plain picture
      falling = [];
      if (!canvas.parentNode) {
        img.parentNode.insertBefore(canvas, hero.querySelector('img.logo-day'));
        hero.classList.add('has-alive');
      }
      start();
    };
    pic.src = key;
  }

  // a touch or a passing mouse stirs the leaves
  canvas.addEventListener('pointerenter', function () { gust = Math.min(1, gust + 0.6); });
  canvas.addEventListener('pointermove', function (e) { gust = Math.min(1, gust + Math.abs(e.movementX || 0) / 400); });
  canvas.addEventListener('pointerdown', function () {
    gust = 1;
    if (!scene) return;
    for (var i = 0; i < 3; i++) falling.push({ leaf: scene.leaves[Math.floor(Math.random() * scene.leaves.length)], at: (performance.now() - born) / 1000 + i * 0.25 });
  });

  // rest while scrolled out of sight
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      start();
    }).observe(hero);
  }
  new MutationObserver(load).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  load();
})();
