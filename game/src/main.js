// Emberwick — The Sunken Bell. A roguelike deckbuilder about Wren, the last
// lantern-keeper, descending a flooded clocktower to silence its bell.
// This file is the conductor: run state, screen flow, room logic, input,
// and the deterministic screenshot scenes (?shot=combat|map|reward|boss).

import { CARDS, RELICS, POTIONS, STARTER_DECK, rewardPool } from './cards.js';
import { ENCOUNTERS } from './enemies.js';
import { generateMap, findNode, ACTS } from './map.js';
import {
  startCombat, playCard, usePotion, enemyTurn, makeCardInstance, canPlay,
} from './combat.js';
import { makeRng, rngInt, rngPick, rngChance, shuffle } from './rng.js';
import { initAudio, startMusic, toggleMute, sfx } from './audio.js';
import * as ui from './ui.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || rngInt(Math.random, 1, 999999);
const shotMode = params.get('shot');

const app = {
  seed: seed,
  rng: makeRng(seed),
  screen: 'title',
  run: null,
  map: null,
  currentNodeId: null,
  combat: null,
  combatKind: 'battle',
  selectedCardUid: null,
  targeting: false,
  armedPotion: null,
  busy: false,
  log: [],
  reward: null,
  afterReward: 'map',
  shop: null,
  event: null,
  message: null,
  positions: {},
  stats: { battlesWon: 0, elitesWon: 0, goldEarned: 0 },
  bestRun: readBestRun(),
  fxQueue: [],
  animQueue: [],
  bannerQueue: [],
};

function readBestRun() {
  try {
    return localStorage.getItem('emberwick-best') || '';
  } catch (err) {
    return '';
  }
}

function saveBestRun(text) {
  try {
    localStorage.setItem('emberwick-best', text);
  } catch (err) {
    // Private mode: the run still plays, it just is not remembered.
  }
}

// ---------- combat hooks: engine events become floaters, sounds, shakes ----------
const hooks = {
  log: (line) => {
    app.log.unshift(line);
    app.log = app.log.slice(0, 8);
  },
  sfx: (name) => { if (sfx[name]) sfx[name](); },
  floater: (uid, text, color, size) => app.fxQueue.push({ uid: uid, text: text, color: color, size: size }),
  hitAnim: (uid) => app.animQueue.push({ uid: uid, cls: uid === 'hero' ? 'hit' : 'hit' }),
  lunge: (uid) => app.animQueue.push({ uid: uid, cls: uid === 'hero' ? 'hero-lunge' : 'lunge' }),
  shake: () => ui.shakeStage(),
  banner: (text) => app.bannerQueue.push(text),
  enemyDied: (enemy) => {
    hooks.log(enemy.name + ' dissolves into the flood!');
    app.fxQueue.push({ uid: enemy.uid, text: '💀', color: '#ffe9a8', size: 40, particles: '#9fd8d2' });
    sfx.bigAttack();
  },
  render: () => render(),
  combatEnded: (won) => {
    app.busy = true;
    setTimeout(() => onCombatEnded(won), won ? 1050 : 1300);
  },
};

function flushFx() {
  for (const fx of app.fxQueue) {
    const pos = app.positions[fx.uid] || { x: 640, y: 320 };
    const jitter = (Math.random() - 0.5) * 56;
    ui.spawnFloater(pos.x + jitter, pos.y - 96, fx.text, fx.color, fx.size);
    if (fx.particles) ui.spawnParticles(pos.x, pos.y, fx.particles, 22);
  }
  app.fxQueue = [];
  for (const anim of app.animQueue) ui.animateCombatant(anim.uid, anim.cls);
  app.animQueue = [];
  for (const banner of app.bannerQueue) ui.showBanner(banner);
  app.bannerQueue = [];
}

function render() {
  ui.renderTopBar(app);
  if (app.screen === 'title') ui.renderTitle(app);
  else if (app.screen === 'map') ui.renderMap(app);
  else if (app.screen === 'combat') ui.renderCombat(app);
  else if (app.screen === 'reward') ui.renderReward(app);
  else if (app.screen === 'shop') ui.renderShop(app);
  else if (app.screen === 'rest') ui.renderRest(app);
  else if (app.screen === 'event') ui.renderEvent(app);
  else if (app.screen === 'message') ui.renderMessage(app);
  else if (app.screen === 'victory' || app.screen === 'defeat') ui.renderEnd(app);
  flushFx();
}

app.reachableIds = function reachableIds() {
  if (!app.currentNodeId) return new Set(app.map.rows[0].map((n) => n.id));
  const current = findNode(app.map, app.currentNodeId);
  return new Set(current ? current.next : []);
};

