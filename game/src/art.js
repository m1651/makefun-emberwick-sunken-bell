// Procedural art for Emberwick: every character, card picture and backdrop is
// drawn here as layered SVG shapes — no image files, all original, one
// drowned-brass-and-teal palette across the whole tower.

let uid = 0;
function grad(stops, vertical) {
  uid++;
  const id = 'g' + uid;
  const inner = stops.map((s) => '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"/>').join('');
  const def = '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical ? 0 : 1) +
    '" y2="' + (vertical ? 1 : 0) + '">' + inner + '</linearGradient></defs>';
  return { def: def, fill: 'url(#' + id + ')' };
}

function eyes(x1, x2, y, r, color) {
  return '<circle cx="' + x1 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
    '<circle cx="' + x2 + '" cy="' + y + '" r="' + r + '" fill="' + color + '"/>' +
    '<circle cx="' + (x1 + r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.38 + '" fill="#fff8e6"/>' +
    '<circle cx="' + (x2 + r * 0.35) + '" cy="' + (y - r * 0.35) + '" r="' + r * 0.38 + '" fill="#fff8e6"/>';
}

function bellShape(cx, cy, w, h, body, rim) {
  const x = cx - w / 2;
  return '<path d="M' + cx + ' ' + (cy - h) + ' C ' + (x + w * 0.12) + ' ' + (cy - h * 0.92) + ' ' +
    (x + w * 0.1) + ' ' + (cy - h * 0.4) + ' ' + (x - w * 0.06) + ' ' + cy + ' L ' + (x + w * 1.06) + ' ' + cy +
    ' C ' + (x + w * 0.9) + ' ' + (cy - h * 0.4) + ' ' + (x + w * 0.88) + ' ' + (cy - h * 0.92) + ' ' + cx + ' ' + (cy - h) + ' Z" fill="' + body + '"/>' +
    '<rect x="' + (x - w * 0.08) + '" y="' + cy + '" width="' + w * 1.16 + '" height="' + h * 0.11 + '" rx="' + h * 0.05 + '" fill="' + rim + '"/>' +
    '<circle cx="' + cx + '" cy="' + (cy + h * 0.2) + '" r="' + w * 0.11 + '" fill="' + rim + '"/>';
}

export function heroArt() {
  const cloak = grad([[0, '#2e7d86'], [0.6, '#17525e'], [1, '#0b3038']], true);
  const glow = grad([[0, '#fff3c4'], [0.55, '#ffc93c'], [1, '#e08a12']], true);
  return '<svg viewBox="0 0 200 230">' + cloak.def + glow.def +
    '<ellipse cx="100" cy="218" rx="58" ry="10" fill="rgba(0,0,0,.4)"/>' +
    '<path d="M100 38 C 62 52 52 108 46 214 L 154 214 C 148 108 138 52 100 38 Z" fill="' + cloak.fill + '"/>' +
    '<path d="M100 38 C 78 48 68 96 64 214 L 84 214 C 84 130 90 70 100 44 Z" fill="rgba(255,255,255,.13)"/>' +
    '<path d="M46 214 L154 214 L150 192 C 118 202 82 202 50 192 Z" fill="#c9a45c"/>' +
    '<circle cx="100" cy="66" r="27" fill="#f2c9a0"/>' +
    '<path d="M70 66 C 70 34 130 34 130 66 C 130 50 116 44 100 44 C 84 44 70 50 70 66 Z" fill="#0e3a44"/>' +
    '<path d="M64 58 C 76 22 124 22 136 58 L 126 62 C 118 40 82 40 74 62 Z" fill="#17525e"/>' +
    '<circle cx="100" cy="30" r="7" fill="#ffc93c"/>' +
    eyes(90, 110, 68, 3.6, '#20303a') +
    '<path d="M92 82 Q100 88 108 82" stroke="#a8643c" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="80" cy="78" r="5" fill="rgba(240,140,110,.55)"/><circle cx="120" cy="78" r="5" fill="rgba(240,140,110,.55)"/>' +
    '<path d="M128 108 Q162 118 166 146" stroke="#17525e" stroke-width="17" fill="none" stroke-linecap="round"/>' +
    '<path d="M72 108 Q50 140 56 168" stroke="#12434e" stroke-width="17" fill="none" stroke-linecap="round"/>' +
    '<circle cx="166" cy="150" r="30" fill="rgba(255,201,60,.22)"/>' +
    '<rect x="150" y="132" width="32" height="42" rx="7" fill="#3a2c14" stroke="#c9a45c" stroke-width="3"/>' +
    '<rect x="157" y="140" width="18" height="26" rx="5" fill="' + glow.fill + '"/>' +
    '<path d="M166 146 C 160 154 160 160 166 164 C 172 160 172 154 166 146 Z" fill="#fff8dd"/>' +
    '<path d="M154 132 Q166 118 178 132" stroke="#c9a45c" stroke-width="4" fill="none"/>' +
    '<rect x="84" y="118" width="32" height="9" rx="4" fill="#c9a45c"/>' +
    '<circle cx="100" cy="140" r="8" fill="#ffc93c" stroke="#8f6414" stroke-width="2.5"/>' +
    '</svg>';
}

const ENEMY_ART = {
  crab() {
    const shell = grad([[0, '#e08a5d'], [0.6, '#b8562e'], [1, '#7d3418']], true);
    let legs = '';
    for (let i = 0; i < 3; i++) {
      legs += '<path d="M52 ' + (150 + i * 16) + ' Q18 ' + (160 + i * 18) + ' 12 ' + (196 + i * 6) + '" stroke="#8f4520" stroke-width="10" fill="none" stroke-linecap="round"/>';
      legs += '<path d="M148 ' + (150 + i * 16) + ' Q182 ' + (160 + i * 18) + ' 188 ' + (196 + i * 6) + '" stroke="#8f4520" stroke-width="10" fill="none" stroke-linecap="round"/>';
    }
    return shell.def + legs +
      '<circle cx="34" cy="96" r="30" fill="' + shell.fill + '"/><path d="M34 96 L8 66 A34 34 0 0 1 58 70 Z" fill="#f2e3c8"/>' +
      '<circle cx="166" cy="96" r="30" fill="' + shell.fill + '"/><path d="M166 96 L192 66 A34 34 0 0 0 142 70 Z" fill="#f2e3c8"/>' +
      '<ellipse cx="100" cy="150" rx="62" ry="48" fill="' + shell.fill + '"/>' +
      '<path d="M48 138 Q100 112 152 138" stroke="rgba(60,24,8,.5)" stroke-width="6" fill="none"/>' +
      '<path d="M56 162 Q100 140 144 162" stroke="rgba(60,24,8,.4)" stroke-width="5" fill="none"/>' +
      '<path d="M84 108 L78 84 M116 108 L122 84" stroke="#8f4520" stroke-width="7" stroke-linecap="round"/>' +
      '<circle cx="78" cy="80" r="11" fill="#fff3d8"/><circle cx="122" cy="80" r="11" fill="#fff3d8"/>' +
      eyes(78, 122, 80, 5, '#20303a') +
      '<path d="M84 172 Q100 184 116 172" stroke="#5e2a10" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="70" cy="128" r="7" fill="rgba(127,196,216,.75)"/><circle cx="132" cy="122" r="5" fill="rgba(127,196,216,.75)"/>';
  },
  acolyte() {
    const robe = grad([[0, '#5d7d8a'], [0.6, '#33525e'], [1, '#1a3038']], true);
    return robe.def +
      '<path d="M100 30 C 60 44 52 110 46 216 L154 216 C148 110 140 44 100 30 Z" fill="' + robe.fill + '"/>' +
      '<path d="M46 216 L154 216 L150 196 C116 206 84 206 50 196 Z" fill="#7fa8a0"/>' +
      '<ellipse cx="100" cy="72" rx="30" ry="34" fill="#0d2229"/>' +
      '<ellipse cx="100" cy="76" rx="22" ry="26" fill="#b8c9bc"/>' +
      eyes(91, 109, 72, 4.4, '#7df0d8') +
      '<ellipse cx="100" cy="92" rx="6" ry="9" fill="#33525e"/>' +
      '<path d="M74 44 Q100 30 126 44" stroke="#c9a45c" stroke-width="5" fill="none"/>' +
      '<path d="M132 112 Q164 128 162 158" stroke="#33525e" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<path d="M162 158 L162 182" stroke="#c9a45c" stroke-width="4"/>' +
      '<circle cx="162" cy="194" r="15" fill="#8a6a2c"/><circle cx="162" cy="194" r="8" fill="#ffc93c"/>' +
      '<path d="M150 186 Q162 178 174 186 M150 202 Q162 210 174 202" stroke="#5e4712" stroke-width="3" fill="none"/>' +
      '<circle cx="78" cy="150" r="5" fill="rgba(127,216,208,.6)"/><circle cx="118" cy="176" r="4" fill="rgba(127,216,208,.6)"/>';
  },
  eel() {
    const body = grad([[0, '#7dc9a8'], [0.55, '#2e8f6b'], [1, '#17523c']], true);
    return body.def +
      '<path d="M30 206 C 90 206 60 150 110 140 C 160 130 130 84 156 52" stroke="' + body.fill + '" stroke-width="34" fill="none" stroke-linecap="round"/>' +
      '<path d="M30 206 C 90 206 60 150 110 140 C 160 130 130 84 156 52" stroke="rgba(255,255,255,.22)" stroke-width="10" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 196 L38 168 L70 180 Z M96 152 L88 122 L116 138 Z" fill="#ffc93c" opacity=".85"/>' +
      '<ellipse cx="158" cy="48" rx="27" ry="23" fill="' + body.fill + '"/>' +
      '<path d="M172 58 Q196 62 188 74 Q176 78 166 70 Z" fill="#f2e3c8"/>' +
      '<path d="M176 62 L182 72 L188 62" stroke="#fff" stroke-width="3" fill="none"/>' +
      eyes(150, 168, 42, 4.6, '#10241c') +
      '<circle cx="128" cy="104" r="4" fill="rgba(190,255,220,.8)"/><circle cx="84" cy="168" r="5" fill="rgba(190,255,220,.7)"/><circle cx="150" cy="130" r="3.4" fill="rgba(190,255,220,.8)"/>';
  },
  mite() {
    const body = grad([[0, '#c98a4a'], [0.6, '#8f5a24'], [1, '#5e3a12']], true);
    let legs = '';
    for (let i = 0; i < 3; i++) {
      legs += '<path d="M58 ' + (140 + i * 20) + ' L26 ' + (168 + i * 18) + '" stroke="#5e3a12" stroke-width="9" stroke-linecap="round"/>';
      legs += '<path d="M142 ' + (140 + i * 20) + ' L174 ' + (168 + i * 18) + '" stroke="#5e3a12" stroke-width="9" stroke-linecap="round"/>';
    }
    return body.def + legs +
      '<ellipse cx="100" cy="140" rx="56" ry="62" fill="' + body.fill + '"/>' +
      '<path d="M100 82 L100 198 M62 104 Q100 122 138 104 M58 146 Q100 164 142 146" stroke="rgba(46,26,6,.55)" stroke-width="6" fill="none"/>' +
      '<circle cx="72" cy="116" r="9" fill="#a84a2c"/><circle cx="126" cy="168" r="11" fill="#a84a2c"/><circle cx="118" cy="104" r="6" fill="#a84a2c"/>' +
      eyes(84, 116, 128, 6, '#2b1606') +
      '<path d="M78 158 L90 172 L100 158 L110 172 L122 158" stroke="#f2e3c8" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
      '<path d="M76 86 Q58 58 40 54 M124 86 Q142 58 160 54" stroke="#5e3a12" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="40" cy="54" r="7" fill="#c98a4a"/><circle cx="160" cy="54" r="7" fill="#c98a4a"/>';
  },
  jelly() {
    const dome = grad([[0, 'rgba(196,168,255,.95)'], [0.6, 'rgba(122,92,196,.92)'], [1, 'rgba(74,48,140,.95)']], true);
    let tent = '';
    for (let i = 0; i < 6; i++) {
      const x = 52 + i * 19;
      tent += '<path d="M' + x + ' 118 Q' + (x + (i % 2 ? 14 : -14)) + ' 162 ' + x + ' ' + (196 + (i % 3) * 8) +
        '" stroke="rgba(160,128,232,.85)" stroke-width="9" fill="none" stroke-linecap="round"/>';
    }
    return dome.def + tent +
      '<path d="M38 122 C 38 52 72 26 100 26 C 128 26 162 52 162 122 C 140 108 124 126 100 112 C 76 126 60 108 38 122 Z" fill="' + dome.fill + '"/>' +
      '<ellipse cx="76" cy="62" rx="20" ry="13" fill="rgba(255,255,255,.4)" transform="rotate(-24 76 62)"/>' +
      eyes(84, 116, 86, 5.4, '#241238') +
      '<ellipse cx="100" cy="104" rx="9" ry="12" fill="#3a2060"/>' +
      '<circle cx="62" cy="92" r="6" fill="rgba(255,183,220,.65)"/><circle cx="138" cy="92" r="6" fill="rgba(255,183,220,.65)"/>' +
      bellShape(100, 40, 30, 30, '#c9a45c', '#8f6414');
  },
  moth() {
    const wing = grad([[0, '#f2d8a8'], [0.6, '#c9a45c'], [1, '#8f6a2c']], true);
    return wing.def +
      '<ellipse cx="52" cy="92" rx="48" ry="30" fill="' + wing.fill + '" transform="rotate(-32 52 92)"/>' +
      '<ellipse cx="148" cy="92" rx="48" ry="30" fill="' + wing.fill + '" transform="rotate(32 148 92)"/>' +
      '<ellipse cx="60" cy="150" rx="38" ry="23" fill="#a87f3c" transform="rotate(28 60 150)"/>' +
      '<ellipse cx="140" cy="150" rx="38" ry="23" fill="#a87f3c" transform="rotate(-28 140 150)"/>' +
      '<circle cx="48" cy="86" r="11" fill="#5e3a5e"/><circle cx="152" cy="86" r="11" fill="#5e3a5e"/>' +
      '<circle cx="48" cy="86" r="5" fill="#ffc93c"/><circle cx="152" cy="86" r="5" fill="#ffc93c"/>' +
      '<ellipse cx="100" cy="128" rx="24" ry="56" fill="#6b5636"/>' +
      '<path d="M80 108 Q100 118 120 108 M78 138 Q100 148 122 138 M82 166 Q100 174 118 166" stroke="rgba(40,28,10,.5)" stroke-width="5" fill="none"/>' +
      '<circle cx="100" cy="66" r="23" fill="#8a7148"/>' +
      eyes(91, 109, 64, 5, '#241703') +
      '<path d="M88 48 Q68 22 48 20 M112 48 Q132 22 152 20" stroke="#6b5636" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="48" cy="20" r="6" fill="#ffc93c"/><circle cx="152" cy="20" r="6" fill="#ffc93c"/>' +
      '<circle cx="100" cy="128" r="13" fill="rgba(255,201,60,.85)"/>';
  },
  husk() {
    const iron = grad([[0, '#9ab8b0'], [0.55, '#527a72'], [1, '#2c4a44']], true);
    let teeth = '';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      teeth += '<rect x="' + (100 + Math.cos(a) * 52 - 9) + '" y="' + (104 + Math.sin(a) * 52 - 9) +
        '" width="18" height="18" rx="3" fill="#3d6058" transform="rotate(' + (a * 57.3) + ' ' +
        (100 + Math.cos(a) * 52) + ' ' + (104 + Math.sin(a) * 52) + ')"/>';
    }
    return iron.def + teeth +
      '<circle cx="100" cy="104" r="56" fill="' + iron.fill + '"/>' +
      '<circle cx="100" cy="104" r="38" fill="#1d3530"/>' +
      '<circle cx="100" cy="104" r="30" fill="#2c4a44"/>' +
      eyes(88, 112, 98, 6, '#ffc93c') +
      '<path d="M80 122 L92 134 L104 122 L116 134" stroke="#c9d8d2" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
      '<path d="M62 168 L52 214 M138 168 L148 214" stroke="#3d6058" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M48 120 Q18 140 22 176 M152 120 Q182 140 178 176" stroke="#3d6058" stroke-width="17" fill="none" stroke-linecap="round"/>' +
      '<circle cx="72" cy="70" r="8" fill="#a84a2c"/><circle cx="134" cy="140" r="10" fill="#a84a2c"/>';
  },
  wraith() {
    const shroud = grad([[0, 'rgba(190,224,232,.95)'], [0.6, 'rgba(110,160,176,.92)'], [1, 'rgba(52,96,112,.95)']], true);
    return shroud.def +
      '<path d="M100 22 C 58 34 48 96 52 168 L66 146 L80 176 L96 150 L110 178 L124 148 L138 172 L148 168 C 152 96 142 34 100 22 Z" fill="' + shroud.fill + '"/>' +
      '<ellipse cx="100" cy="74" rx="27" ry="32" fill="#0d2229"/>' +
      eyes(90, 110, 70, 5, '#aef2ff') +
      '<ellipse cx="100" cy="94" rx="8" ry="13" fill="#07161c"/>' +
      bellShape(100, 34, 44, 42, '#8a6a2c', '#5e4712') +
      '<path d="M58 118 Q28 132 26 162 M142 118 Q172 132 174 162" stroke="rgba(140,190,204,.9)" stroke-width="15" fill="none" stroke-linecap="round"/>' +
      '<path d="M26 162 L18 182 M26 162 L30 184 M174 162 L182 182 M174 162 L170 184" stroke="rgba(190,224,232,.95)" stroke-width="6" stroke-linecap="round"/>';
  },
  knight() {
    const armor = grad([[0, '#c9d8e2'], [0.55, '#7d99ad'], [1, '#42586a']], true);
    return armor.def +
      '<path d="M62 214 L68 118 L132 118 L138 214 Z" fill="' + armor.fill + '"/>' +
      '<path d="M68 150 L132 150 M70 182 L130 182" stroke="rgba(24,40,52,.5)" stroke-width="5"/>' +
      '<path d="M100 118 L100 214" stroke="rgba(24,40,52,.4)" stroke-width="4"/>' +
      '<path d="M64 96 C 64 48 136 48 136 96 L136 112 L64 112 Z" fill="' + armor.fill + '"/>' +
      '<rect x="72" y="84" width="56" height="10" rx="5" fill="#101e28"/>' +
      '<circle cx="90" cy="89" r="3.4" fill="#ffc93c"/><circle cx="110" cy="89" r="3.4" fill="#ffc93c"/>' +
      '<path d="M100 50 Q118 22 146 26 Q126 44 112 58 Z" fill="#a84a3a"/>' +
      bellShape(100, 142, 34, 32, '#c9a45c', '#8f6414') +
      '<path d="M62 124 Q30 140 34 178" stroke="#5d7d92" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<path d="M138 124 Q168 110 172 84" stroke="#5d7d92" stroke-width="18" fill="none" stroke-linecap="round"/>' +
      '<path d="M172 84 L188 30" stroke="#e8f2f8" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M158 92 L186 78" stroke="#c9a45c" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M18 150 L52 138 L52 196 Q34 208 18 196 Z" fill="#2e6f8f" stroke="#c9a45c" stroke-width="4"/>';
  },
  serpent() {
    const body = grad([[0, '#5da8c9'], [0.55, '#2e6f9c'], [1, '#173f5e']], true);
    return body.def +
      '<path d="M26 210 C 96 214 56 156 112 146 C 164 137 128 92 150 58" stroke="' + body.fill + '" stroke-width="38" fill="none" stroke-linecap="round"/>' +
      '<path d="M40 202 C 92 202 66 164 108 152" stroke="rgba(255,255,255,.25)" stroke-width="11" fill="none" stroke-linecap="round"/>' +
      '<path d="M58 190 L40 156 L78 172 Z M104 150 L96 114 L128 134 Z M138 104 L142 68 L162 96 Z" fill="#9fd8e8" opacity=".9"/>' +
      '<ellipse cx="154" cy="52" rx="30" ry="25" fill="' + body.fill + '"/>' +
      '<path d="M128 38 L112 14 L140 26 Z M168 32 L176 6 L186 34 Z" fill="#9fd8e8"/>' +
      '<path d="M172 62 Q198 66 190 80 Q176 84 164 74 Z" fill="#f2e3c8"/>' +
      '<path d="M180 84 Q196 96 190 108 M180 84 Q188 100 178 108" stroke="#e05d7a" stroke-width="4" fill="none"/>' +
      eyes(146, 166, 46, 5, '#0d2438') +
      '<circle cx="96" cy="176" r="6" fill="rgba(190,240,255,.75)"/><circle cx="140" cy="122" r="5" fill="rgba(190,240,255,.75)"/>';
  },
  organist() {
    const robe = grad([[0, '#6b4a7d'], [0.6, '#422a52'], [1, '#241433']], true);
    let pipes = '';
    const heights = [86, 118, 146, 118, 86];
    for (let i = 0; i < 5; i++) {
      const x = 34 + i * 33;
      pipes += '<rect x="' + x + '" y="' + (150 - heights[i]) + '" width="22" height="' + heights[i] + '" rx="9" fill="#8a7d5d"/>' +
        '<rect x="' + (x + 4) + '" y="' + (150 - heights[i]) + '" width="6" height="' + heights[i] + '" fill="rgba(255,255,255,.35)"/>';
    }
    return robe.def + pipes +
      '<path d="M100 78 C 68 88 60 140 56 216 L144 216 C140 140 132 88 100 78 Z" fill="' + robe.fill + '"/>' +
      '<circle cx="100" cy="66" r="26" fill="#e8d8c8"/>' +
      '<path d="M72 62 C 74 34 126 34 128 62 L118 58 C 112 46 88 46 82 58 Z" fill="#f2ede2"/>' +
      eyes(91, 109, 66, 4, '#2b1638') +
      '<path d="M90 82 Q100 76 110 82" stroke="#7d4a5e" stroke-width="3.4" fill="none" stroke-linecap="round"/>' +
      '<path d="M66 130 Q34 142 30 168 M134 130 Q166 142 170 168" stroke="#422a52" stroke-width="16" fill="none" stroke-linecap="round"/>' +
      '<rect x="20" y="168" width="52" height="16" rx="4" fill="#f2ede2"/><rect x="128" y="168" width="52" height="16" rx="4" fill="#f2ede2"/>' +
      '<path d="M28 168 L28 184 M40 168 L40 184 M52 168 L52 184 M136 168 L136 184 M148 168 L148 184 M160 168 L160 184" stroke="#241433" stroke-width="3"/>' +
      '<circle cx="100" cy="128" r="10" fill="#ffc93c" stroke="#8f6414" stroke-width="3"/>';
  },
  choir_boss() {
    const robe = grad([[0, '#7d4a3a'], [0.6, '#52281c'], [1, '#2e140c']], true);
    return robe.def +
      '<path d="M100 66 C 52 80 40 146 36 216 L164 216 C160 146 148 80 100 66 Z" fill="' + robe.fill + '"/>' +
      bellShape(56, 84, 52, 56, '#a87f3c', '#6b4d12') +
      bellShape(144, 84, 52, 56, '#a87f3c', '#6b4d12') +
      bellShape(100, 62, 66, 72, '#c9a45c', '#8f6414') +
      eyes(88, 112, 34, 5, '#ffdf8a') +
      '<path d="M84 128 Q100 142 116 128" stroke="#2e140c" stroke-width="6" fill="none" stroke-linecap="round"/>' +
      '<circle cx="100" cy="160" r="16" fill="#2e140c"/><circle cx="100" cy="160" r="9" fill="#e08a3c"/>' +
      '<path d="M52 140 Q20 156 18 190 M148 140 Q180 156 182 190" stroke="#52281c" stroke-width="19" fill="none" stroke-linecap="round"/>' +
      '<path d="M70 196 L130 196" stroke="#c9a45c" stroke-width="6" stroke-linecap="round"/>' +
      '<circle cx="76" cy="108" r="7" fill="#a84a2c"/><circle cx="128" cy="118" r="6" fill="#a84a2c"/>';
  },
  bell_boss() {
    const bronze = grad([[0, '#e8c97a'], [0.45, '#b88a34'], [0.8, '#7d5a1c'], [1, '#4d360c']], true);
    return bronze.def +
      '<path d="M100 6 L100 34" stroke="#5d4a24" stroke-width="10"/>' +
      '<path d="M62 216 C 66 170 58 140 40 118 M138 216 C 134 170 142 140 160 118" stroke="#2e6f6b" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '<path d="M52 196 Q36 186 28 196 Q40 208 54 204 Z M148 196 Q164 186 172 196 Q160 208 146 204 Z" fill="#3f9c8a"/>' +
      bellShape(100, 168, 138, 138, bronze.fill, '#5e4712') +
      '<path d="M52 96 Q100 76 148 96 M46 132 Q100 112 154 132" stroke="rgba(60,40,8,.55)" stroke-width="7" fill="none"/>' +
      '<path d="M118 52 L104 88 L122 104 L108 140" stroke="rgba(40,26,4,.7)" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
      eyes(80, 120, 104, 8, '#fff3c4') +
      '<ellipse cx="100" cy="140" rx="17" ry="21" fill="#2e1e04"/>' +
      '<path d="M86 132 L94 146 L102 132 L110 146 L116 134" stroke="#f2e3c8" stroke-width="4.4" fill="none" stroke-linejoin="round"/>' +
      '<circle cx="64" cy="150" r="9" fill="rgba(63,156,138,.8)"/><circle cx="140" cy="80" r="7" fill="rgba(63,156,138,.8)"/><circle cx="128" cy="156" r="6" fill="rgba(63,156,138,.7)"/>' +
      '<path d="M34 128 Q8 140 12 172 M166 128 Q192 140 188 172" stroke="#7d5a1c" stroke-width="16" fill="none" stroke-linecap="round"/>';
  },
};

