/* Every button and card answers a touch: a soft ripple spreads from the finger and a few
   petals float off. No blue tap flash. Decoration only; everything works without it. */
(function () {
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PETALS = ['#F0A3B4', '#F2C14E', '#E8907A', '#9DB27F', '#c9a3e0'];
  var TARGETS = '.btn, .care-card, .heart-button, .grow-actions button, .grow-enter, .stage-bar button, .learn-close, .theme-switch, .nav-links a, .link-quiet, .menu-button, .phone-menu a, .footer-links a';

  function burst(host, x, y) {
    var ring = document.createElement('span');
    ring.className = 'tap-ring';
    ring.style.left = x + 'px'; ring.style.top = y + 'px';
    host.appendChild(ring);
    setTimeout(function () { ring.remove(); }, 800);
    if (calm) return;
    for (var i = 0; i < 5; i++) {
      var p = document.createElement('span'), a = Math.random() * Math.PI * 2, d = 26 + Math.random() * 30;
      p.className = 'tap-petal';
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.background = PETALS[i % PETALS.length];
      p.style.setProperty('--dx', Math.cos(a) * d + 'px');
      p.style.setProperty('--dy', Math.sin(a) * d - 14 + 'px');
      host.appendChild(p);
      setTimeout(function (n) { n.remove(); }.bind(null, p), 900);
    }
  }

  document.addEventListener('pointerdown', function (e) {
    var host = e.target.closest && e.target.closest(TARGETS);
    if (!host || host.disabled) return;
    var r = host.getBoundingClientRect();
    host.classList.add('tap-host');
    host.classList.add('pressed');
    burst(host, e.clientX - r.left, e.clientY - r.top);
    var off = function () { host.classList.remove('pressed'); };
    host.addEventListener('pointerup', off, { once: true });
    host.addEventListener('pointercancel', off, { once: true });
    host.addEventListener('pointerleave', off, { once: true });
  }, { passive: true });
})();