app.restHealAmount = function restHealAmount() {
  let amt = Math.floor(app.run.maxHp * 0.3);
  if (app.run.relics.includes('anchor_charm')) amt += 14;
  return amt;
};

// ---------- run setup ----------
function newRun() {
  app.rng = makeRng(app.seed);
  app.run = {
    hp: 72,
    maxHp: 72,
    gold: 99,
    deck: STARTER_DECK.map((id) => ({ id: id, up: false })),
    relics: ['everlit_lantern'],
    potions: ['ember_draught'],
    act: 0,
    floor: 0,
    removesUsed: 0,
  };
  app.map = generateMap(app.rng, 0);
  app.currentNodeId = null;
  app.stats = { battlesWon: 0, elitesWon: 0, goldEarned: 0 };
  app.log = [];
  app.screen = 'map';
  render();
}

function gainGold(amt) {
  let total = amt;
  if (app.run.relics.includes('divers_coin')) total = Math.floor(total * 1.3);
  app.run.gold += total;
  app.stats.goldEarned += total;
  return total;
}

function gainRelic(id) {
  if (!app.run.relics.includes(id)) app.run.relics.push(id);
  if (id === 'tide_pearl') {
    app.run.maxHp += 12;
    app.run.hp += 12;
  }
}

function randomRelicChoices(count) {
  const pool = Object.keys(RELICS).filter((id) => !app.run.relics.includes(id));
  return shuffle(app.rng, pool).slice(0, count);
}

function randomPotion() {
  return rngPick(app.rng, Object.keys(POTIONS));
}

function cardRewardChoices(count, elite) {
  const pool = rewardPool();
  const byRarity = { common: [], uncommon: [], rare: [] };
  for (const id of pool) byRarity[CARDS[id].rarity].push(id);
  const chosen = [];
  let guard = 0;
  while (chosen.length < count && guard++ < 60) {
    const roll = app.rng();
    const rareChance = elite ? 0.2 : 0.09;
    const rarity = roll < rareChance ? 'rare' : roll < rareChance + 0.32 ? 'uncommon' : 'common';
    const id = rngPick(app.rng, byRarity[rarity]);
    if (!chosen.includes(id)) chosen.push(id);
  }
  return chosen.map((id) => makeCardInstance(id, false));
}

// ---------- entering rooms ----------
function enterNode(nodeId) {
  const node = findNode(app.map, nodeId);
  if (!node || !app.reachableIds().has(nodeId)) return;
  initAudio();
  startMusic();
  sfx.click();
  node.done = true;
  app.currentNodeId = nodeId;
  app.run.floor = node.floor;
  app.combatKind = node.type;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startBattle(node.type);
  } else if (node.type === 'rest') {
    app.screen = 'rest';
    render();
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'treasure') {
    const gold = gainGold(rngInt(app.rng, 40, 70));
    app.reward = {
      title: '🎁 A Sunken Strongbox',
      sub: 'Brass, barnacles, and something that still hums with light.',
      gold: gold,
      relicChoices: randomRelicChoices(3),
    };
    app.afterReward = 'map';
    app.screen = 'reward';
    sfx.gold();
    render();
  } else if (node.type === 'event') {
    openEvent();
  }
}

function startBattle(kind) {
  let enemyIds;
  if (kind === 'boss') {
    enemyIds = [ACTS[app.run.act].boss];
    sfx.bossBell();
  } else if (kind === 'elite') {
    enemyIds = rngPick(app.rng, app.run.act === 0 ? ENCOUNTERS.elites1 : ENCOUNTERS.elites2);
  } else if (app.run.act === 1) {
    enemyIds = rngPick(app.rng, ENCOUNTERS.act2);
  } else if (app.run.floor >= 7) {
    enemyIds = rngPick(app.rng, ENCOUNTERS.act1Hard.concat(ENCOUNTERS.act1));
  } else {
    enemyIds = rngPick(app.rng, ENCOUNTERS.act1);
  }
  app.log = [];
  app.selectedCardUid = null;
  app.targeting = false;
  app.armedPotion = null;
  app.busy = false;
  app.combat = startCombat(app.run, enemyIds, app.rng, hooks);
  app.screen = 'combat';
  hooks.log(kind === 'boss' ? 'The bell itself turns toward your light…'
    : kind === 'elite' ? 'Something old and strong blocks the stairs!'
    : 'Shapes rise from the floodwater!');
  render();
}