export function enemyArt(kind) {
  const draw = ENEMY_ART[kind] || ENEMY_ART.mite;
  return '<svg viewBox="0 0 200 230"><ellipse cx="100" cy="218" rx="62" ry="10" fill="rgba(0,0,0,.42)"/>' +
    draw() + '</svg>';
}

// ---- card pictures: a little scene per motif, tinted by card type ----
const MOTIFS = {
  flame: '<path d="M60 78 C 40 56 52 34 60 14 C 68 34 82 44 80 62 C 78 76 68 84 60 78 Z" fill="#ffb03c"/><path d="M60 74 C 50 62 56 48 60 38 C 66 50 70 58 68 66 C 66 73 63 76 60 74 Z" fill="#fff3c4"/>',
  flame2: '<path d="M42 78 C 28 58 36 38 42 22 C 50 40 60 48 58 64 C 56 76 48 82 42 78 Z" fill="#ffb03c"/><path d="M80 78 C 66 58 74 38 80 22 C 88 40 98 48 96 64 C 94 76 86 82 80 78 Z" fill="#ff8a3c"/>',
  shield: '<path d="M60 12 L96 24 L96 52 C96 72 78 84 60 92 C42 84 24 72 24 52 L24 24 Z" fill="#c9a45c"/><path d="M60 20 L88 29 L88 52 C88 67 74 77 60 83 C46 77 32 67 32 52 L32 29 Z" fill="#7fa8c9"/><circle cx="60" cy="50" r="11" fill="#ffe9a8"/>',
  lantern: '<rect x="40" y="26" width="40" height="54" rx="9" fill="#3a2c14" stroke="#c9a45c" stroke-width="4"/><rect x="49" y="36" width="22" height="34" rx="6" fill="#ffc93c"/><path d="M60 44 C53 54 53 62 60 67 C67 62 67 54 60 44 Z" fill="#fff8dd"/><path d="M46 26 Q60 8 74 26" stroke="#c9a45c" stroke-width="5" fill="none"/><circle cx="60" cy="53" r="34" fill="rgba(255,201,60,.18)"/>',
  ember: '<circle cx="60" cy="54" r="26" fill="#ff8a3c"/><circle cx="60" cy="54" r="15" fill="#ffc93c"/><circle cx="60" cy="54" r="7" fill="#fff3c4"/><path d="M22 30 L36 42 M98 30 L84 42 M60 12 L60 26" stroke="#ffb03c" stroke-width="5" stroke-linecap="round"/>',
  chain: '<path d="M14 84 Q52 40 92 22" stroke="#9ab8b0" stroke-width="7" fill="none" stroke-dasharray="11 7"/><path d="M92 22 Q108 30 102 46 Q96 56 86 50" stroke="#e8f2f8" stroke-width="7" fill="none" stroke-linecap="round"/>',
  bell: '<path d="M60 14 C 38 20 36 48 30 72 L90 72 C84 48 82 20 60 14 Z" fill="#c9a45c"/><rect x="26" y="72" width="68" height="9" rx="4" fill="#8f6414"/><circle cx="60" cy="90" r="8" fill="#8f6414"/><path d="M18 34 Q10 52 18 68 M102 34 Q110 52 102 68" stroke="#ffe9a8" stroke-width="4" fill="none"/>',
  bell2: '<path d="M42 22 C 26 27 25 48 20 66 L64 66 C59 48 58 27 42 22 Z" fill="#a87f3c"/><circle cx="42" cy="76" r="6" fill="#6b4d12"/><path d="M84 12 C 64 18 62 44 56 70 L112 70 C106 44 104 18 84 12 Z" fill="#e8c97a"/><circle cx="84" cy="82" r="8" fill="#8f6414"/>',
  wave: '<path d="M6 66 Q30 34 54 58 Q78 82 102 50 L114 66 L114 92 L6 92 Z" fill="#2e8fa8"/><path d="M6 66 Q30 34 54 58 Q78 82 102 50" stroke="#c9f2f8" stroke-width="6" fill="none"/><circle cx="92" cy="30" r="6" fill="#c9f2f8"/><circle cx="76" cy="20" r="4" fill="#c9f2f8"/>',
  harpoon: '<path d="M18 86 L88 22" stroke="#8a6a42" stroke-width="7" stroke-linecap="round"/><path d="M88 22 L104 10 L98 30 L108 34 L90 40 Z" fill="#e8f2f8"/><path d="M18 86 Q44 66 40 44" stroke="#c9a45c" stroke-width="4" fill="none" stroke-dasharray="6 5"/>',
  mud: '<ellipse cx="60" cy="76" rx="46" ry="18" fill="#6b5636"/><ellipse cx="60" cy="66" rx="34" ry="15" fill="#8a7148"/><circle cx="42" cy="58" r="7" fill="#a88a5c"/><circle cx="76" cy="52" r="5" fill="#a88a5c"/><path d="M60 12 L60 40 M44 22 L52 38 M76 22 L68 38" stroke="#c9b88a" stroke-width="5" stroke-linecap="round"/>',
  eel: '<path d="M16 80 C 50 84 40 50 72 44 C 94 40 92 24 104 16" stroke="#2e8f6b" stroke-width="17" fill="none" stroke-linecap="round"/><circle cx="104" cy="16" r="11" fill="#2e8f6b"/><circle cx="107" cy="13" r="3" fill="#eafff2"/><path d="M44 66 L34 48 L56 56 Z" fill="#ffc93c"/>',
  cloak: '<path d="M60 10 C 34 20 28 56 26 90 L94 90 C92 56 86 20 60 10 Z" fill="#2e7d86"/><path d="M60 10 C 46 18 42 52 42 90 L56 90 C56 54 58 26 60 14 Z" fill="rgba(255,255,255,.2)"/><circle cx="60" cy="34" r="7" fill="#ffc93c"/>',
  scissors: '<circle cx="38" cy="76" r="11" fill="none" stroke="#e8f2f8" stroke-width="6"/><circle cx="82" cy="76" r="11" fill="none" stroke="#e8f2f8" stroke-width="6"/><path d="M44 66 L84 16 M76 66 L36 16" stroke="#c9d8e2" stroke-width="6" stroke-linecap="round"/><circle cx="60" cy="48" r="5" fill="#c9a45c"/>',
  breath: '<path d="M18 38 Q58 22 86 38 Q102 47 92 60 Q82 71 68 62 M14 62 Q48 50 74 62" stroke="#c9f2f8" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="30" cy="24" r="5" fill="rgba(201,242,248,.8)"/><circle cx="96" cy="80" r="6" fill="rgba(201,242,248,.7)"/>',
  breath2: '<circle cx="60" cy="52" r="30" fill="rgba(160,224,240,.35)"/><circle cx="60" cy="52" r="19" fill="rgba(201,242,248,.55)"/><circle cx="50" cy="42" r="7" fill="#ffffff"/><circle cx="94" cy="26" r="6" fill="rgba(201,242,248,.8)"/><circle cx="24" cy="78" r="5" fill="rgba(201,242,248,.8)"/>',
  moth: '<ellipse cx="36" cy="42" rx="28" ry="17" fill="#f2d8a8" transform="rotate(-30 36 42)"/><ellipse cx="84" cy="42" rx="28" ry="17" fill="#f2d8a8" transform="rotate(30 84 42)"/><ellipse cx="60" cy="58" rx="11" ry="27" fill="#6b5636"/><circle cx="60" cy="30" r="11" fill="#8a7148"/><circle cx="36" cy="40" r="6" fill="#5e3a5e"/><circle cx="84" cy="40" r="6" fill="#5e3a5e"/>',
  moths: '<ellipse cx="34" cy="34" rx="20" ry="12" fill="#f2d8a8" transform="rotate(-28 34 34)"/><ellipse cx="86" cy="30" rx="17" ry="10" fill="#e8c97a" transform="rotate(26 86 30)"/><ellipse cx="60" cy="68" rx="23" ry="13" fill="#d8b878" transform="rotate(-14 60 68)"/><circle cx="34" cy="40" r="5" fill="#6b5636"/><circle cx="86" cy="36" r="4" fill="#6b5636"/><circle cx="60" cy="74" r="5" fill="#6b5636"/>',
  circle: '<circle cx="60" cy="52" r="36" fill="none" stroke="#f2ede2" stroke-width="7" stroke-dasharray="4 8"/><circle cx="60" cy="52" r="24" fill="none" stroke="#ffc93c" stroke-width="4"/><path d="M60 34 C 50 46 52 58 60 64 C 68 58 70 46 60 34 Z" fill="#ffb03c"/>',
  oil: '<path d="M48 14 L72 14 L76 34 C 90 44 92 66 82 80 C 70 94 50 94 38 80 C 28 66 30 44 44 34 Z" fill="#8a6a2c"/><ellipse cx="60" cy="64" rx="17" ry="14" fill="#ffc93c"/><path d="M52 54 Q60 46 68 54" stroke="#fff3c4" stroke-width="5" fill="none"/>',
  sword: '<path d="M30 82 L84 22" stroke="#e8f2f8" stroke-width="9" stroke-linecap="round"/><path d="M84 22 L100 8 L94 30 Z" fill="#e8f2f8"/><path d="M22 68 L44 90" stroke="#c9a45c" stroke-width="8" stroke-linecap="round"/><circle cx="24" cy="88" r="7" fill="#8f6414"/>',
  choir: '<path d="M28 30 C 16 34 15 52 11 66 L45 66 C41 52 40 34 28 30 Z" fill="#a87f3c"/><path d="M92 30 C 80 34 79 52 75 66 L109 66 C105 52 104 34 92 30 Z" fill="#a87f3c"/><path d="M60 12 C 42 18 40 46 34 74 L86 74 C80 46 78 18 60 12 Z" fill="#e8c97a"/><circle cx="60" cy="86" r="7" fill="#8f6414"/>',
  gear: '<circle cx="60" cy="52" r="30" fill="#527a72"/><circle cx="60" cy="52" r="15" fill="#1d3530"/><path d="M60 8 L60 24 M60 80 L60 96 M16 52 L32 52 M88 52 L104 52 M29 21 L40 32 M80 72 L91 83 M91 21 L80 32 M40 72 L29 83" stroke="#527a72" stroke-width="13" stroke-linecap="round"/><circle cx="60" cy="52" r="7" fill="#ffc93c"/>',
  anchor: '<circle cx="60" cy="18" r="10" fill="none" stroke="#9ab8b0" stroke-width="7"/><path d="M60 28 L60 84 M34 44 L86 44" stroke="#9ab8b0" stroke-width="8" stroke-linecap="round"/><path d="M24 64 Q28 90 60 90 Q92 90 96 64 M24 64 L16 78 M24 64 L38 70 M96 64 L104 78 M96 64 L82 70" stroke="#9ab8b0" stroke-width="8" fill="none" stroke-linecap="round"/>',
  ward: '<path d="M8 78 Q34 44 60 66 Q86 88 112 52 L112 94 L8 94 Z" fill="#2e6f8f"/><path d="M60 12 L92 24 L92 48 C92 64 76 74 60 80 C44 74 28 64 28 48 L28 24 Z" fill="rgba(201,242,248,.4)" stroke="#c9f2f8" stroke-width="4"/>',
  relight: '<rect x="26" y="66" width="68" height="18" rx="6" fill="#5e4712"/><path d="M60 66 C 42 48 50 28 60 12 C 70 28 78 48 60 66 Z" fill="#ffb03c"/><path d="M60 60 C 51 49 55 37 60 28 C 65 37 69 49 60 60 Z" fill="#fff3c4"/><path d="M22 40 Q14 56 22 70 M98 40 Q106 56 98 70" stroke="#ffe9a8" stroke-width="4" fill="none"/>',
  weight: '<path d="M60 10 L60 34" stroke="#9ab8b0" stroke-width="6"/><path d="M38 88 C 38 56 48 36 60 36 C 72 36 82 56 82 88 Z" fill="#42586a"/><rect x="32" y="84" width="56" height="10" rx="4" fill="#2c3e4c"/><text x="60" y="72" font-size="24" font-weight="bold" fill="#c9d8e2" text-anchor="middle">2</text>',
  veil: '<path d="M14 92 C 20 40 44 14 60 14 C 76 14 100 40 106 92 C 88 78 74 94 60 80 C 46 94 32 78 14 92 Z" fill="rgba(150,130,200,.75)"/><circle cx="44" cy="48" r="5" fill="#e8dcff"/><circle cx="76" cy="40" r="4" fill="#e8dcff"/><circle cx="62" cy="64" r="4" fill="#e8dcff"/>',
  power_flame: '<circle cx="60" cy="52" r="40" fill="rgba(255,176,60,.25)"/><path d="M60 86 C 34 62 46 34 60 12 C 74 34 86 62 60 86 Z" fill="#ff8a3c"/><path d="M60 76 C 46 60 52 42 60 30 C 68 42 74 60 60 76 Z" fill="#ffe9a8"/>',
  heart: '<path d="M60 88 C 24 62 18 40 30 26 C 42 13 58 20 60 34 C 62 20 78 13 90 26 C 102 40 96 62 60 88 Z" fill="#c9563c"/><path d="M36 34 Q44 26 52 32" stroke="rgba(255,255,255,.65)" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="60" cy="54" r="9" fill="#ffc93c"/>',
  thorns: '<path d="M60 94 C 56 60 58 32 66 10" stroke="#4d7d2c" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M60 70 L38 58 L58 50 M62 46 L86 36 L64 30 M58 86 L36 80 L56 72" fill="#6ba83c"/><circle cx="70" cy="14" r="9" fill="#e05d7a"/>',
  court: '<circle cx="60" cy="52" r="34" fill="rgba(255,201,60,.22)"/><ellipse cx="38" cy="40" rx="19" ry="11" fill="#f2d8a8" transform="rotate(-28 38 40)"/><ellipse cx="82" cy="40" rx="19" ry="11" fill="#f2d8a8" transform="rotate(28 82 40)"/><ellipse cx="60" cy="60" rx="10" ry="24" fill="#6b5636"/><path d="M44 20 L52 8 L60 18 L68 8 L76 20 L72 28 L48 28 Z" fill="#ffc93c"/>',
  lastbell: '<path d="M60 6 C 30 14 26 50 18 80 L102 80 C94 50 90 14 60 6 Z" fill="#e8c97a"/><rect x="13" y="80" width="94" height="10" rx="5" fill="#8f6414"/><circle cx="60" cy="98" r="8" fill="#5e4712"/><path d="M8 30 Q0 54 10 76 M112 30 Q120 54 110 76" stroke="#ffe9a8" stroke-width="5" fill="none"/>',
  bellheart: '<path d="M60 10 C 36 16 34 44 28 68 L92 68 C86 44 84 16 60 10 Z" fill="#c9a45c"/><path d="M60 62 C 42 48 40 36 48 30 C 55 25 60 30 60 36 C 60 30 65 25 72 30 C 80 36 78 48 60 62 Z" fill="#c93a26"/><circle cx="60" cy="80" r="7" fill="#8f6414"/>',
  sun: '<circle cx="60" cy="46" r="24" fill="#ffc93c"/><path d="M60 6 L60 16 M60 76 L60 86 M20 46 L30 46 M90 46 L100 46 M32 18 L39 25 M81 67 L88 74 M88 18 L81 25 M39 67 L32 74" stroke="#ffb03c" stroke-width="6" stroke-linecap="round"/><path d="M6 88 Q34 72 60 86 Q86 100 114 84 L114 100 L6 100 Z" fill="#2e8fa8"/>',
  gate: '<rect x="22" y="14" width="14" height="78" fill="#527a72"/><rect x="84" y="14" width="14" height="78" fill="#527a72"/><rect x="16" y="8" width="88" height="13" rx="4" fill="#3d6058"/><path d="M43 92 L43 34 M60 92 L60 34 M77 92 L77 34" stroke="#9ab8b0" stroke-width="8"/><path d="M36 92 Q60 78 84 92 L84 100 L36 100 Z" fill="#2e8fa8"/>',
  oath: '<rect x="42" y="24" width="36" height="52" rx="8" fill="#3a2c14" stroke="#c9a45c" stroke-width="4"/><rect x="50" y="33" width="20" height="34" rx="6" fill="#ffc93c"/><path d="M16 88 Q60 70 104 88" stroke="#c9a45c" stroke-width="6" fill="none"/><circle cx="60" cy="50" r="34" fill="rgba(255,201,60,.2)"/>',
  ledger: '<rect x="28" y="14" width="64" height="78" rx="6" fill="#5e3a5e"/><rect x="36" y="22" width="48" height="62" rx="4" fill="#f2e8d8"/><path d="M44 36 L76 36 M44 50 L76 50 M44 64 L64 64" stroke="#8a7d9c" stroke-width="5" stroke-linecap="round"/><path d="M70 74 Q82 66 88 74 Q82 84 70 74 Z" fill="#2e8fa8"/>',
  storm: '<rect x="40" y="30" width="40" height="52" rx="9" fill="#2c3e5e" stroke="#9fc4e8" stroke-width="4"/><path d="M64 38 L50 60 L61 60 L54 78 L72 54 L60 54 Z" fill="#ffe95e"/><path d="M18 24 L30 40 M102 24 L90 40 M14 62 L28 66 M106 62 L92 66" stroke="#9fc4e8" stroke-width="5" stroke-linecap="round"/>',
};

