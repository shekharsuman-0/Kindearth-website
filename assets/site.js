/* KindEarth shared page behaviour: menu, scroll reveal, card flips, tabs, share. */
(function(){
  /* mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links){
    toggle.addEventListener('click', function(){
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.textContent = open ? 'Menu' : 'Close';
      links.classList.toggle('open', !open);
    });
    document.addEventListener('keydown', function(ev){
      if (ev.key === 'Escape' && links.classList.contains('open')) { toggle.click(); toggle.focus(); }
    });
  }

  /* scroll reveal */
  var els = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if (entry.isIntersecting){ entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function(el){ io.observe(el); });
    /* the last blocks can sit just outside the trigger zone, so show
       everything once there's no more room to scroll */
    function revealNearBottom(){
      if ((window.innerHeight + window.scrollY) >= (document.documentElement.scrollHeight - 2)){
        els.forEach(function(el){ if (!el.classList.contains('in')){ el.classList.add('in'); io.unobserve(el); } });
      }
    }
    window.addEventListener('scroll', revealNearBottom, { passive: true });
    window.addEventListener('resize', revealNearBottom);
    revealNearBottom();
  } else {
    els.forEach(function(el){ el.classList.add('in'); });
  }

  /* product cards: "View app" / "Back" flips the card */
  document.querySelectorAll('.app-card [data-flip]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var card = btn.closest('.app-card');
      if (card) card.classList.toggle('flipped');
    });
  });

  /* gentle parallax on floating shapes */
  var floaters = document.querySelectorAll('.float-wrap');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && floaters.length){
    var ticking = false;
    window.addEventListener('scroll', function(){
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function(){
        var y = window.scrollY * 0.05;
        floaters.forEach(function(f){ f.style.transform = 'translateY(' + (-y) + 'px)'; });
        ticking = false;
      });
    }, { passive: true });
  }

  /* Grove / Curb / Ripple tabs */
  var multiCard = document.getElementById('multi-card');
  if (multiCard){
    var apps = JSON.parse(multiCard.getAttribute('data-apps'));
    var nameEl = document.getElementById('multi-name');
    var descEl = document.getElementById('multi-desc');
    var tabButtons = multiCard.querySelectorAll('.multi-tab-btn');
    var setActive = function(key){
      var app = apps[key];
      if (!app) return;
      nameEl.textContent = app.name;
      descEl.textContent = app.desc;
      tabButtons.forEach(function(btn){ btn.classList.toggle('active', btn.getAttribute('data-app') === key); });
    };
    setActive('grove');
    tabButtons.forEach(function(btn){
      btn.addEventListener('click', function(ev){
        ev.stopPropagation();
        setActive(btn.getAttribute('data-app'));
        if (!multiCard.classList.contains('flipped')) multiCard.classList.add('flipped');
      });
    });
  }

  /* share buttons: use the phone's share sheet, or copy the link */
  document.querySelectorAll('[data-share]').forEach(function(btn){
    var note = document.getElementById(btn.getAttribute('aria-describedby') || '');
    btn.addEventListener('click', async function(){
      var data = { title: 'KindEarth', text: 'No one should have to care alone. KindEarth is building a family of small apps that make everyday kindness easy.', url: 'https://www.kindearth.app/' };
      try {
        if (navigator.share) { await navigator.share(data); return; }
        await navigator.clipboard.writeText(data.url);
        if (note) note.textContent = 'Link copied. Thank you for sharing!';
      } catch (e) {
        if (note && e && e.name !== 'AbortError') note.textContent = 'Copy this link: www.kindearth.app';
      }
    });
  });
})();