function onCombatEnded(won) {
  app.busy = false;
  app.selectedCardUid = null;
  app.targeting = false;
  app.armedPotion = null;
  if (!won) {
    app.screen = 'defeat';
    sfx.defeat();
    saveBestRun('Act ' + (app.run.act + 1) + ', floor ' + (app.run.floor + 1) +
      ' · ' + app.stats.battlesWon + ' battles won');
    render();
    return;
  }
  app.stats.battlesWon += 1;
  const kind = app.combatKind;
  if (kind === 'elite' || kind === 'boss') app.stats.elitesWon += 1;
  let healed = 0;
  if ((kind === 'elite' || kind === 'boss') && app.run.relics.includes('wax_seal')) {
    const before = app.run.hp;
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + 8);
    healed = app.run.hp - before;
  }
  sfx.victory();
  if (kind === 'boss' && app.run.act === 1) {
    app.screen = 'victory';
    saveBestRun('🏆 Silenced the bell! ' + app.stats.battlesWon + ' battles, deck of ' + app.run.deck.length);
    render();
    return;
  }
  const gold = gainGold(kind === 'boss' ? 70 : kind === 'elite' ? rngInt(app.rng, 32, 48) : rngInt(app.rng, 13, 24));
  const potion = rngChance(app.rng, 0.38) && app.run.potions.length < 3 ? randomPotion() : null;
  if (potion) app.run.potions.push(potion);
  if (kind === 'elite' || kind === 'boss') {
    app.reward = {
      title: kind === 'boss' ? '🔔 The Choir Falls Silent' : '💀 Elite Felled!',
      sub: kind === 'boss'
        ? 'The nave is quiet. Stairs spiral up into deeper dark — Act II awaits.'
        : 'It guarded something worth keeping.',
      gold: gold, potion: potion, healed: healed,
      relicChoices: randomRelicChoices(3),
    };
    app.afterReward = kind === 'boss' ? 'nextAct' : 'cardReward';
  } else {
    app.reward = {
      title: '⚔️ Victory!',
      sub: 'The flood takes the bodies. Your lantern burns a little brighter.',
      gold: gold, potion: potion, healed: healed,
      cardChoices: cardRewardChoices(3, false),
    };
    app.afterReward = 'map';
  }
  app.screen = 'reward';
  render();
}

function afterRewardStep() {
  if (app.afterReward === 'cardReward') {
    app.reward = {
      title: '🃏 Draft a Card',
      sub: 'Choose one for your deck, or skip to keep it lean.',
      cardChoices: cardRewardChoices(3, true),
    };
    app.afterReward = 'map';
    app.screen = 'reward';
    render();
  } else if (app.afterReward === 'nextAct') {
    app.run.act = 1;
    app.run.floor = 0;
    const before = app.run.hp;
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + Math.floor(app.run.maxHp * 0.3));
    app.map = generateMap(app.rng, 1);
    app.currentNodeId = null;
    app.message = {
      title: '🕰️ Act II — The Belfry Deep',
      art: 'shrine',
      text: 'You climb past the drowned nave into the belfry proper, where the water is black and the ' +
        'bells hang like fruit. You rest on the stairs and recover <b>' + (app.run.hp - before) +
        ' HP</b>. Below the final landing, something enormous tolls in its sleep.',
    };
    app.screen = 'message';
    render();
  } else {
    app.screen = 'map';
    render();
  }
}

// ---------- shop ----------
function shopPrice(base) {
  return app.run.relics.includes('brass_keyring') ? Math.floor(base * 0.75) : base;
}

function openShop() {
  const cardIds = cardRewardChoices(3, false);
  const priceFor = (inst) => {
    const rarity = CARDS[inst.id].rarity;
    const base = rarity === 'rare' ? rngInt(app.rng, 145, 175)
      : rarity === 'uncommon' ? rngInt(app.rng, 78, 98) : rngInt(app.rng, 46, 62);
    return shopPrice(base);
  };
  app.shop = {
    cards: cardIds.map((inst) => ({ inst: inst, price: priceFor(inst), sold: false })),
    relics: randomRelicChoices(2).map((id) => ({ id: id, price: shopPrice(rngInt(app.rng, 150, 195)), sold: false })),
    potion: { id: randomPotion(), price: shopPrice(52), sold: false },
    removePrice: shopPrice(75 + app.run.removesUsed * 25),
  };
  app.screen = 'shop';
  render();
}

