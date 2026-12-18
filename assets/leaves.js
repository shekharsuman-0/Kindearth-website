/* A few leaves drift across the top of the home page; tapping one opens Grow Mode. Decorative only. */
(function () {
  var hero = document.querySelector('.hero'), enter = document.querySelector('.grow-enter');
  if (!hero || !enter) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var box = document.createElement('div');
  box.className = 'wind-leaves'; box.setAttribute('aria-hidden', 'true');
  var cols = ['#7E9266', '#a9b98a', '#d98b3a', '#6d8a5a'];
  for (var i = 0; i < 5; i++) {
    var b = document.createElement('button');
    b.type = 'button'; b.tabIndex = -1; b.className = 'wind-leaf';
    b.style.cssText = 'top:' + (12 + i * 14) + '%;animation-duration:' + (22 + i * 5) + 's;animation-delay:-' + (i * 7) + 's;color:' + cols[i % 4];
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 20 C3 8 12 3 21 4 C21 14 15 21 3 20Z" fill="currentColor" opacity=".7"/><path d="M4 19 L16 8" stroke="#F5EFE6" stroke-width="1" fill="none"/></svg>';
    b.addEventListener('click', function () { enter.click(); });
    box.appendChild(b);
  }
  hero.appendChild(box);
})();
