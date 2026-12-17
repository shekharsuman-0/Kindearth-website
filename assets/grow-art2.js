/* More life for Grow Mode. All original drawings; feet at 0,0. */
(function () {
  var art = window.keArt;
  if (!art) return;
  var eye = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 1.6) + '" fill="#2c1f16"/>'; };
  var fishShape = function (body, tail) {
    return '<g class="swim"><path d="M-14 0 C-6 -11 10 -10 16 0 C10 10 -6 11 -14 0Z" fill="' + body + '"/><path d="M-13 0 L-24 -8 V8Z" fill="' + tail + '"/>' + eye(9, -2, 1.8) + '</g>';
  };

  art.tuft = '<path d="M-9 0 Q-7 -8 -10 -13 M-3 0 Q-3 -10 -1 -17 M3 0 Q4 -9 9 -12" stroke="#5f7d45" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  art.bush = '<g fill="#6f8a55"><circle cx="-11" cy="-9" r="11"/><circle cx="2" cy="-15" r="13"/><circle cx="14" cy="-8" r="10"/></g>';
  art.flower = '<path d="M0 0 V-11" stroke="#5f7d45" stroke-width="2"/><g class="petals"><circle cx="0" cy="-17" r="3.6"/><circle cx="5" cy="-13" r="3.6"/><circle cx="3" cy="-7.5" r="3.6"/><circle cx="-3" cy="-7.5" r="3.6"/><circle cx="-5" cy="-13" r="3.6"/></g><circle cx="0" cy="-12" r="3" fill="#F2C14E"/>';
  art.mushroom = '<rect x="-3" y="-10" width="6" height="10" rx="2" fill="#f5efe6"/><path d="M-11 -9 C-11 -21 11 -21 11 -9Z" fill="#B5623F"/><g fill="#f5efe6"><circle cx="-4" cy="-13" r="1.8"/><circle cx="4" cy="-15" r="1.5"/></g>';

  art.parrot = '<g class="hover"><path d="M-6 -6 L-22 10 L-12 -12Z" fill="#3f7d63"/><ellipse cy="-12" rx="9" ry="13" fill="#5cab4a"/><circle cx="4" cy="-26" r="8" fill="#6fbf55"/><path d="M10 -28 q9 0 5 9 l-6 -4Z" fill="#c8413a"/><path class="flap" d="M-4 -16 q-20 -4 -14 12 q10 -2 14 -4Z" fill="#3f9a52"/>' + eye(6, -28) + '</g>';
  art.squirrel = '<path d="M-6 -4 C-30 -2 -32 -38 -14 -40 C-2 -40 -6 -26 -14 -26 C-22 -24 -16 -12 -4 -14Z" fill="#a96a3f"/><ellipse cx="2" cy="-12" rx="9" ry="12" fill="#c17f4c"/><circle cx="8" cy="-27" r="8" fill="#c17f4c"/><path d="M5 -34 l1 -7 l5 6Z" fill="#a96a3f"/><circle cx="13" cy="-13" r="4" fill="#7a5c42"/>' + eye(11, -28);
  art.monkey = '<path d="M-10 -8 C-32 -6 -30 -40 -18 -40" stroke="#6b4a33" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cy="-18" rx="12" ry="16" fill="#8a6246"/><circle cx="2" cy="-42" r="12" fill="#8a6246"/><circle cx="-10" cy="-44" r="5" fill="#d9b08c"/><circle cx="14" cy="-44" r="5" fill="#d9b08c"/><ellipse cx="3" cy="-39" rx="8" ry="8.5" fill="#d9b08c"/><path d="M-8 -6 h-6 M8 -6 h6 M10 -24 q10 6 2 14" stroke="#6b4a33" stroke-width="4" fill="none" stroke-linecap="round"/>' + eye(0, -42) + eye(7, -42) + '<path d="M0 -35 q3 3 7 0" stroke="#6b4a33" stroke-width="1.4" fill="none"/>';
  art.owl = '<ellipse cy="-18" rx="14" ry="18" fill="#8a6f52"/><path d="M-13 -32 l2 -10 l8 7 M13 -32 l-2 -10 l-8 7" fill="#8a6f52"/><ellipse cy="-13" rx="9" ry="11" fill="#d9c7a8"/><g fill="#f5efe6"><circle cx="-6" cy="-27" r="6"/><circle cx="6" cy="-27" r="6"/></g>' + eye(-6, -27, 3) + eye(6, -27, 3) + '<path d="M-3 -22 h6 l-3 5Z" fill="#F2A03A"/>';
  art.hornbill = '<g class="hover"><path d="M-8 -10 L-34 -4 L-10 -20Z" fill="#2c2724"/><ellipse cy="-16" rx="13" ry="10" fill="#2c2724"/><circle cx="12" cy="-26" r="7" fill="#f5efe6"/><path d="M17 -30 C32 -34 40 -24 40 -14 C32 -22 26 -21 18 -22Z" fill="#F2B950"/><path d="M14 -33 q12 -9 20 1 l-12 1Z" fill="#E59A3A"/><path class="flap" d="M-4 -18 q-18 -22 -26 -2 q10 -2 18 8Z" fill="#453e38"/>' + eye(13, -27) + '</g>';
  art.tiger = '<g fill="#e08a35"><path d="M-30 -24 C-52 -20 -50 -46 -42 -50 C-42 -38 -36 -36 -28 -34Z"/><ellipse cy="-27" rx="33" ry="15"/><rect x="-26" y="-20" width="7" height="20" rx="3"/><rect x="-12" y="-18" width="7" height="18" rx="3"/><rect x="12" y="-18" width="7" height="18" rx="3"/><rect x="24" y="-20" width="7" height="20" rx="3"/><circle cx="33" cy="-42" r="15"/><circle cx="23" cy="-55" r="5"/><circle cx="43" cy="-55" r="5"/></g><ellipse cx="36" cy="-37" rx="8" ry="6" fill="#f5efe6"/><g stroke="#2c1f16" stroke-width="3" stroke-linecap="round" fill="none"><path d="M-18 -40 l3 11 M-5 -42 l2 12 M9 -41 l-1 11 M33 -56 v6 M26 -48 l5 2 M40 -48 l5 -2 M-42 -42 l6 2"/></g>' + eye(29, -44) + eye(39, -44) + '<path d="M34 -40 h5 l-2.5 3Z" fill="#2c1f16"/>';

  art.silver = fishShape('#cfe0e4', '#9fbcc4');
  art.bluefish = fishShape('#6fb3d9', '#3f86b0');
  art.goldfish = fishShape('#F2C14E', '#E59A3A');
  art.rohu = fishShape('#c98f9b', '#a86b78');
  art.frog = '<g class="hop"><ellipse cy="-7" rx="12" ry="8" fill="#6faa4f"/><circle cx="-6" cy="-15" r="5" fill="#6faa4f"/><circle cx="6" cy="-15" r="5" fill="#6faa4f"/>' + eye(-6, -16, 2) + eye(6, -16, 2) + '<path d="M-6 -6 q6 4 12 0 M-11 -2 l-7 3 M11 -2 l7 3" stroke="#3f6b2f" stroke-width="2" fill="none"/></g>';
  art.lotus = '<g class="bob"><ellipse cy="0" rx="18" ry="5" fill="#4f8a4a"/><g fill="#F0A3B4"><path d="M0 -2 C-6 -10 -2 -18 0 -20 C2 -18 6 -10 0 -2Z"/><path d="M0 -2 C-12 -4 -16 -12 -15 -15 C-9 -15 -3 -10 0 -2Z"/><path d="M0 -2 C12 -4 16 -12 15 -15 C9 -15 3 -10 0 -2Z"/></g><circle cy="-6" r="2.4" fill="#F2C14E"/></g>';
  art.kingfisher = '<g class="hover"><ellipse cy="-10" rx="9" ry="8" fill="#e08a35"/><path d="M-10 -12 C-4 -24 12 -22 12 -12 C4 -16 -2 -14 -10 -6Z" fill="#1f86a8"/><circle cx="9" cy="-19" r="7" fill="#1f86a8"/><path d="M14 -21 L30 -17 L14 -15Z" fill="#2c2724"/><path class="flap" d="M-2 -14 q-14 -22 -22 -6 q10 0 14 10Z" fill="#2aa1c0"/>' + eye(11, -20) + '</g>';
  art.dolphin = '<g class="leap"><path d="M-30 4 C-16 -20 16 -22 30 -6 L44 -2 L28 2 C10 -6 -10 -4 -26 10Z" fill="#8fa3b0"/><path d="M-4 -17 l6 -10 l6 12Z M-30 4 l-10 -6 l4 10 l-6 8 l12 -4Z" fill="#8fa3b0"/>' + eye(24, -7) + '</g>';
  art.heron = '<path d="M-3 0 L-1 -24 M7 0 L5 -24" stroke="#c9a14a" stroke-width="2.4"/><ellipse cy="-32" rx="15" ry="10" fill="#e9edf0"/><path d="M8 -36 C22 -44 6 -52 14 -62" stroke="#e9edf0" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="15" cy="-63" r="5.5" fill="#e9edf0"/><path d="M19 -65 L36 -61 L19 -60Z" fill="#F2B950"/>' + eye(16, -64, 1.3);
  art.otter = '<g class="bob"><ellipse cx="-4" cy="-6" rx="20" ry="8" fill="#7a553c"/><circle cx="17" cy="-13" r="9" fill="#7a553c"/><ellipse cx="21" cy="-10" rx="6" ry="4.5" fill="#d9b99a"/><circle cx="11" cy="-20" r="2.5" fill="#7a553c"/><path d="M-22 -6 q-14 -2 -18 -10" stroke="#7a553c" stroke-width="5" fill="none" stroke-linecap="round"/>' + eye(18, -16) + '</g>';

  art.cloud = '<g fill="#fff"><ellipse rx="34" ry="13"/><ellipse cx="-16" cy="-8" rx="18" ry="13"/><ellipse cx="12" cy="-11" rx="22" ry="16"/></g>';
  art.smog = '<g fill="#7d7264"><ellipse rx="58" ry="20"/><ellipse cx="-30" cy="-10" rx="30" ry="18"/><ellipse cx="22" cy="-14" rx="36" ry="22"/></g>';
  art.heart = '<path d="M0 4 C-12 -4 -10 -14 -4 -14 C-1 -14 0 -11 0 -9 C0 -11 1 -14 4 -14 C10 -14 12 -4 0 4Z" fill="#E8907A"/>';
})();
