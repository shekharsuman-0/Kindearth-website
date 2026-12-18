/* More original drawings for Grow Mode: the things that harm a forest and a river.
   Feet at (0,0), facing right. Added to window.keArt. */
(function () {
  var A = window.keArt;
  if (!A) return;
  A.logTruck = '<g>' +
    '<rect x="-76" y="-24" width="126" height="10" rx="3" fill="#3a332d"/>' +
    '<rect x="-74" y="-36" width="86" height="12" fill="#6b5a41"/>' +
    '<g fill="#8a5b3a" stroke="#5e3f27" stroke-width="1.5"><rect x="-72" y="-50" width="82" height="14" rx="7"/><rect x="-72" y="-64" width="82" height="14" rx="7"/><rect x="-66" y="-78" width="70" height="14" rx="7"/></g>' +
    '<g fill="#d2a874" stroke="#5e3f27" stroke-width="1.2"><circle cx="-70" cy="-43" r="6"/><circle cx="-70" cy="-57" r="6"/><circle cx="-64" cy="-71" r="6"/></g>' +
    '<path d="M18 -24 V-60 H38 L52 -40 V-24Z" fill="#b8532e"/><rect x="25" y="-55" width="14" height="13" fill="#cfe0e0"/>' +
    '<g fill="#2b2622"><circle cx="-56" cy="-12" r="11"/><circle cx="-32" cy="-12" r="11"/><circle cx="26" cy="-12" r="11"/><circle cx="44" cy="-12" r="9"/></g>' +
    '<g fill="#8a8078"><circle cx="-56" cy="-12" r="4"/><circle cx="-32" cy="-12" r="4"/><circle cx="26" cy="-12" r="4"/><circle cx="44" cy="-12" r="3.5"/></g>' +
    '<g class="smoke" fill="#8d857c"><circle cx="30" cy="-66" r="5"/><circle cx="34" cy="-80" r="8"/></g></g>';

  A.dredger = '<g>' +
    '<path d="M-90 -8 H76 L62 14 H-74Z" fill="#6c7a85"/><path d="M-86 -2 H70" stroke="#b5623f" stroke-width="4"/>' +
    '<path d="M-78 -8 q 26 -34 70 0Z" fill="#d8b98a"/>' +
    '<rect x="-4" y="-44" width="44" height="36" fill="#cfd5d8"/><rect x="2" y="-38" width="14" height="14" fill="#8fb6bd"/><rect x="-8" y="-50" width="52" height="8" fill="#4a5560"/>' +
    '<rect x="26" y="-64" width="7" height="22" fill="#4a5560"/>' +
    '<path d="M44 -26 L84 -64" stroke="#7a5c42" stroke-width="7" stroke-linecap="round"/>' +
    '<g class="dig"><path d="M84 -64 L104 -6" stroke="#4a5560" stroke-width="8" stroke-linecap="round"/></g>' +
    '<g class="smoke" fill="#d8b98a"><circle cx="104" cy="-2" r="8"/><circle cx="116" cy="2" r="6"/><circle cx="94" cy="4" r="6"/></g>' +
    '<g class="smoke" fill="#8d857c"><circle cx="30" cy="-70" r="5"/><circle cx="34" cy="-84" r="8"/></g></g>';

  A.sandTruck = '<g>' +
    '<rect x="-66" y="-22" width="116" height="9" rx="3" fill="#3a332d"/>' +
    '<path d="M-68 -24 H20 L12 -52 H-62Z" fill="#6f7a50"/>' +
    '<path d="M-64 -52 q 26 -26 74 0Z" fill="#d8b98a"/>' +
    '<path d="M22 -24 V-56 H40 L52 -38 V-24Z" fill="#c4881f"/><rect x="28" y="-51" width="12" height="12" fill="#cfe0e0"/>' +
    '<g fill="#2b2622"><circle cx="-46" cy="-11" r="10"/><circle cx="-24" cy="-11" r="10"/><circle cx="34" cy="-11" r="10"/></g>' +
    '<g fill="#8a8078"><circle cx="-46" cy="-11" r="3.5"/><circle cx="-24" cy="-11" r="3.5"/><circle cx="34" cy="-11" r="3.5"/></g>' +
    '<g class="smoke" fill="#8d857c"><circle cx="34" cy="-62" r="5"/><circle cx="38" cy="-76" r="8"/></g></g>';

  A.flame = '<g class="flick"><path d="M0 0 C-15 -4 -15 -24 -4 -38 C-4 -26 2 -24 5 -33 C16 -22 18 -6 0 0Z" fill="#f2813a"/><path d="M0 0 C-8 -3 -8 -15 -1 -22 C0 -14 4 -13 6 -18 C10 -10 8 -2 0 0Z" fill="#f7c04f"/></g><g class="smoke" fill="#6f6a64"><circle cx="2" cy="-46" r="6"/><circle cx="6" cy="-60" r="9"/></g>';

  // a small cleaning boat
  A.boat = '<g><path d="M-58 -8 H58 L42 12 H-42Z" fill="#8a5b3a"/><path d="M-58 -8 H58" stroke="#5e3f27" stroke-width="3.5"/><path d="M-46 2 H46" stroke="#26686C" stroke-width="3"/><path d="M24 -8 L34 -40" stroke="#4A3728" stroke-width="2.6"/></g>';

  // someone creeping about with a net and a sack
  A.poacher = '<g class="work">' +
    '<path d="M-5 -16 L-7 0 M4 -16 L7 0" stroke="#2f2b26" stroke-width="5" stroke-linecap="round"/>' +
    '<ellipse cx="-13" cy="-26" rx="7" ry="10" fill="#a99372"/>' +
    '<rect x="-9" y="-36" width="18" height="22" rx="7" fill="#5a5646"/>' +
    '<circle cy="-44" r="8" fill="#b88660"/><path d="M-10 -46 a10 9 0 0 1 20 0 v3 h-20Z" fill="#2f2b26"/>' +
    '<path d="M5 -30 L14 -22" stroke="#b88660" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M10 -26 L34 -8" stroke="#4A3728" stroke-width="2.6"/><path d="M28 -12 a13 10 0 1 0 15 7Z" fill="none" stroke="#4A3728" stroke-width="1.6"/></g>';
})();
