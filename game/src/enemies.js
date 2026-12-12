// The drowned things of the clocktower. Each enemy has a body (drawn by
// art.js), a health range per act, and a set of moves. Its next move is
// always shown as an intent above its head, so every turn is a planning
// puzzle: block the big hit, kill the buffer first, or race the ritual.

function atk(dmg, hits, word) {
  return { kind: 'attack', dmg: dmg, hits: hits || 1, word: word || 'ATTACK' };
}
function blk(amt, word) {
  return { kind: 'block', amt: amt, word: word || 'DEFEND' };
}
function buff(str, word) {
  return { kind: 'buff', str: str, word: word || 'BUFF' };
}
function debuff(status, amt, word) {
  return { kind: 'debuff', status: status, amt: amt, word: word || 'CURSE' };
}
function atkDebuff(dmg, status, amt, word) {
  return { kind: 'attackDebuff', dmg: dmg, hits: 1, status: status, amt: amt, word: word || 'ATTACK' };
}
function summon(id, word) {
  return { kind: 'summon', id: id, word: word || 'SUMMON' };
}
function healSelf(amt, word) {
  return { kind: 'heal', amt: amt, word: word || 'MEND' };
}
function ritual(amt, word) {
  return { kind: 'ritual', amt: amt, word: word || 'RITUAL' };
}

export const ENEMIES = {
  silt_crab: {
    name: 'Silt Crab', art: 'crab', hp: [24, 30], scale: 0.92,
    moves: [atk(7, 1, 'SNIP'), blk(9, 'SHELL UP'), atk(5, 2, 'TWIN SNIP')],
    pattern: [0, 1, 2, 0, 2, 1],
  },
  drowned_acolyte: {
    name: 'Drowned Acolyte', art: 'acolyte', hp: [26, 32], scale: 1,
    moves: [debuff('weak', 1, 'DAMPEN'), atk(8, 1, 'CENSER'), ritual(1, 'CHANT')],
    pattern: [0, 1, 1, 2, 1],
  },
  tide_eel: {
    name: 'Tide Eel', art: 'eel', hp: [22, 28], scale: 0.95,
    moves: [atkDebuff(6, 'poison', 2, 'VENOM BITE'), atk(4, 2, 'COIL LASH')],
    pattern: [0, 1, 1, 0, 1],
  },
  rust_mite: {
    name: 'Rust Mite', art: 'mite', hp: [14, 18], scale: 0.72,
    moves: [atk(5, 1, 'GNAW'), buff(2, 'RUST FEAST')],
    pattern: [0, 0, 1, 0],
  },
  choir_jelly: {
    name: 'Choir Jelly', art: 'jelly', hp: [30, 38], scale: 1,
    moves: [atk(9, 1, 'HYMN STING'), debuff('frail', 1, 'SOGGY PSALM'), healSelf(8, 'RESONATE')],
    pattern: [0, 1, 0, 2],
  },
  lantern_moth: {
    name: 'Lantern Moth', art: 'moth', hp: [18, 24], scale: 0.85,
    moves: [buff(2, 'DRINK LIGHT'), atk(6, 1, 'WING BUFFET'), debuff('vuln', 1, 'BLINDING DUST')],
    pattern: [0, 1, 2, 1],
  },
  gear_husk: {
    name: 'Gear Husk', art: 'husk', hp: [46, 54], scale: 1.12, elite: true,
    moves: [atk(11, 1, 'CRANK SLAM'), blk(14, 'LOCK TEETH'), atk(6, 3, 'RATCHET')],
    pattern: [0, 1, 2, 0, 2],
  },
  bell_wraith: {
    name: 'Bell Wraith', art: 'wraith', hp: [44, 52], scale: 1.1, elite: true,
    moves: [atkDebuff(9, 'weak', 1, 'HOLLOW TOLL'), ritual(2, 'DEEPEN'), atk(15, 1, 'PEAL')],
    pattern: [0, 1, 2, 0, 2],
  },
  belfry_knight: {
    name: 'Belfry Knight', art: 'knight', hp: [52, 60], scale: 1.12,
    moves: [atk(13, 1, 'OATH STRIKE'), blk(16, 'TOWER GUARD'), atk(7, 2, 'DOUBLE PEAL')],
    pattern: [0, 1, 2, 0, 1, 2],
  },
  flood_serpent: {
    name: 'Flood Serpent', art: 'serpent', hp: [48, 56], scale: 1.1,
    moves: [atkDebuff(10, 'poison', 3, 'BLACK WATER'), atk(16, 1, 'DROWN COIL'), debuff('vuln', 2, 'RIPTIDE')],
    pattern: [0, 1, 2, 1],
  },
  organist: {
    name: 'The Organist', art: 'organist', hp: [78, 86], scale: 1.18, elite: true,
    moves: [summon('rust_mite', 'PIPE CALL'), atk(8, 2, 'FUGUE'), debuff('frail', 2, 'DIRGE'), buff(3, 'CRESCENDO')],
    pattern: [0, 1, 2, 1, 3, 1],
  },
  rust_choir: {
    name: 'The Rust Choir', art: 'choir_boss', hp: [118, 118], scale: 1.3, boss: true,
    moves: [
      summon('lantern_moth', 'CALL THE MOTHS'),
      atk(12, 1, 'IRON HYMN'),
      atk(6, 3, 'THREE BELLS'),
      ritual(2, 'SWELL'),
      atk(20, 1, 'FINAL VERSE'),
    ],
    pattern: [0, 1, 2, 3, 1, 2, 4, 1, 3, 2],
  },
  drowned_bell: {
    name: 'The Drowned Bell', art: 'bell_boss', hp: [168, 168], scale: 1.42, boss: true,
    moves: [
      atk(16, 1, 'TOLL OF SILT'),
      debuff('weak', 2, 'MUFFLED'),
      atk(9, 2, 'TWIN TOLLS'),
      summon('choir_jelly', 'RING FOR CHOIR'),
      blk(24, 'BRONZE SHELL'),
      atk(26, 1, 'THE DROWNING NOTE'),
    ],
    pattern: [0, 1, 2, 3, 0, 4, 2, 5, 0, 2],
  },
};