// ---------- events ----------
const EVENTS = [
  {
    id: 'shrine', art: 'shrine', title: '🕯️ Shrine of the First Keeper',
    text: 'A bronze bell no bigger than a teapot hangs over a dry altar, ringed with unlit candles. ' +
      'An inscription reads: <i>“Ring for mercy. Ring twice for greed.”</i>',
    choices: [
      { label: '🔔 Ring once, gently', detail: 'Heal 14 HP.',
        apply: () => { app.run.hp = Math.min(app.run.maxHp, app.run.hp + 14); return 'Warmth spreads from the little bell. You heal <b>14 HP</b>.'; } },
      { label: '🔔🔔 Ring twice', detail: 'Gain a random relic, but take 9 damage from the backlash.',
        apply: () => { const id = randomRelicChoices(1)[0]; gainRelic(id); app.run.hp -= 9;
          return 'The second toll cracks the air — and your ribs. You take <b>9 damage</b> and claim the <b>' + RELICS[id].name + '</b>.'; } },
      { label: '🚶 Leave it sleeping', detail: 'Nothing happens.',
        apply: () => 'Some bells are best left unrung. You wade on.' },
    ],
  },
  {
    id: 'diver', art: 'diver', title: '🤿 The Brass Diver',
    text: 'A figure in a riveted diving suit sits on a submerged pew, polishing a helmet that is not ' +
      'the one on its head. It holds up three fingers, then points at your gold pouch.',
    choices: [
      { label: '🪙 Pay 35 gold', detail: 'Receive a random potion and heal 8 HP.',
        apply: () => { if (app.run.gold < 35) return 'You cannot pay. The diver shrugs, bubbles rising.';
          app.run.gold -= 35; if (app.run.potions.length < 3) app.run.potions.push(randomPotion());
          app.run.hp = Math.min(app.run.maxHp, app.run.hp + 8);
          return 'It presses a warm flask into your hand and pats your shoulder like an old friend.'; } },
      { label: '🃏 Trade a memory', detail: 'Remove a random card from your deck.',
        apply: () => { const i = rngInt(app.rng, 0, app.run.deck.length - 1);
          const removed = app.run.deck.splice(i, 1)[0];
          return 'It takes your <b>' + CARDS[removed.id].name + '</b> and files it somewhere inside the suit. Your deck feels lighter.'; } },
      { label: '🚶 Wave and wade on', detail: 'Nothing happens.',
        apply: () => 'The diver waves back, very slowly, as if underwater. It is.' },
    ],
  },
  {
    id: 'moths', art: 'moths', title: '🦋 A Court of Moths',
    text: 'Hundreds of lantern moths orbit a drowned chandelier, drunk on light that went out a ' +
      'century ago. Your flame draws their whole court toward you.',
    choices: [
      { label: '🩸 Feed them a little light', detail: 'Lose 8 HP, gain a random relic.',
        apply: () => { app.run.hp -= 8; const id = randomRelicChoices(1)[0]; gainRelic(id);
          return 'They sip from your lantern and leave a gift in the wax: the <b>' + RELICS[id].name + '</b>. You lose <b>8 HP</b>.'; } },
      { label: '🫙 Catch a few', detail: 'Add <b>Pocket Moths</b> to your deck.',
        apply: () => { app.run.deck.push({ id: 'pocket_moths', up: false });
          return 'Three moths move into your coat pocket and refuse to leave. They are, somehow, a card now.'; } },
      { label: '🚶 Dim the lantern', detail: 'Heal 6 HP in the quiet dark.',
        apply: () => { app.run.hp = Math.min(app.run.maxHp, app.run.hp + 6);
          return 'In the moth-dark you rest your eyes. Heal <b>6 HP</b>.'; } },
    ],
  },
  {
    id: 'well', art: 'well', title: '🕳️ The Listening Well',
    text: 'A well shaft drops through the tower floor into black water far below. Coins glint on a ' +
      'ledge. Something down there is listening to your breathing.',
    choices: [
      { label: '🪙 Toss in 25 gold', detail: 'The well answers with a blessing: +8 Max HP.',
        apply: () => { if (app.run.gold < 25) return 'Your pouch is too light. The well waits.';
          app.run.gold -= 25; app.run.maxHp += 8; app.run.hp += 8;
          return 'A deep, pleased toll rises from below. <b>+8 Max HP</b>.'; } },
      { label: '🧗 Climb down for the coins', detail: 'Gain 55 gold, take 10 damage.',
        apply: () => { app.run.hp -= 10; const gold = gainGold(55);
          return 'Slippery, awful, profitable: <b>+' + gold + ' gold</b>, <b>10 damage</b>.'; } },
      { label: '🚶 Back away quietly', detail: 'Nothing happens.',
        apply: () => 'Whatever listens, listens to someone else tonight.' },
    ],
  },
  {
    id: 'library', art: 'library', title: '📖 The Soggy Library',
    text: 'Waterlogged hymnals swell on their shelves. One dry book sits open on a lectern, its pages ' +
      'turning themselves, patient as tide.',
    choices: [
      { label: '📚 Read the dry book', detail: 'Upgrade a random card in your deck.',
        apply: () => { const plain = app.run.deck.filter((c) => !c.up);
          if (!plain.length) return 'Every page is already known to you.';
          const card = rngPick(app.rng, plain); card.up = true;
          return 'The words settle into your hands. <b>' + CARDS[card.id].name + '</b> is upgraded!'; } },
      { label: '🃏 Tear out a page', detail: 'Add a random rare card to your deck. Take 6 damage.',
        apply: () => { app.run.hp -= 6;
          const rares = rewardPool().filter((id) => CARDS[id].rarity === 'rare');
          const id = rngPick(app.rng, rares); app.run.deck.push({ id: id, up: false });
          return 'The book objects, sharply. You gain <b>' + CARDS[id].name + '</b> and lose <b>6 HP</b>.'; } },
      { label: '🚶 Close it gently', detail: 'Heal 5 HP.',
        apply: () => { app.run.hp = Math.min(app.run.maxHp, app.run.hp + 5);
          return 'The pages sigh shut. Heal <b>5 HP</b>.'; } },
    ],
  },
  {
    id: 'ferryman', art: 'ferryman', title: '⛵ The Ferryman of the Nave',
    text: 'A flat boat bumps against the stairs. The ferryman holds out one long hand. “One coin for ' +
      'the living,” it whispers. “More, for the comfortable.”',
    choices: [
      { label: '🪙 Pay the comfortable fare (45 gold)', detail: 'Heal 22 HP and gain a potion.',
        apply: () => { if (app.run.gold < 45) return 'The hand withdraws. “Walk, then.”';
          app.run.gold -= 45; app.run.hp = Math.min(app.run.maxHp, app.run.hp + 22);
          if (app.run.potions.length < 3) app.run.potions.push(randomPotion());
          return 'Cushions. A blanket. Hot tea from nowhere. Heal <b>22 HP</b>.'; } },
      { label: '🚣 Row it yourself', detail: 'Take 7 damage, gain 40 gold from the fare box.',
        apply: () => { app.run.hp -= 7; const gold = gainGold(40);
          return 'The ferryman applauds with both hands and no sound. <b>+' + gold + ' gold</b>, <b>7 damage</b>.'; } },
      { label: '🚶 Wade instead', detail: 'Nothing happens.',
        apply: () => 'The water is cold, but it is honest.' },
    ],
  },
];

