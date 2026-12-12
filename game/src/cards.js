// The card pool of Emberwick. Each card knows its cost, rarity, target, the
// words printed on its face, and what it does when played. `up` is true once
// the card has been upgraded at a rest site; upgraded numbers are printed in
// the card text so the player always sees the real values.
//
// The combat context C offers: dmg(target,n), dmgAll(n), dmgTimes(target,n,times),
// block(n), status(target,kind,n), statusAll(kind,n), self(kind,n), draw(n),
// energy(n), heal(n), and reads state (block, hand size, enemy hp...).

function n(base, upgraded, up) {
  return up ? upgraded : base;
}

export const CARDS = {
  // ---- starter deck ----
  wick_strike: {
    name: 'Wick Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'flame',
    text: (up) => 'Deal <b>' + n(6, 9, up) + '</b> damage.',
    run: (C, t, up) => C.dmg(t, n(6, 9, up)),
  },
  brass_guard: {
    name: 'Brass Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'none', art: 'shield',
    text: (up) => 'Gain <b>' + n(5, 8, up) + '</b> Block.',
    run: (C, t, up) => C.block(n(5, 8, up)),
  },
  lantern_flare: {
    name: 'Lantern Flare', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', art: 'lantern',
    text: (up) => 'Deal <b>' + n(7, 10, up) + '</b> damage. Apply <b>' + n(1, 2, up) + '</b> <span class="kw">Vulnerable</span>.',
    run: (C, t, up) => { C.dmg(t, n(7, 10, up)); C.status(t, 'vuln', n(1, 2, up)); },
  },

  // ---- common attacks ----
  cinder_jab: {
    name: 'Cinder Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', art: 'ember',
    text: (up) => 'Deal <b>' + n(4, 7, up) + '</b> damage.',
    run: (C, t, up) => C.dmg(t, n(4, 7, up)),
  },
  hook_chain: {
    name: 'Hook & Chain', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'chain',
    text: (up) => 'Deal <b>' + n(7, 10, up) + '</b> damage. Apply <b>1</b> <span class="kw">Weak</span>.',
    run: (C, t, up) => { C.dmg(t, n(7, 10, up)); C.status(t, 'weak', 1); },
  },
  bell_toll: {
    name: 'Bell Toll', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', art: 'bell',
    text: (up) => 'Deal <b>' + n(14, 19, up) + '</b> damage.',
    run: (C, t, up) => C.dmg(t, n(14, 19, up)),
  },
  sweeping_oar: {
    name: 'Sweeping Oar', cost: 1, type: 'attack', rarity: 'common', target: 'all', art: 'wave',
    text: (up) => 'Deal <b>' + n(5, 8, up) + '</b> damage to ALL enemies.',
    run: (C, t, up) => C.dmgAll(n(5, 8, up)),
  },
  rusty_harpoon: {
    name: 'Rusty Harpoon', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'harpoon',
    text: (up) => 'Deal <b>' + n(8, 11, up) + '</b> damage. If the enemy is <span class="kw">Vulnerable</span>, deal <b>' + n(5, 7, up) + '</b> more.',
    run: (C, t, up) => {
      C.dmg(t, n(8, 11, up));
      if (t && t.hp > 0 && (t.status.vuln || 0) > 0) C.dmg(t, n(5, 7, up));
    },
  },
  double_wick: {
    name: 'Double Wick', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'flame2',
    text: (up) => 'Deal <b>' + n(3, 5, up) + '</b> damage twice.',
    run: (C, t, up) => C.dmgTimes(t, n(3, 5, up), 2),
  },
  silt_slam: {
    name: 'Silt Slam', cost: 2, type: 'attack', rarity: 'common', target: 'enemy', art: 'mud',
    text: (up) => 'Deal <b>' + n(11, 15, up) + '</b> damage. Gain <b>' + n(6, 9, up) + '</b> Block.',
    run: (C, t, up) => { C.dmg(t, n(11, 15, up)); C.block(n(6, 9, up)); },
  },
  eel_lash: {
    name: 'Eel Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', art: 'eel',
    text: (up) => 'Deal <b>' + n(5, 8, up) + '</b> damage. Apply <b>' + n(3, 5, up) + '</b> <span class="kw">Poison</span>.',
    run: (C, t, up) => { C.dmg(t, n(5, 8, up)); C.status(t, 'poison', n(3, 5, up)); },
  },

  // ---- common skills ----
  oilskin_cloak: {
    name: 'Oilskin Cloak', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'cloak',
    text: (up) => 'Gain <b>' + n(8, 11, up) + '</b> Block.',
    run: (C, t, up) => C.block(n(8, 11, up)),
  },
  trim_wick: {
    name: 'Trim the Wick', cost: 0, type: 'skill', rarity: 'common', target: 'none', art: 'scissors',
    text: (up) => 'Draw <b>' + n(1, 2, up) + '</b> card' + (up ? 's' : '') + '.',
    run: (C, t, up) => C.draw(n(1, 2, up)),
  },
  deep_breath: {
    name: 'Deep Breath', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'breath',
    text: (up) => 'Gain <b>' + n(6, 9, up) + '</b> Block. Draw <b>1</b> card.',
    run: (C, t, up) => { C.block(n(6, 9, up)); C.draw(1); },
  },
  moth_dust: {
    name: 'Moth Dust', cost: 1, type: 'skill', rarity: 'common', target: 'all', art: 'moth',
    text: (up) => 'Apply <b>' + n(1, 2, up) + '</b> <span class="kw">Weak</span> to ALL enemies.',
    run: (C, t, up) => C.statusAll('weak', n(1, 2, up)),
  },
  salt_circle: {
    name: 'Salt Circle', cost: 1, type: 'skill', rarity: 'common', target: 'none', art: 'circle',
    text: (up) => 'Gain <b>' + n(5, 8, up) + '</b> Block and <b>' + n(2, 3, up) + '</b> <span class="kw">Thorns</span>.',
    run: (C, t, up) => { C.block(n(5, 8, up)); C.self('thorns', n(2, 3, up)); },
  },
  oil_splash: {
    name: 'Lantern Oil', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', art: 'oil',
    text: (up) => 'Apply <b>' + n(2, 3, up) + '</b> <span class="kw">Vulnerable</span> and <b>' + n(2, 3, up) + '</b> <span class="kw">Poison</span>.',
    run: (C, t, up) => { C.status(t, 'vuln', n(2, 3, up)); C.status(t, 'poison', n(2, 3, up)); },
  },

  // ---- uncommon ----
  riposte: {
    name: 'Riposte', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'sword',
    text: (up) => 'Gain <b>' + n(6, 9, up) + '</b> Block. Deal <b>' + n(7, 10, up) + '</b> damage.',
    run: (C, t, up) => { C.block(n(6, 9, up)); C.dmg(t, n(7, 10, up)); },
  },
  choir_of_rust: {
    name: 'Choir of Rust', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all', art: 'choir',
    text: (up) => 'Deal <b>' + n(8, 11, up) + '</b> damage to ALL enemies. Apply <b>1</b> <span class="kw">Vulnerable</span> to ALL.',
    run: (C, t, up) => { C.dmgAll(n(8, 11, up)); C.statusAll('vuln', 1); },
  },
  gear_guillotine: {
    name: 'Gear Guillotine', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'gear',
    text: (up) => 'Deal <b>' + n(9, 13, up) + '</b> damage. If this kills, gain <b>1</b> Energy and draw <b>1</b>.',
    run: (C, t, up) => {
      const wasAlive = t && t.hp > 0;
      C.dmg(t, n(9, 13, up));
      if (wasAlive && t.hp <= 0) { C.energy(1); C.draw(1); }
    },
  },
  second_bell: {
    name: 'Second Bell', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', art: 'bell2',
    text: (up) => 'Deal damage equal to your Block' + (up ? ' <b>+4</b>' : '') + '.',
    run: (C, t, up) => C.dmg(t, C.state.block + (up ? 4 : 0)),
  },
  anchor_chain: {
    name: 'Anchor Chain', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', art: 'anchor',
    text: (up) => 'Apply <b>' + n(2, 3, up) + '</b> <span class="kw">Weak</span> and <b>1</b> <span class="kw">Vulnerable</span>.',
    run: (C, t, up) => { C.status(t, 'weak', n(2, 3, up)); C.status(t, 'vuln', 1); },
  },
  tidal_ward: {
    name: 'Tidal Ward', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', art: 'ward',
    text: (up) => 'Gain <b>' + n(15, 20, up) + '</b> Block.',
    run: (C, t, up) => C.block(n(15, 20, up)),
  },
  pocket_moths: {
    name: 'Pocket Moths', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'moths', exhaust: true,
    text: (up) => 'Draw <b>' + n(3, 4, up) + '</b> cards. <span class="kw">Exhaust</span>.',
    run: (C, t, up) => C.draw(n(3, 4, up)),
  },
  relight: {
    name: 'Relight', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', art: 'relight', exhaust: true,
    text: (up) => 'Heal <b>' + n(5, 8, up) + '</b> HP. <span class="kw">Exhaust</span>.',
    run: (C, t, up) => C.heal(n(5, 8, up)),
  },
  counterweight: {
    name: 'Counterweight', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', art: 'weight', exhaust: true,
    text: (up) => 'Gain <b>' + n(2, 3, up) + '</b> Energy. <span class="kw">Exhaust</span>.',
    run: (C, t, up) => C.energy(n(2, 3, up)),
  },
  gloaming_veil: {
    name: 'Gloaming Veil', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', art: 'veil',
    text: (up) => 'Gain <b>' + n(5, 8, up) + '</b> Block. Apply <b>1</b> <span class="kw">Weak</span> to ALL enemies.',
    run: (C, t, up) => { C.block(n(5, 8, up)); C.statusAll('weak', 1); },
  },
  everbright_wick: {
    name: 'Everbright Wick', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', art: 'power_flame',
    text: (up) => 'Gain <b>' + n(2, 3, up) + '</b> <span class="kw">Strength</span>.',
    run: (C, t, up) => C.self('str', n(2, 3, up)),
  },
  brass_heart: {
    name: 'Brass Heart', cost: 2, type: 'power', rarity: 'uncommon', target: 'none', art: 'heart', upCost: 1,
    text: (up) => 'At the start of your turn, gain <b>4</b> Block.',
    run: (C) => C.power('brassHeart', 4),
  },
  thorned_cloak: {
    name: 'Thorned Cloak', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', art: 'thorns',
    text: (up) => 'Gain <b>' + n(3, 5, up) + '</b> <span class="kw">Thorns</span> for this combat.',
    run: (C, t, up) => C.self('thorns', n(3, 5, up)),
  },
  moth_court: {
    name: 'Moth Court', cost: 2, type: 'power', rarity: 'uncommon', target: 'none', art: 'court', upCost: 1,
    text: (up) => 'At the start of your turn, apply <b>2</b> <span class="kw">Poison</span> to ALL enemies.',
    run: (C) => C.power('mothCourt', 2),
  },

  // ---- rare ----
  last_toll: {
    name: 'The Last Toll', cost: 3, type: 'attack', rarity: 'rare', target: 'all', art: 'lastbell',
    text: (up) => 'Deal <b>' + n(22, 30, up) + '</b> damage to ALL enemies.',
    run: (C, t, up) => C.dmgAll(n(22, 30, up)),
  },
  heart_of_bell: {
    name: 'Heart of the Bell', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'bellheart', exhaust: true,
    text: (up) => 'Deal <b>' + n(20, 27, up) + '</b> damage. Heal <b>' + n(6, 9, up) + '</b> HP. <span class="kw">Exhaust</span>.',
    run: (C, t, up) => { C.dmg(t, n(20, 27, up)); C.heal(n(6, 9, up)); },
  },
  sunken_sun: {
    name: 'Sunken Sun', cost: 2, type: 'attack', rarity: 'rare', target: 'all', art: 'sun',
    text: (up) => 'Deal <b>' + n(12, 16, up) + '</b> damage to ALL enemies. Apply <b>' + n(2, 3, up) + '</b> <span class="kw">Poison</span> to ALL.',
    run: (C, t, up) => { C.dmgAll(n(12, 16, up)); C.statusAll('poison', n(2, 3, up)); },
  },
  floodgate: {
    name: 'Floodgate', cost: 2, type: 'skill', rarity: 'rare', target: 'none', art: 'gate',
    text: (up) => 'Gain <b>' + n(18, 24, up) + '</b> Block. Draw <b>2</b> cards.',
    run: (C, t, up) => { C.block(n(18, 24, up)); C.draw(2); },
  },
  held_breath: {
    name: 'Held Breath', cost: 2, type: 'skill', rarity: 'rare', target: 'none', art: 'breath2', exhaust: true, upCost: 1,
    text: (up) => 'Gain <b>2</b> Energy. Draw <b>3</b> cards. <span class="kw">Exhaust</span>.',
    run: (C) => { C.energy(2); C.draw(3); },
  },
  keepers_oath: {
    name: "Keeper's Oath", cost: 2, type: 'power', rarity: 'rare', target: 'none', art: 'oath', upCost: 1,
    text: (up) => 'Gain <b>1</b> Energy at the start of each turn.',
    run: (C) => C.power('oath', 1),
  },
  tide_ledger: {
    name: 'Tide Ledger', cost: 1, type: 'power', rarity: 'rare', target: 'none', art: 'ledger',
    text: (up) => 'Draw <b>' + n(1, 2, up) + '</b> extra card' + (up ? 's' : '') + ' each turn.',
    run: (C, t, up) => C.power('ledger', n(1, 2, up)),
  },
  storm_lantern: {
    name: 'Storm Lantern', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy', art: 'storm',
    text: (up) => 'Deal <b>' + n(4, 6, up) + '</b> damage <b>4</b> times.',
    run: (C, t, up) => C.dmgTimes(t, n(4, 6, up), 4),
  },
};