const CARD_BG = {
  attack: ['#5e2a1c', '#2e140c'],
  skill: ['#17525e', '#0b3038'],
  power: ['#422a52', '#241433'],
};

export function cardArt(artKey, type) {
  const colors = CARD_BG[type] || CARD_BG.skill;
  const bg = grad([[0, colors[0]], [1, colors[1]]], true);
  const motif = MOTIFS[artKey] || MOTIFS.flame;
  return '<svg viewBox="0 0 120 104" preserveAspectRatio="xMidYMid slice">' + bg.def +
    '<rect width="120" height="104" fill="' + bg.fill + '"/>' +
    '<circle cx="96" cy="16" r="22" fill="rgba(255,233,168,.14)"/>' +
    '<path d="M0 92 Q30 80 60 90 Q90 100 120 88 L120 104 L0 104 Z" fill="rgba(0,0,0,.32)"/>' +
    motif + '</svg>';
}

// ---- backdrops: one flooded hall per act, drawn in layers ----
export function backgroundArt(act, scene) {
  const sky = act === 2
    ? grad([[0, '#1c1430'], [0.55, '#2e2050'], [1, '#120c22']], true)
    : grad([[0, '#0d3542'], [0.55, '#0a2833'], [1, '#051820']], true);
  const glow = act === 2 ? '#c9a8ff' : '#ffc93c';
  let arches = '';
  for (let i = 0; i < 5; i++) {
    const x = 60 + i * 290;
    arches += '<path d="M' + x + ' 800 L' + x + ' 300 Q' + (x + 95) + ' 170 ' + (x + 190) + ' 300 L' + (x + 190) + ' 800" fill="none" stroke="rgba(127,196,216,.16)" stroke-width="26"/>';
    arches += '<path d="M' + x + ' 800 L' + x + ' 300 Q' + (x + 95) + ' 170 ' + (x + 190) + ' 300 L' + (x + 190) + ' 800" fill="none" stroke="rgba(201,164,92,.2)" stroke-width="4"/>';
  }
  let windows = '';
  for (let i = 0; i < 4; i++) {
    const x = 205 + i * 290;
    windows += '<path d="M' + x + ' 420 L' + x + ' 240 Q' + (x + 45) + ' 180 ' + (x + 90) + ' 240 L' + (x + 90) + ' 420 Z" fill="rgba(160,224,240,.13)"/>' +
      '<path d="M' + (x + 45) + ' 205 L' + (x + 45) + ' 420 M' + x + ' 300 L' + (x + 90) + ' 300" stroke="rgba(10,30,40,.65)" stroke-width="7"/>';
  }
  let bells = '';
  const bellSpots = [[170, 120, 74], [640, 84, 96], [1110, 128, 70], [420, 60, 48], [880, 56, 44]];
  for (const spot of bellSpots) {
    bells += '<path d="M' + spot[0] + ' 0 L' + spot[0] + ' ' + (spot[1] - spot[2]) + '" stroke="rgba(201,164,92,.4)" stroke-width="5"/>' +
      bellShape(spot[0], spot[1], spot[2], spot[2] * 1.05, 'rgba(140,108,52,.55)', 'rgba(94,71,18,.65)');
  }
  let motes = '';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1280;
    const y = 90 + ((i * 211) % 560);
    const r = 1.6 + (i % 4);
    motes += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + glow + '" opacity="' + (0.16 + (i % 5) * 0.09) + '"/>';
  }
  const waterY = scene === 'title' ? 668 : 612;
  return '<svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">' + sky.def +
    '<rect width="1280" height="800" fill="' + sky.fill + '"/>' +
    '<circle cx="640" cy="300" r="330" fill="rgba(255,201,60,.07)"/>' +
    windows + arches + bells + motes +
    '<path d="M0 ' + waterY + ' Q160 ' + (waterY - 16) + ' 320 ' + waterY + ' T640 ' + waterY + ' T960 ' + waterY + ' T1280 ' + waterY + ' L1280 800 L0 800 Z" fill="rgba(14,64,80,.72)"/>' +
    '<path d="M0 ' + (waterY + 34) + ' Q200 ' + (waterY + 18) + ' 420 ' + (waterY + 34) + ' T860 ' + (waterY + 34) + ' T1280 ' + (waterY + 30) + '" stroke="rgba(160,224,240,.35)" stroke-width="4" fill="none"/>' +
    '<path d="M0 ' + (waterY + 78) + ' Q240 ' + (waterY + 62) + ' 520 ' + (waterY + 78) + ' T1100 ' + (waterY + 74) + '" stroke="rgba(160,224,240,.22)" stroke-width="4" fill="none"/>' +
    '<ellipse cx="640" cy="' + (waterY + 46) + '" rx="300" ry="20" fill="rgba(255,201,60,.13)"/>' +
    '</svg>';
}