function openEvent() {
  app.event = rngPick(app.rng, EVENTS);
  app.screen = 'event';
  render();
}

// ---------- actions from the UI ----------
app.act = function act(name, arg) {
  initAudio();
  if (name === 'start-run') { startMusic(); sfx.bossBell(); newRun(); return; }
  if (name === 'restart') { app.seed = rngInt(Math.random, 1, 999999); newRun(); return; }
  if (name === 'toggle-mute') { toggleMute(); render(); return; }
  if (name === 'enter-node') { enterNode(arg); return; }
  if (name === 'leave-room') {
    sfx.click();
    if (app.screen === 'message' && app.run.act === 1 && !app.currentNodeId) {
      app.screen = 'map';
    } else {
      app.screen = 'map';
    }
    render();
    return;
  }
  if (name === 'show-deck') {
    if (!app.run) return;
    ui.showCardOverlay(app, '🃏 Your Deck (' + app.run.deck.length + ')',
      app.run.deck.map((c) => makeCardInstance(c.id, c.up)), null,
      'Every card the flood has given you so far.');
    return;
  }
  if (name === 'show-draw' || name === 'show-discard') {
    const pile = name === 'show-draw' ? app.combat.drawPile : app.combat.discardPile;
    ui.showCardOverlay(app, name === 'show-draw' ? '🃏 Draw Pile' : '🗑️ Discard Pile',
      pile, null, name === 'show-draw' ? 'Shuffled — order unknown.' : 'These return when the draw pile empties.');
    return;
  }
  if (name === 'take-card') {
    const inst = app.reward.cardChoices.find((c) => c.uid === arg);
    if (inst) {
      app.run.deck.push({ id: inst.id, up: inst.up });
      sfx.upgrade();
    }
    afterRewardStep();
    return;
  }
  if (name === 'skip-card') { sfx.click(); afterRewardStep(); return; }
  if (name === 'take-relic') {
    gainRelic(arg);
    sfx.upgrade();
    afterRewardStep();
    return;
  }
  if (name === 'rest-heal') {
    const amt = app.restHealAmount();
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + amt);
    app.message = { title: '💚 Rested', art: 'shrine',
      text: 'You sleep with your back to the brazier and wake to moths and quiet water. Healed <b>' + amt + ' HP</b>.' };
    app.screen = 'message';
    sfx.heal();
    render();
    return;
  }
  if (name === 'rest-upgrade') {
    const plain = app.run.deck.filter((c) => !c.up);
    if (!plain.length) {
      app.message = { title: '🔨 Nothing to Forge', art: 'shrine', text: 'Every card already gleams.' };
      app.screen = 'message';
      render();
      return;
    }
    const instances = plain.map((c) => makeCardInstance(c.id, c.up));
    ui.showCardOverlay(app, '🔨 Choose a card to upgrade', instances, (uid) => {
      const picked = instances.find((c) => c.uid === uid);
      const inDeck = app.run.deck.find((c) => c.id === picked.id && !c.up);
      if (inDeck) inDeck.up = true;
      ui.hideOverlay();
      let extra = '';
      if (app.run.relics.includes('anchor_charm')) {
        app.run.hp = Math.min(app.run.maxHp, app.run.hp + 8);
        extra = ' The Anchor Charm hums: heal <b>8 HP</b>.';
      }
      app.message = { title: '🔨 Forged!', art: 'shrine',
        text: '<b>' + CARDS[picked.id].name + '+</b> joins your deck, brighter than before.' + extra };
      app.screen = 'message';
      sfx.upgrade();
      render();
    }, 'Upgraded cards keep their new numbers for the whole run.');
    return;
  }
  if (name === 'event-choice') {
    const choice = app.event.choices[arg];
    const result = choice.apply();
    if (app.run.hp <= 0) {
      app.screen = 'defeat';
      sfx.defeat();
      render();
      return;
    }
    app.message = { title: app.event.title, art: app.event.art, text: result };
    app.screen = 'message';
    sfx.click();
    render();
    return;
  }
  if (name === 'buy-card' || name === 'buy-relic' || name === 'buy-potion') {
    const item = name === 'buy-card' ? app.shop.cards[arg]
      : name === 'buy-relic' ? app.shop.relics[arg] : app.shop.potion;
    if (!item || item.sold) return;
    if (app.run.gold < item.price) { sfx.error(); return; }
    if (name === 'buy-potion' && app.run.potions.length >= 3) { sfx.error(); return; }
    app.run.gold -= item.price;
    item.sold = true;
    if (name === 'buy-card') app.run.deck.push({ id: item.inst.id, up: item.inst.up });
    if (name === 'buy-relic') gainRelic(item.id);
    if (name === 'buy-potion') app.run.potions.push(item.id);
    sfx.gold();
    render();
    return;
  }
  if (name === 'shop-remove') {
    if (app.run.gold < app.shop.removePrice) { sfx.error(); return; }
    const instances = app.run.deck.map((c) => makeCardInstance(c.id, c.up));
    ui.showCardOverlay(app, '✂️ Remove a card — 🪙 ' + app.shop.removePrice, instances, (uid) => {
      const picked = instances.find((c) => c.uid === uid);
      const index = app.run.deck.findIndex((c) => c.id === picked.id && c.up === picked.up);
      if (index >= 0) app.run.deck.splice(index, 1);
      app.run.gold -= app.shop.removePrice;
      app.run.removesUsed += 1;
      app.shop.removePrice = shopPrice(75 + app.run.removesUsed * 25);
      ui.hideOverlay();
      sfx.gold();
      render();
    }, 'A leaner deck draws its best cards more often.');
    return;
  }
  if (app.screen !== 'combat' || app.busy || !app.combat || app.combat.over) return;
  if (name === 'click-card') clickCard(arg);
  else if (name === 'click-enemy') clickEnemy(arg);
  else if (name === 'use-potion') clickPotion(arg);
  else if (name === 'end-turn') endTurn();
};