export const STARTER_DECK = [
  'wick_strike', 'wick_strike', 'wick_strike', 'wick_strike', 'wick_strike',
  'brass_guard', 'brass_guard', 'brass_guard', 'brass_guard',
  'lantern_flare',
];

export function cardCost(def, up) {
  if (up && def.upCost !== undefined) return def.upCost;
  return def.cost;
}

export function rewardPool() {
  return Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
}

export const RELICS = {
  everlit_lantern: { name: 'Everlit Lantern', icon: '🏮', text: 'Draw 2 extra cards on the first turn of each combat.' },
  moth_jar: { name: 'Moth in a Jar', icon: '🫙', text: 'At the start of each combat, apply 3 Poison to ALL enemies.' },
  salt_boots: { name: 'Salt-Stained Boots', icon: '🥾', text: 'Your first Attack each combat deals 5 extra damage.' },
  pocket_bell: { name: 'Pocket Bell', icon: '🔔', text: 'Gain 3 Block at the start of each turn.' },
  wax_seal: { name: 'Wax Seal', icon: '🕯️', text: 'Heal 8 HP after Elite and Boss fights.' },
  tide_pearl: { name: 'Tide Pearl', icon: '🦪', text: 'Gain 12 Max HP when picked up.' },
  rustproof_gloves: { name: 'Rustproof Gloves', icon: '🧤', text: 'Start each combat with 1 Strength.' },
  divers_coin: { name: "Diver's Coin", icon: '🪙', text: 'Gain 30% more Gold from battles.' },
  brass_keyring: { name: 'Brass Keyring', icon: '🗝️', text: 'Shop prices are 25% lower.' },
  glass_eel: { name: 'Glass Eel', icon: '🫧', text: 'Poison on enemies ticks for 2 extra damage.' },
  anchor_charm: { name: 'Anchor Charm', icon: '⚓', text: 'Resting heals 14 extra HP. Upgrading also heals 8 HP.' },
  second_hand: { name: 'The Second Hand', icon: '🕰️', text: 'Draw 1 extra card each turn.' },
};