// Encounter tables: groups of enemy ids, by act and node kind.
export const ENCOUNTERS = {
  act1: [
    ['silt_crab'],
    ['rust_mite', 'rust_mite'],
    ['drowned_acolyte'],
    ['tide_eel', 'rust_mite'],
    ['lantern_moth', 'silt_crab'],
    ['choir_jelly'],
    ['tide_eel', 'tide_eel'],
    ['drowned_acolyte', 'lantern_moth'],
    ['silt_crab', 'silt_crab'],
    ['choir_jelly', 'rust_mite'],
  ],
  act1Hard: [
    ['choir_jelly', 'drowned_acolyte'],
    ['silt_crab', 'tide_eel', 'rust_mite'],
    ['lantern_moth', 'lantern_moth', 'drowned_acolyte'],
    ['choir_jelly', 'choir_jelly'],
  ],
  act2: [
    ['belfry_knight'],
    ['flood_serpent'],
    ['bell_wraith', 'rust_mite'],
    ['gear_husk', 'lantern_moth'],
    ['belfry_knight', 'choir_jelly'],
    ['flood_serpent', 'tide_eel'],
    ['drowned_acolyte', 'drowned_acolyte', 'lantern_moth'],
  ],
  elites1: [['gear_husk'], ['bell_wraith'], ['gear_husk', 'rust_mite']],
  elites2: [['organist'], ['bell_wraith', 'lantern_moth'], ['gear_husk', 'choir_jelly']],
};

export function intentText(move, enemy) {
  if (!move) return { icon: '…', label: '', cls: '' };
  const str = (enemy && enemy.status && enemy.status.str) || 0;
  switch (move.kind) {
    case 'attack': {
      const each = move.dmg + str;
      return {
        icon: '⚔️',
        label: move.hits > 1 ? each + '×' + move.hits : String(each),
        word: move.word, cls: '',
      };
    }
    case 'attackDebuff':
      return { icon: '⚔️', label: String(move.dmg + str) + ' + ' + statusIcon(move.status), word: move.word, cls: '' };
    case 'block':
      return { icon: '🛡️', label: String(move.amt), word: move.word, cls: 'defend' };
    case 'buff':
      return { icon: '⬆️', label: '+' + move.str + ' 💪', word: move.word, cls: 'buff' };
    case 'ritual':
      return { icon: '🕯️', label: 'Ritual ' + move.amt, word: move.word, cls: 'buff' };
    case 'debuff':
      return { icon: statusIcon(move.status), label: move.amt + ' ' + statusName(move.status), word: move.word, cls: 'debuff' };
    case 'summon':
      return { icon: '✨', label: 'Summon', word: move.word, cls: 'buff' };
    case 'heal':
      return { icon: '🌿', label: '+' + move.amt + ' HP', word: move.word, cls: 'defend' };
    default:
      return { icon: '…', label: '', word: move.word || '', cls: '' };
  }
}

function statusIcon(kind) {
  return { weak: '🌀', vuln: '💔', poison: '☠️', frail: '🍂' }[kind] || '✦';
}
function statusName(kind) {
  return { weak: 'Weak', vuln: 'Vulnerable', poison: 'Poison', frail: 'Frail' }[kind] || kind;
}