function clickCard(uid) {
  const S = app.combat;
  const inst = S.hand.find((c) => c.uid === uid);
  if (!inst) return;
  if (!canPlay(S, inst)) {
    sfx.error();
    hooks.log('Not enough Energy for ' + CARDS[inst.id].name + '.');
    render();
    return;
  }
  const def = CARDS[inst.id];
  if (def.target === 'enemy') {
    if (app.selectedCardUid === uid) {
      app.selectedCardUid = null;
      app.targeting = false;
    } else {
      app.selectedCardUid = uid;
      app.targeting = true;
      app.armedPotion = null;
      sfx.click();
    }
    render();
    return;
  }
  app.selectedCardUid = null;
  app.targeting = false;
  playCard(app.run, S, inst, null, hooks);
  render();
}

function clickEnemy(uid) {
  const S = app.combat;
  if (app.armedPotion !== null) {
    const potionId = app.run.potions[app.armedPotion];
    if (usePotion(app.run, S, potionId, uid, hooks)) {
      app.run.potions.splice(app.armedPotion, 1);
    }
    app.armedPotion = null;
    app.targeting = false;
    render();
    return;
  }
  if (app.selectedCardUid !== null) {
    const inst = S.hand.find((c) => c.uid === app.selectedCardUid);
    app.selectedCardUid = null;
    app.targeting = false;
    if (inst) playCard(app.run, S, inst, uid, hooks);
    render();
  }
}