export const POTIONS = {
  ember_draught: { name: 'Ember Draught', icon: '🧪', target: 'enemy', text: 'Deal 20 damage to an enemy.' },
  tide_tonic: { name: 'Tonic of Tides', icon: '🍶', target: 'none', text: 'Heal 16 HP.' },
  smoke_vial: { name: 'Smoke Vial', icon: '💨', target: 'none', text: 'Gain 14 Block.' },
  mothwater: { name: 'Mothwater', icon: '🦋', target: 'none', text: 'Draw 3 cards and gain 1 Energy.' },
};

export const STATUS_INFO = {
  vuln: { label: 'Vulnerable', icon: '💔', cls: 'st-vuln', text: 'Takes 50% more damage from Attacks. Decreases by 1 each turn.' },
  weak: { label: 'Weak', icon: '🌀', cls: 'st-weak', text: 'Deals 25% less damage with Attacks. Decreases by 1 each turn.' },
  str: { label: 'Strength', icon: '💪', cls: 'st-str', text: 'Attacks deal this much extra damage per hit.' },
  poison: { label: 'Poison', icon: '☠️', cls: 'st-poison', text: 'Loses this much HP at the start of its turn, then Poison decreases by 1.' },
  thorns: { label: 'Thorns', icon: '🌵', cls: 'st-thorns', text: 'Attackers take this much damage when they hit.' },
  ritual: { label: 'Ritual', icon: '🕯️', cls: 'st-ritual', text: 'Gains this much Strength at the end of its turn.' },
  regen: { label: 'Regen', icon: '🌿', cls: 'st-regen', text: 'Heals this much HP at the start of its turn, then decreases by 1.' },
  frail: { label: 'Frail', icon: '🍂', cls: 'st-frail', text: 'Gains 25% less Block. Decreases by 1 each turn.' },
};