export function eventArt(kind) {
  const scenes = {
    shrine: '<svg viewBox="0 0 200 230">' + bellShape(100, 130, 110, 120, '#a87f3c', '#6b4d12') +
      '<rect x="34" y="176" width="132" height="26" rx="6" fill="#33525e"/><circle cx="62" cy="164" r="9" fill="#ffc93c"/><circle cx="138" cy="164" r="9" fill="#ffc93c"/>' +
      '<path d="M62 150 C56 140 58 132 62 126 C66 132 68 140 62 150 Z M138 150 C132 140 134 132 138 126 C142 132 144 140 138 150 Z" fill="#ffb03c"/></svg>',
    diver: '<svg viewBox="0 0 200 230"><circle cx="100" cy="86" r="46" fill="#8a6a2c"/><circle cx="100" cy="86" r="34" fill="#0d2b33"/>' +
      eyes(88, 112, 82, 6, '#aef2ff') + '<path d="M84 106 Q100 114 116 106" stroke="#7fa8a0" stroke-width="5" fill="none"/>' +
      '<path d="M58 216 C64 158 78 138 100 138 C122 138 136 158 142 216 Z" fill="#33525e"/>' +
      '<circle cx="66" cy="60" r="5" fill="rgba(190,240,255,.8)"/><circle cx="140" cy="44" r="7" fill="rgba(190,240,255,.7)"/><circle cx="152" cy="96" r="4" fill="rgba(190,240,255,.8)"/></svg>',
    moths: '<svg viewBox="0 0 200 230">' + ENEMY_ART.moth() + '</svg>',
    well: '<svg viewBox="0 0 200 230"><ellipse cx="100" cy="120" rx="72" ry="26" fill="#0a2833" stroke="#527a72" stroke-width="10"/>' +
      '<path d="M28 120 L40 210 L160 210 L172 120" fill="#33525e"/><path d="M40 156 L164 156 M44 186 L160 186" stroke="rgba(10,30,40,.5)" stroke-width="6"/>' +
      '<ellipse cx="100" cy="118" rx="56" ry="17" fill="#2e8fa8"/><circle cx="82" cy="114" r="5" fill="#c9f2f8"/><circle cx="118" cy="122" r="4" fill="#c9f2f8"/>' +
      '<path d="M100 30 L100 104" stroke="#c9a45c" stroke-width="5" stroke-dasharray="8 6"/><circle cx="100" cy="26" r="12" fill="#ffc93c"/></svg>',
    library: '<svg viewBox="0 0 200 230"><rect x="36" y="40" width="128" height="160" rx="8" fill="#422a52"/>' +
      '<rect x="48" y="56" width="104" height="128" rx="5" fill="#f2e8d8"/>' +
      '<path d="M62 84 L138 84 M62 108 L138 108 M62 132 L116 132" stroke="#8a7d9c" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M100 40 L100 200" stroke="#c9a45c" stroke-width="5"/><circle cx="100" cy="160" r="13" fill="#ffc93c"/></svg>',
    ferryman: '<svg viewBox="0 0 200 230"><path d="M20 176 Q100 206 180 176 L164 150 L36 150 Z" fill="#5e4712"/>' +
      '<path d="M100 150 L100 66" stroke="#8a6a42" stroke-width="8"/><path d="M100 66 Q140 84 132 124 Q112 108 100 116 Z" fill="#b8c9bc"/>' +
      '<circle cx="100" cy="52" r="17" fill="#0d2229"/>' + eyes(93, 107, 50, 3.4, '#ffc93c') +
      '<path d="M76 150 C80 108 88 88 100 88 C112 88 120 108 124 150 Z" fill="#1d3530"/>' +
      '<path d="M8 206 Q60 192 110 204 T196 202" stroke="rgba(160,224,240,.7)" stroke-width="5" fill="none"/></svg>',
  };
  return scenes[kind] || scenes.shrine;
}