function clickPotion(index) {
  const potionId = app.run.potions[index];
  if (!potionId) return;
  if (POTIONS[potionId].target === 'enemy') {
    app.armedPotion = app.armedPotion === index ? null : index;
    app.targeting = app.armedPotion !== null;
    app.selectedCardUid = null;
    sfx.click();
    render();
    return;
  }
  if (usePotion(app.run, app.combat, potionId, null, hooks)) {
    app.run.potions.splice(index, 1);
  }
  render();
}

function endTurn() {
  if (app.busy || app.combat.over) return;
  app.busy = true;
  app.selectedCardUid = null;
  app.targeting = false;
  app.armedPotion = null;
  sfx.click();
  enemyTurn(app.run, app.combat, hooks).then(() => {
    app.busy = false;
    render();
  });
  render();
}

// ---------- keyboard & stage scaling ----------
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') {
    if (ui.overlayOpen()) ui.hideOverlay();
    app.selectedCardUid = null;
    app.targeting = false;
    app.armedPotion = null;
    if (app.screen === 'combat') render();
    return;
  }
  if (ev.key === 'm' || ev.key === 'M') { app.act('toggle-mute'); return; }
  if (app.screen === 'title' && (ev.key === ' ' || ev.key === 'Enter')) {
    ev.preventDefault();
    app.act('start-run');
    return;
  }
  if (app.screen !== 'combat' || app.busy) return;
  if (ev.key === ' ' || ev.key === 'Enter') {
    ev.preventDefault();
    endTurn();
    return;
  }
  const num = Number(ev.key);
  if (num >= 1 && num <= 9) {
    const inst = app.combat.hand[num - 1];
    if (inst) clickCard(inst.uid);
  }
});

document.addEventListener('contextmenu', (ev) => {
  if (app.targeting) {
    ev.preventDefault();
    app.selectedCardUid = null;
    app.targeting = false;
    app.armedPotion = null;
    render();
  }
});

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  document.getElementById('fit').style.transform =
    'translate(-50%, -50%) scale(' + scale + ')';
}
window.addEventListener('resize', fitStage);
fitStage();

// ---------- deterministic screenshot scenes ----------
// ?shot=combat|map|reward|boss&seed=N builds a rich, real mid-run state with
// the game's own systems, so screenshots are honest renders of play.
function shotRun(act, floor) {
  app.rng = makeRng(app.seed);
  app.run = {
    hp: 54, maxHp: 72, gold: 143,
    deck: [
      { id: 'wick_strike', up: true }, { id: 'wick_strike', up: false },
      { id: 'wick_strike', up: false }, { id: 'brass_guard', up: true },
      { id: 'brass_guard', up: false }, { id: 'lantern_flare', up: true },
      { id: 'bell_toll', up: false }, { id: 'oilskin_cloak', up: false },
      { id: 'moth_dust', up: false }, { id: 'double_wick', up: true },
      { id: 'eel_lash', up: false }, { id: 'everbright_wick', up: false },
      { id: 'pocket_moths', up: false }, { id: 'sweeping_oar', up: true },
      { id: 'rusty_harpoon', up: false }, { id: 'deep_breath', up: false },
    ],
    relics: ['everlit_lantern', 'moth_jar', 'salt_boots', 'pocket_bell'],
    potions: ['ember_draught', 'mothwater'],
    act: act, floor: floor, removesUsed: 1,
  };
  app.stats = { battlesWon: 7, elitesWon: 1, goldEarned: 312 };
  app.map = generateMap(app.rng, act);
  app.log = [];
}

