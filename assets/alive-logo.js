/* The big logo, alive: the tree bends in the wind (the lettering stays still), leaves sprout and sway,
   flowers bud, bloom and shed, and the river flows.
   It splits the logo picture by colour, so the artwork itself is unchanged.
   Without this file (or with reduced motion) the plain picture is shown. */
(function () {
  var hero = document.querySelector('.hero');
  if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  var W = 1240, H = Math.round(W * 617 / 1618), PAD = 36;
  var cache = {}, scene = null, born = null, visible = true, running = false;
  var gust = 0, falling = [], petals = [], nextFall = 0;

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
      // water is blue-green (blue at least as strong as green); sage leaves are yellow-green. Pale teal edge pixels used to be mistaken for leaf and got left behind as streaks when the water moved
      kind[i] = p[k + 1] > p[k] + 4 ? (p[k + 2] >= p[k + 1] - 6 && p[k + 2] > p[k] + 8 ? 2 : 1) : 3;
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

    function only(type, keep) {
      var c = layer(W, H), cx = c.getContext('2d'), out = cx.createImageData(W, H);
      var wx0 = W, wx1 = 0;
      for (var j = 0; j < n; j++) {
        if (kind[j] !== type || (keep && !keep(j))) continue;
        var s = j * 4;
        out.data[s] = p[s]; out.data[s + 1] = p[s + 1]; out.data[s + 2] = p[s + 2]; out.data[s + 3] = p[s + 3];
        var x = j % W; if (x < wx0) wx0 = x; if (x > wx1) wx1 = x;
      }
      cx.putImageData(out, 0, 0);
      return { img: c, x0: wx0, x1: wx1 };
    }
    var tree = treeMask(kind);
    var letters = only(3, function (j) { return !tree[j]; }).img;
    var wood = only(3, function (j) { return !!tree[j]; }).img;
    return { leaves: leaves, water: only(2), letters: letters, wood: wood, flowers: seats(tree), sway: rig(tree, leaves) };
  }

  // The tree is the K: every brown shape that reaches the left edge. The other letters do not.
  function treeMask(kind) {
    var n = W * H, seen = new Uint8Array(n), tree = new Uint8Array(n);
    for (var i = 0; i < n; i++) {
      if (kind[i] !== 3 || seen[i]) continue;
      var stack = [i], px = [], minX = W;
      seen[i] = 1;
      while (stack.length) {
        var q = stack.pop(), x = q % W;
        px.push(q);
        if (x < minX) minX = x;
        [q - 1, q + 1, q - W, q + W, q - W - 1, q - W + 1, q + W - 1, q + W + 1].forEach(function (m) {
          if (m >= 0 && m < n && kind[m] === 3 && !seen[m]) { seen[m] = 1; stack.push(m); }
        });
      }
      if (minX < W * 0.18) px.forEach(function (q) { tree[q] = 1; });
      else if (px.length < 260) px.forEach(function (q) { kind[q] = 0; });
    }
    return tree;
  }

  // Flowers sit on the thinnest twigs, spread apart
  function seats(tree) {
    var spots = [], x, y;
    for (y = 14; y < H * 0.5; y += 4) {
      for (x = 14; x < W - 14; x += 4) {
        if (!tree[y * W + x]) continue;
        var around = 0;
        for (var dy = -12; dy <= 12; dy += 3) for (var dx = -12; dx <= 12; dx += 3) around += tree[(y + dy) * W + x + dx];
        spots.push({ x: x, y: y, thick: around });
      }
    }
    spots.sort(function (a, b) { return a.thick - b.thick; });
    var chosen = [];
    spots.forEach(function (p) {
      if (chosen.length < 12 && chosen.every(function (c) { return Math.hypot(c.x - p.x, c.y - p.y) > 62; })) chosen.push(p);
    });
    chosen.forEach(function (c, i) {
      c.born = 1.6 + ((i * 5) % 12) * 0.3;
      c.life = 15 + (i % 4) * 2.5;
      c.colour = i % 3;
      c.size = 15 + (i % 3) * 2.5;
      c.shed = -1;
    });
    return chosen;
  }

  // How far each point of the tree can move: nothing at the trunk, most at the far twigs
  function rig(tree, leaves) {
    var row = Math.round(H * 0.68), sum = 0, count = 0, i, x, y, maxX = 0;
    for (x = 0; x < W * 0.3; x++) if (tree[row * W + x]) { sum += x; count++; }
    var px = count ? sum / count : W * 0.12, py = row;
    for (i = 0; i < W * H; i++) if (tree[i] && i % W > maxX) maxX = i % W;
    // the picture must reach past the farthest leaf too, or a leaf at the twig tip is cut off with a hard edge
    var edge = maxX;
    leaves.forEach(function (l) { edge = Math.max(edge, l.x + l.img.width); });
    var rw = Math.min(W + PAD * 2, edge + PAD * 3), rh = H + PAD * 2;
    var reach = Math.hypot(maxX - px, py);
    var weight = new Float32Array(rw * rh);
    for (y = 0; y < rh; y++) {
      for (x = 0; x < rw; x++) {
        var lx = x - PAD, ly = y - PAD;
        var far = Math.min(1, Math.hypot(lx - px, ly - py) / reach);
        var up = Math.max(0, Math.min(1, (py - ly) / 90));
        weight[y * rw + x] = Math.pow(far, 1.25) * up * up * (3 - 2 * up);
      }
    }
    var flat = layer(rw, rh), bent = layer(rw, rh);
    return {
      w: rw, h: rh, weight: weight, flat: flat, bent: bent,
      fx: flat.getContext('2d', { willReadFrequently: true }),
      bx: bent.getContext('2d'),
      out: bent.getContext('2d').createImageData(rw, rh)
    };
  }

  // the push of the wind at a point, in picture pixels
  function push(lx, ly, t) {
    var strength = 0.75 + 0.25 * Math.sin(t * 0.43) + gust * 0.9;
    return {
      x: strength * (17 * Math.sin(t * 1.35 - ly * 0.006) + 7 * Math.sin(t * 2.3 + lx * 0.011) + gust * 14),
      y: strength * (11 * Math.sin(t * 1.35 - lx * 0.008 - 0.9) + 4 * Math.sin(t * 2.9 + lx * 0.02))
    };
  }

  // Redraw the tree picture bent by the wind, pixel by pixel so no seams appear
  function bend(rigged, t) {
    var w = rigged.w, h = rigged.h, weight = rigged.weight, out = rigged.out.data;
    var src = rigged.fx.getImageData(0, 0, w, h).data;
    var colX = new Float32Array(w), colY = new Float32Array(w), rowX = new Float32Array(h);
    var strength = 0.75 + 0.25 * Math.sin(t * 0.43) + gust * 0.9, x, y;
    for (x = 0; x < w; x++) {
      var lx = x - PAD;
      colX[x] = strength * (7 * Math.sin(t * 2.3 + lx * 0.011) + gust * 14);
      colY[x] = strength * (11 * Math.sin(t * 1.35 - lx * 0.008 - 0.9) + 4 * Math.sin(t * 2.9 + lx * 0.02));
    }
    for (y = 0; y < h; y++) rowX[y] = strength * 17 * Math.sin(t * 1.35 - (y - PAD) * 0.006);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        var i = y * w + x, o = i * 4, k = weight[i];
        var sx = x - k * (rowX[y] + colX[x]), sy = y - k * colY[x];
        var x0 = Math.floor(sx), y0 = Math.floor(sy);
        if (x0 < 0 || y0 < 0 || x0 >= w - 1 || y0 >= h - 1) { out[o + 3] = 0; continue; }
        var fx = sx - x0, fy = sy - y0, a = (y0 * w + x0) * 4, b = a + 4, c = a + w * 4, d = c + 4;
        var wa = (1 - fx) * (1 - fy) * src[a + 3], wb = fx * (1 - fy) * src[b + 3];
        var wc = (1 - fx) * fy * src[c + 3], wd = fx * fy * src[d + 3];
        var alpha = wa + wb + wc + wd;
        if (alpha < 1) { out[o + 3] = 0; continue; }
        out[o] = (src[a] * wa + src[b] * wb + src[c] * wc + src[d] * wd) / alpha;
        out[o + 1] = (src[a + 1] * wa + src[b + 1] * wb + src[c + 1] * wc + src[d + 1] * wd) / alpha;
        out[o + 2] = (src[a + 2] * wa + src[b + 2] * wb + src[c + 2] * wc + src[d + 2] * wd) / alpha;
        out[o + 3] = alpha;
      }
    }
    rigged.bx.putImageData(rigged.out, 0, 0);
  }

  var PETALS = [['#E8907A', '#F8E7C9'], ['#B5623F', '#F2D9A6'], ['#F0B3A6', '#B5623F']];

  function petal(g, length, width) {
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(width, -length * 0.35, width * 0.85, -length, 0, -length);
    g.bezierCurveTo(-width * 0.85, -length, -width, -length * 0.35, 0, 0);
    g.fill();
  }

  // One flower: a bud swells, opens, stays, then sheds its petals and starts again
  function flower(g, f, t) {
    if (t < f.born) return;
    var turn = Math.floor((t - f.born) / f.life), age = (t - f.born) - turn * f.life;
    if (age > f.life - 2) {
      if (f.shed !== turn) {
        f.shed = turn;
        var at = push(f.x, f.y, t), k = scene.sway.weight[(Math.round(f.y) + PAD) * scene.sway.w + Math.round(f.x) + PAD] || 0;
        for (var p = 0; p < 4; p++) petals.push({ x: f.x + at.x * k, y: f.y + at.y * k, at: t + p * 0.18, colour: PETALS[f.colour][0], drift: Math.random() * 90 - 20, size: f.size * 0.7 });
      }
      return;
    }
    var grow = ease(age / 1.1), open = ease((age - 1.3) / 1.6), R = f.size;
    g.save();
    g.translate(f.x, f.y);
    g.scale(grow, grow);
    g.rotate(Math.sin(t * 1.6 + f.x) * 0.12 - (1 - open) * 0.9);
    g.fillStyle = PETALS[f.colour][0];
    if (open <= 0.02) {
      petal(g, R * 0.85, R * 0.42);
      g.fillStyle = '#66794f';
      for (var s = -1; s <= 1; s += 2) { g.save(); g.rotate(s * 0.65); petal(g, R * 0.5, R * 0.18); g.restore(); }
    } else {
      for (var n = 0; n < 5; n++) {
        g.save();
        g.rotate(n * Math.PI * 2 / 5 * open + (n - 2) * 0.12 * (1 - open));
        petal(g, R * (0.85 + 0.25 * open), R * (0.42 + 0.2 * open));
        g.restore();
      }
      g.fillStyle = PETALS[f.colour][1];
      g.beginPath();
      g.arc(0, 0, R * 0.27 * open, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }

  var ease = function (t) { return t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); };

  function drawLeaf(g, l, angle, size) {
    g.save();
    g.translate(l.px, l.py);
    g.rotate(angle);
    g.scale(size, size);
    g.drawImage(l.img, l.x - l.px, l.y - l.py);
    g.restore();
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
    // the river: ripples travel outwards, and stay still where it leaves the trunk
    var w = scene.water, flow = Math.min(1, t / 1.4), span = w.x1 - w.x0;
    var end = w.x0 + span * flow;
    for (var x = w.x0; x < end; x += 2) {
      var far = (x - w.x0) / span;
      var dy = Math.sin(x * 0.022 - t * 3.1) * 7 * Math.min(1, far * 2.2);
      ctx.drawImage(w.img, x, 0, 2, H, x, dy, 2, H);
    }

    ctx.drawImage(scene.letters, 0, 0);

    var rigged = scene.sway, g = rigged.fx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, rigged.w, rigged.h);
    g.translate(PAD, PAD);
    scene.leaves.forEach(function (l) {
      var sway = Math.sin(t * 1.9 + l.phase) * (0.09 * wind + gust * 0.18) + Math.sin(t * 5.3 + l.phase * 2) * (0.02 + gust * 0.07);
      var size = ease((t - l.delay) / 0.7);
      if (size > 0) drawLeaf(g, l, sway, size);
    });
    g.drawImage(scene.wood, 0, 0);
    scene.flowers.forEach(function (f) { flower(g, f, t); });
    bend(rigged, t);
    ctx.drawImage(rigged.bent, -PAD, -PAD);

    petals = petals.filter(function (p) { return t - p.at < 4; });
    petals.forEach(function (p) {
      var a = (t - p.at) / 4;
      if (a < 0) return;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - a) * 1.8);
      ctx.translate(p.x + Math.sin(a * 10 + p.drift) * 26 + p.drift * a, p.y + a * a * (H - p.y) * 0.9 + a * 30);
      ctx.rotate(a * 6 + p.drift);
      ctx.fillStyle = p.colour;
      petal(ctx, p.size, p.size * 0.5);
      ctx.restore();
    });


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
      drawLeaf(ctx, l, a * 5, 0.55);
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
      falling = []; petals = [];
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