function shotCombat(boss) {
  shotRun(boss ? 1 : 0, boss ? 12 : 6);
  if (boss) {
    app.run.hp = 47;
    app.run.maxHp = 84;
    app.run.gold = 86;
    app.run.relics = ['everlit_lantern', 'moth_jar', 'salt_boots', 'pocket_bell', 'tide_pearl', 'glass_eel'];
    app.run.deck.push({ id: 'last_toll', up: false }, { id: 'keepers_oath', up: true },
      { id: 'storm_lantern', up: false }, { id: 'floodgate', up: true });
    app.combatKind = 'boss';
    app.combat = startCombat(app.run, ['drowned_bell', 'choir_jelly'], app.rng, hooks);
    const bell = app.combat.enemies[0];
    bell.hp = 121;
    bell.status.vuln = 2;
    bell.status.poison = 6;
    bell.move = { kind: 'attack', dmg: 26, hits: 1, word: 'THE DROWNING NOTE' };
    const jelly = app.combat.enemies[1];
    jelly.hp = 19;
    jelly.move = { kind: 'debuff', status: 'frail', amt: 1, word: 'SOGGY PSALM' };
    app.combat.hand = [
      makeCardInstance('storm_lantern', false), makeCardInstance('floodgate', true),
      makeCardInstance('lantern_flare', true), makeCardInstance('sweeping_oar', true),
      makeCardInstance('held_breath', false), makeCardInstance('double_wick', true),
    ];
    app.combat.block = 11;
    app.combat.status.str = 2;
    app.combat.powers.oath = 1;
    app.combat.energy = 4;
    app.combat.turn = 5;
    app.log = [
      'The Drowned Bell gathers itself for THE DROWNING NOTE…',
      'You play Lantern Flare+. 💔 Vulnerable!',
      'Poison ticks on the bell: ☠️ 8.',
      'The Choir Jelly hums a soggy psalm.',
    ];
  } else {
    app.combatKind = 'battle';
    app.combat = startCombat(app.run, ['choir_jelly', 'drowned_acolyte', 'lantern_moth'], app.rng, hooks);
    const jelly = app.combat.enemies[0];
    jelly.hp = 24;
    jelly.status.poison = 5;
    jelly.move = { kind: 'attack', dmg: 9, hits: 1, word: 'HYMN STING' };
    const acolyte = app.combat.enemies[1];
    acolyte.hp = 21;
    acolyte.block = 6;
    acolyte.status.vuln = 1;
    acolyte.move = { kind: 'ritual', amt: 1, word: 'CHANT' };
    const moth = app.combat.enemies[2];
    moth.hp = 18;
    moth.status.str = 2;
    moth.move = { kind: 'attack', dmg: 6, hits: 1, word: 'WING BUFFET' };
    app.combat.hand = [
      makeCardInstance('lantern_flare', true), makeCardInstance('bell_toll', false),
      makeCardInstance('oilskin_cloak', false), makeCardInstance('moth_dust', false),
      makeCardInstance('double_wick', true), makeCardInstance('trim_wick', false),
    ];
    app.combat.discardPile = [makeCardInstance('wick_strike', false), makeCardInstance('brass_guard', true),
      makeCardInstance('eel_lash', false), makeCardInstance('deep_breath', false)];
    app.combat.block = 8;
    app.combat.status.str = 1;
    app.combat.energy = 3;
    app.combat.turn = 3;
    app.log = [
      'Turn 3 — the acolyte is chanting. Stop the ritual!',
      'You play Eel Lash. ☠️ Poison!',
      'Choir Jelly takes 5 Poison damage.',
      'Lantern Moth drinks the light: 💪 +2.',
    ];
  }
  app.screen = 'combat';
  app.fxQueue = [];
  app.animQueue = [];
  app.bannerQueue = [];
  render();
  // A few honest floaters from the last exchange, still in the air.
  const positions = app.positions;
  const firstEnemy = app.combat.enemies[0];
  setTimeout(() => {
    ui.spawnFloater(positions[firstEnemy.uid].x - 30, positions[firstEnemy.uid].y - 120, boss ? '24' : '13', '#ffd968', 42);
    ui.spawnFloater(positions.hero.x + 44, positions.hero.y - 118, '🛡️ 8', '#bfe0ff', 28);
    ui.spawnParticles(positions[firstEnemy.uid].x, positions[firstEnemy.uid].y - 40, '#ffc93c', 16);
  }, 320);
}

function shotMap() {
  shotRun(0, 5);
  // Walk a plausible path up the tower so the road travelled shows in gold.
  let node = app.map.rows[0][1];
  for (let step = 0; step < 6 && node; step++) {
    node.done = true;
    app.currentNodeId = node.id;
    app.run.floor = node.floor;
    const nextId = node.next[Math.min(1, node.next.length - 1)];
    node = findNode(app.map, nextId);
  }
  app.screen = 'map';
  render();
}

function shotReward() {
  shotRun(0, 7);
  app.reward = {
    title: '💀 Elite Felled!',
    sub: 'The Gear Husk guarded something worth keeping. Choose a relic:',
    gold: 42,
    potion: 'smoke_vial',
    relicChoices: ['glass_eel', 'second_hand', 'anchor_charm'],
  };
  app.afterReward = 'cardReward';
  app.screen = 'reward';
  render();
}

function shotDraft() {
  shotRun(0, 7);
  app.reward = {
    title: '⚔️ Victory!',
    sub: 'The flood takes the bodies. Add a card to your deck:',
    gold: 21,
    potion: 'tide_tonic',
    cardChoices: [
      makeCardInstance('choir_of_rust', false),
      makeCardInstance('keepers_oath', false),
      makeCardInstance('eel_lash', false),
    ],
  };
  app.afterReward = 'map';
  app.screen = 'reward';
  render();
}

if (shotMode === 'combat') shotCombat(false);
else if (shotMode === 'boss') shotCombat(true);
else if (shotMode === 'map') shotMap();
else if (shotMode === 'reward') shotReward();
else if (shotMode === 'draft') shotDraft();
else render();
