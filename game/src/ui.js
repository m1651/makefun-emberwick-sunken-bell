// Rendering for Emberwick: title, map, combat, reward, shop, rest, event and
// end screens, plus the floating damage numbers and particles. The engine
// (combat.js) and flow (main.js) own the state; this file only draws it and
// forwards clicks back through app.act(...).

import { CARDS, RELICS, POTIONS, STATUS_INFO, cardCost } from './cards.js';
import { intentText } from './enemies.js';
import { NODE_INFO, nodePosition, ACTS } from './map.js';
import { heroArt, enemyArt, cardArt, backgroundArt, eventArt } from './art.js';
import { isMuted } from './audio.js';

const screenEl = () => document.getElementById('screen');
const bgEl = () => document.getElementById('bg');
const topbarEl = () => document.getElementById('topbar');

export function setBackground(act, scene) {
  bgEl().innerHTML = backgroundArt(act, scene);
}

export function cardHtml(inst, keyHint) {
  const def = CARDS[inst.id];
  const cost = cardCost(def, inst.up);
  return '<div class="card rarity-' + def.rarity + ' type-' + def.type + '" data-card-uid="' + inst.uid + '">' +
    '<div class="card-cost">' + cost + '</div>' +
    '<div class="card-inner">' +
    '<div class="card-name">' + def.name + (inst.up ? '+' : '') + '</div>' +
    '<div class="card-art">' + cardArt(def.art, def.type) + '</div>' +
    '<div class="card-type">' + def.type + ' · ' + def.rarity + '</div>' +
    '<div class="card-text">' + def.text(inst.up) + '</div>' +
    '</div>' +
    (keyHint ? '<div class="card-key">' + keyHint + '</div>' : '') +
    '</div>';
}

function statusChips(status) {
  return Object.keys(status).map((kind) => {
    const info = STATUS_INFO[kind];
    if (!info) return '';
    return '<span class="status-chip ' + info.cls + '" data-tip-title="' + info.icon + ' ' + info.label +
      '" data-tip="' + info.text + '">' + info.icon + ' ' + status[kind] + '</span>';
  }).join('');
}

function hpBar(hp, maxHp, block, hero) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return '<div class="hpbar">' +
    (block > 0 ? '<div class="block-badge">🛡️' + block + '</div>' : '') +
    '<div class="hpfill' + (hero ? ' hero' : '') + '" style="width:' + pct + '%"></div>' +
    '<div class="hptext">❤️ ' + Math.max(0, hp) + ' / ' + maxHp + '</div></div>';
}

export function renderTopBar(app) {
  const bar = topbarEl();
  if (!app.run || app.screen === 'title') {
    bar.hidden = true;
    return;
  }
  const run = app.run;
  bar.hidden = false;
  const relics = run.relics.map((id) => {
    const relic = RELICS[id];
    return '<div class="relic-ico" data-tip-title="' + relic.icon + ' ' + relic.name +
      '" data-tip="' + relic.text + '">' + relic.icon + '</div>';
  }).join('');
  const potions = run.potions.map((id, i) => {
    const potion = POTIONS[id];
    const armed = app.armedPotion === i ? ' armed' : '';
    return '<div class="potion-ico' + armed + '" data-potion="' + i + '" data-tip-title="' + potion.icon + ' ' +
      potion.name + '" data-tip="' + potion.text + (app.screen === 'combat' ? ' Click to use.' : '') + '">' +
      potion.icon + '</div>';
  }).join('');
  bar.innerHTML =
    '<div class="tb-item" id="tb-hp"><span class="ico">❤️</span>' + Math.max(0, run.hp) + '/' + run.maxHp + '</div>' +
    '<div class="tb-item" id="tb-gold"><span class="ico">🪙</span>' + run.gold + '</div>' +
    '<div class="tb-item" id="tb-floor">🏮 ' + ACTS[run.act].name.split('—')[0].trim() +
    ' · Floor ' + (run.floor + 1) + '</div>' +
    '<div id="tb-relics">' + relics + '</div>' +
    '<div id="tb-potions">' + potions + '</div>' +
    '<div class="tb-spacer"></div>' +
    '<button class="tb-btn" data-act="show-deck">🃏 Deck (' + run.deck.length + ')</button>' +
    '<button class="tb-btn" data-act="toggle-mute">' + (isMuted() ? '🔇 Sound' : '🔊 Sound') + '</button>';
  bar.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
  bar.querySelectorAll('[data-potion]').forEach((el) => {
    el.addEventListener('click', () => app.act('use-potion', Number(el.getAttribute('data-potion'))));
  });
  bindTooltips(bar);
}

export function bindTooltips(root) {
  const tip = document.getElementById('tooltip');
  root.querySelectorAll('[data-tip]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      tip.innerHTML = '<b>' + el.getAttribute('data-tip-title') + '</b><br>' + el.getAttribute('data-tip');
      tip.hidden = false;
      const stage = document.getElementById('stage').getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const scale = stage.width / 1280;
      let x = (rect.left - stage.left) / scale - 110;
      let y = (rect.bottom - stage.top) / scale + 10;
      x = Math.max(8, Math.min(1280 - 292, x));
      if (y > 640) y = (rect.top - stage.top) / scale - 130;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    });
    el.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
}

// ---------------- title ----------------
export function renderTitle(app) {
  setBackground(0, 'title');
  const best = app.bestRun;
  screenEl().innerHTML =
    '<div id="title-wrap">' +
    '<div id="title-name">EMBERWICK</div>' +
    '<div id="title-sub">— THE SUNKEN BELL —</div>' +
    '<div id="title-lore">The clocktower drowned a hundred years ago, and its great bell still tolls ' +
    'beneath the flood. You are <b>Wren</b>, the last lantern-keeper. Descend two flooded acts, ' +
    'build a deck from what the water gives up, and silence the bell — or join the choir.</div>' +
    '<div id="title-how">' +
    '<div class="how-chip panel"><b>🃏 Build your deck</b>Win battles, draft 1 of 3 cards, find relics, ' +
    'upgrade at rest fires, prune weak cards at shops.</div>' +
    '<div class="how-chip panel"><b>⚔️ Read the intents</b>Every enemy shows its next move above its head. ' +
    'Block the big toll, race the ritual, poison the shell.</div>' +
    '<div class="how-chip panel"><b>🗺️ Choose your road</b>Branching rooms: elites for relics, mysteries ' +
    'for gambles, rest fires before each boss.</div>' +
    '</div>' +
    '<button class="big-btn" id="title-start">🏮 Begin the Descent</button>' +
    '<div id="title-foot">Mouse + keyboard · number keys play cards · Space ends turn · seed ' + app.seed +
    (best ? ' · best run: ' + best : '') + '</div>' +
    '</div>';
  document.getElementById('title-start').addEventListener('click', () => app.act('start-run'));
}

// ---------------- map ----------------
export function renderMap(app) {
  setBackground(app.run.act, 'map');
  const map = app.map;
  const reachable = app.reachableIds();
  let edges = '';
  for (const row of map.rows) {
    for (const node of row) {
      const from = nodePosition(map, node);
      for (const nextId of node.next) {
        const target = map.rows.flat().find((n) => n.id === nextId);
        const to = nodePosition(map, target);
        const travelled = node.done && target.done;
        const open = reachable.has(nextId) && (app.currentNodeId === node.id || !app.currentNodeId);
        edges += '<path d="M' + from.x + ' ' + from.y + ' Q' + ((from.x + to.x) / 2) + ' ' +
          ((from.y + to.y) / 2) + ' ' + to.x + ' ' + to.y + '" fill="none" stroke="' +
          (travelled ? '#ffd968' : open ? 'rgba(255,217,104,.75)' : 'rgba(191,227,224,.34)') +
          '" stroke-width="' + (travelled || open ? 4.5 : 3) + '" stroke-dasharray="' +
          (travelled ? '0' : '7 8') + '" stroke-linecap="round"/>';
      }
    }
  }
  let nodes = '';
  for (const row of map.rows) {
    for (const node of row) {
      const pos = nodePosition(map, node);
      const info = NODE_INFO[node.type];
      const classes = ['map-node'];
      if (node.type === 'boss') classes.push('boss');
      if (node.done) classes.push('done');
      if (app.currentNodeId === node.id) classes.push('current');
      if (reachable.has(node.id)) classes.push('reachable');
      else if (!node.done && app.currentNodeId !== node.id) classes.push('dim');
      const label = node.type === 'boss' ? ACTS[app.run.act].bossName : info.label;
      nodes += '<div class="' + classes.join(' ') + '" data-node="' + node.id +
        '" style="left:' + pos.x + 'px;top:' + pos.y + 'px">' + info.icon +
        (node.type === 'battle' ? '' : '<div class="node-label">' + label + '</div>') + '</div>';
    }
  }
  screenEl().innerHTML =
    '<div id="map-wrap">' +
    '<svg id="map-svg" viewBox="0 0 1280 746" preserveAspectRatio="none">' + edges + '</svg>' +
    nodes +
    '<div id="map-head"><div class="screen-title" style="font-size:34px">' + ACTS[app.run.act].name + '</div>' +
    '<div class="screen-sub">' + (app.currentNodeId
      ? 'The water rises behind you. Choose the next room.'
      : 'Choose your first room, keeper.') + '</div></div>' +
    '<div id="map-legend" class="panel"><b>The road down</b><br>⚔️ Battle · 💀 Elite (relic)<br>' +
    '🔥 Rest · 🛒 Shop<br>❓ Mystery · 🎁 Treasure<br>🔔 ' + ACTS[app.run.act].bossName + '</div>' +
    '</div>';
  screenEl().querySelectorAll('.map-node.reachable').forEach((el) => {
    el.addEventListener('click', () => app.act('enter-node', el.getAttribute('data-node')));
  });
}

// ---------------- combat ----------------
export function enemyCenters(count, hasBoss) {
  if (hasBoss && count === 1) return [905];
  if (count === 1) return [905];
  if (count === 2) return [745, 1045];
  if (count === 3) return [655, 890, 1125];
  return [600, 790, 980, 1150];
}

export function renderCombat(app) {
  setBackground(app.run.act, 'combat');
  const S = app.combat;
  const run = app.run;
  const alive = S.enemies.filter((e) => e.hp > 0);
  const centers = enemyCenters(S.enemies.length, S.enemies.some((e) => e.boss));
  app.positions = { hero: { x: 205, y: 300 } };
  let enemiesHtml = '';
  S.enemies.forEach((enemy, i) => {
    const cx = centers[i] || 905;
    const width = enemy.boss ? 310 : 232;
    const top = enemy.boss ? 118 : 158;
    app.positions[enemy.uid] = { x: cx, y: top + 130 };
    const intent = intentText(enemy.move, enemy);
    const targetable = app.targeting && enemy.hp > 0 ? ' targetable' : '';
    const dead = enemy.hp <= 0 ? ' dead' : '';
    enemiesHtml += '<div class="combatant' + (enemy.boss ? ' boss' : '') + targetable + dead +
      '" data-enemy="' + enemy.uid + '" style="left:' + (cx - width / 2) + 'px;top:' + top +
      'px;width:' + width + 'px">' +
      (enemy.hp > 0
        ? '<div class="intent ' + intent.cls + '"><span>' + intent.icon + ' ' + intent.label +
          '</span><span class="intent-word">' + (intent.word || '') + '</span></div>'
        : '') +
      '<div class="art bob" style="animation-delay:' + (i * 0.55) + 's">' + enemyArt(enemy.art) + '</div>' +
      '<div class="cname">' + enemy.name + (enemy.elite ? ' 💀' : '') + '</div>' +
      hpBar(enemy.hp, enemy.maxHp, enemy.block, false) +
      '<div class="status-row">' + statusChips(enemy.status) + '</div>' +
      '</div>';
  });

  const selected = app.selectedCardUid;
  const handHtml = S.hand.map((inst, i) => {
    const def = CARDS[inst.id];
    const mid = (S.hand.length - 1) / 2;
    const rotate = (i - mid) * 2.7;
    const lift = Math.abs(i - mid) * 5;
    const unplayable = S.energy < cardCost(def, inst.up) || S.over;
    let html = cardHtml(inst, i < 9 ? String(i + 1) : '');
    html = html.replace('class="card ', 'class="card ' + (unplayable ? 'unplayable ' : '') +
      (selected === inst.uid ? 'selected ' : ''));
    return '<div style="transform:rotate(' + rotate + 'deg) translateY(' + lift + 'px)">' + html + '</div>';
  }).join('');

  const logHtml = app.log.slice(0, 6).map((line) => '<div>' + line + '</div>').join('');
  const powerChips = [];
  if (S.powers.oath) powerChips.push('⚡ Keeper’s Oath +' + S.powers.oath);
  if (S.powers.brassHeart) powerChips.push('💛 Brass Heart');
  if (S.powers.mothCourt) powerChips.push('🦋 Moth Court');
  if (S.powers.ledger) powerChips.push('📖 Tide Ledger');

  screenEl().innerHTML =
    '<div id="combat-wrap">' +
    '<div id="combat-log">' + logHtml + '</div>' +
    (app.targeting ? '<div id="target-hint">🎯 Choose a target — click an enemy (right-click to cancel)</div>' : '') +
    '<div id="turn-banner"></div>' +
    '<div class="combatant" data-enemy="hero" style="left:90px;top:172px;width:232px">' +
    '<div class="art bob">' + heroArt() + '</div>' +
    '<div class="cname">Wren, Lantern-Keeper</div>' +
    hpBar(run.hp, run.maxHp, S.block, true) +
    '<div class="status-row">' + statusChips(S.status) +
    powerChips.map((p) => '<span class="status-chip st-ritual">' + p + '</span>').join('') + '</div>' +
    '</div>' +
    enemiesHtml +
    '<div id="energy-orb"><div class="e-num">' + S.energy + '/' + S.maxEnergy + '</div>' +
    '<div class="e-lab">ENERGY</div></div>' +
    '<div class="pile" id="draw-pile" data-act="show-draw"><div class="pile-ico">🃏</div>' +
    '<div class="pile-num">' + S.drawPile.length + '</div><div class="pile-lab">DRAW PILE</div></div>' +
    '<div class="pile" id="discard-pile" data-act="show-discard"><div class="pile-ico">🗑️</div>' +
    '<div class="pile-num">' + S.discardPile.length + '</div><div class="pile-lab">DISCARD</div></div>' +
    '<div id="exhaust-count">✨ Exhausted: ' + S.exhaustPile.length + '</div>' +
    '<button class="big-btn" id="end-turn" data-act="end-turn">End Turn<small>SPACE · ' +
    alive.length + ' foe' + (alive.length === 1 ? '' : 's') + ' remain</small></button>' +
    '<div id="hand">' + handHtml + '</div>' +
    '</div>';

  screenEl().querySelectorAll('#hand .card').forEach((el) => {
    el.addEventListener('click', () => app.act('click-card', Number(el.getAttribute('data-card-uid'))));
  });
  screenEl().querySelectorAll('.combatant[data-enemy]').forEach((el) => {
    el.addEventListener('click', () => {
      const uid = el.getAttribute('data-enemy');
      if (uid !== 'hero') app.act('click-enemy', Number(uid));
    });
  });
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
  bindTooltips(screenEl());
}

// ---------------- reward ----------------
export function renderReward(app) {
  setBackground(app.run.act, 'reward');
  const reward = app.reward;
  const loot = [];
  if (reward.gold) loot.push('<div class="loot-chip panel">🪙 +' + reward.gold + ' Gold</div>');
  if (reward.potion) loot.push('<div class="loot-chip panel">' + POTIONS[reward.potion].icon + ' ' +
    POTIONS[reward.potion].name + '</div>');
  if (reward.healed) loot.push('<div class="loot-chip panel">💚 Healed ' + reward.healed + ' HP</div>');
  let body = '';
  if (reward.relicChoices) {
    body = '<div class="screen-sub" style="margin-top:16px;font-size:20px">Choose a relic:</div>' +
      '<div class="card-row">' + reward.relicChoices.map((id) => {
        const relic = RELICS[id];
        return '<div class="relic-offer panel" data-relic="' + id + '"><div class="choice-ico">' + relic.icon +
          '</div><h3>' + relic.name + '</h3><p>' + relic.text + '</p></div>';
      }).join('') + '</div>';
  } else if (reward.cardChoices) {
    body = '<div class="screen-sub" style="margin-top:14px;font-size:20px">Add a card to your deck:</div>' +
      '<div class="card-row">' + reward.cardChoices.map((inst) => cardHtml(inst)).join('') + '</div>' +
      '<button class="ghost-btn" data-act="skip-card" style="margin-top:26px">Skip — keep the deck lean</button>';
  }
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:26px">' + reward.title + '</div>' +
    '<div class="screen-sub">' + reward.sub + '</div>' +
    '<div class="reward-loot">' + loot.join('') + '</div>' +
    body +
    '</div>';
  screenEl().querySelectorAll('.card-row .card').forEach((el) => {
    el.addEventListener('click', () => app.act('take-card', Number(el.getAttribute('data-card-uid'))));
  });
  screenEl().querySelectorAll('[data-relic]').forEach((el) => {
    el.addEventListener('click', () => app.act('take-relic', el.getAttribute('data-relic')));
  });
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
}

// ---------------- shop ----------------
export function renderShop(app) {
  setBackground(app.run.act, 'shop');
  const shop = app.shop;
  const itemHtml = (inner, price, sold, actName, arg) =>
    '<div class="shop-item' + (sold ? ' sold' : '') + (app.run.gold < price && !sold ? ' cant' : '') + '">' +
    inner + '<div class="shop-price">' + (sold ? 'SOLD' : '🪙 ' + price) + '</div></div>';
  const cards = shop.cards.map((item, i) =>
    '<div data-shop-card="' + i + '">' + itemHtml(cardHtml(item.inst), item.price, item.sold) + '</div>').join('');
  const relics = shop.relics.map((item, i) => {
    const relic = RELICS[item.id];
    const inner = '<div class="relic-offer panel"><div class="choice-ico">' + relic.icon + '</div><h3>' +
      relic.name + '</h3><p>' + relic.text + '</p></div>';
    return '<div data-shop-relic="' + i + '">' + itemHtml(inner, item.price, item.sold) + '</div>';
  }).join('');
  const potion = shop.potion
    ? '<div data-shop-potion="1">' + itemHtml(
        '<div class="relic-offer panel"><div class="choice-ico">' + POTIONS[shop.potion.id].icon + '</div><h3>' +
        POTIONS[shop.potion.id].name + '</h3><p>' + POTIONS[shop.potion.id].text + '</p></div>',
        shop.potion.price, shop.potion.sold) + '</div>'
    : '';
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:18px;font-size:36px">🛒 The Drowned Pedlar</div>' +
    '<div class="screen-sub">“Everything the flood gave up, keeper. No refunds from the deep.” &nbsp;·&nbsp; 🪙 ' +
    app.run.gold + ' gold</div>' +
    '<div class="shop-grid">' + cards + relics + potion + '</div>' +
    '<div class="choice-row" style="margin-top:24px">' +
    '<button class="ghost-btn" data-act="shop-remove">✂️ Remove a card — 🪙 ' + shop.removePrice + '</button>' +
    '<button class="big-btn" data-act="leave-room" style="font-size:19px;padding:11px 30px">Leave the shop →</button>' +
    '</div></div>';
  screenEl().querySelectorAll('[data-shop-card]').forEach((el) => {
    el.addEventListener('click', () => app.act('buy-card', Number(el.getAttribute('data-shop-card'))));
  });
  screenEl().querySelectorAll('[data-shop-relic]').forEach((el) => {
    el.addEventListener('click', () => app.act('buy-relic', Number(el.getAttribute('data-shop-relic'))));
  });
  screenEl().querySelectorAll('[data-shop-potion]').forEach((el) => {
    el.addEventListener('click', () => app.act('buy-potion'));
  });
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
}

// ---------------- rest / event / treasure ----------------
export function renderRest(app) {
  setBackground(app.run.act, 'rest');
  const healAmt = app.restHealAmount();
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:40px">🔥 A Dry Landing</div>' +
    '<div class="screen-sub">A brazier still burns above the waterline. The bell sounds far away, for once.</div>' +
    '<div class="event-art">' + eventArt('shrine') + '</div>' +
    '<div class="choice-row">' +
    '<div class="choice-card panel" data-act="rest-heal"><div class="choice-ico">💚</div><h3>Rest</h3>' +
    '<p>Heal <b>' + healAmt + ' HP</b> (30% of max' + (app.run.relics.includes('anchor_charm') ? ' + Anchor Charm' : '') +
    ').<br>Currently ❤️ ' + app.run.hp + '/' + app.run.maxHp + '</p></div>' +
    '<div class="choice-card panel" data-act="rest-upgrade"><div class="choice-ico">🔨</div><h3>Forge</h3>' +
    '<p>Upgrade a card in your deck forever — bigger numbers, sometimes cheaper.' +
    (app.run.relics.includes('anchor_charm') ? '<br>Anchor Charm also heals 8 HP.' : '') + '</p></div>' +
    '</div></div>';
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
}

export function renderEvent(app) {
  setBackground(app.run.act, 'event');
  const event = app.event;
  const choices = event.choices.map((choice, i) =>
    '<div class="choice-card panel" data-choice="' + i + '" style="width:340px"><h3 style="font-size:20px">' +
    choice.label + '</h3><p>' + choice.detail + '</p></div>').join('');
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:24px;font-size:38px">' + event.title + '</div>' +
    '<div class="event-art">' + eventArt(event.art) + '</div>' +
    '<div class="event-text">' + event.text + '</div>' +
    '<div class="choice-row" style="margin-top:22px">' + choices + '</div>' +
    '</div>';
  screenEl().querySelectorAll('[data-choice]').forEach((el) => {
    el.addEventListener('click', () => app.act('event-choice', Number(el.getAttribute('data-choice'))));
  });
}

export function renderMessage(app) {
  setBackground(app.run.act, 'event');
  const msg = app.message;
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:70px">' + msg.title + '</div>' +
    '<div class="event-art">' + eventArt(msg.art || 'shrine') + '</div>' +
    '<div class="event-text">' + msg.text + '</div>' +
    '<button class="big-btn" data-act="leave-room" style="margin-top:30px">Continue →</button>' +
    '</div>';
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
}

// ---------------- end screens ----------------
export function renderEnd(app) {
  setBackground(app.run.act, 'end');
  const run = app.run;
  const stats = app.stats;
  const won = app.screen === 'victory';
  screenEl().innerHTML =
    '<div class="center-col">' +
    '<div class="screen-title" style="margin-top:56px;font-size:58px">' +
    (won ? '🔔 THE BELL IS SILENT' : '🌊 THE WATER TAKES YOU') + '</div>' +
    '<div class="screen-sub" style="font-size:19px;max-width:760px">' +
    (won
      ? 'Dawn comes up grey over the flood. Somewhere below, a great bronze heart stops tolling — and Wren rows home by lantern-light, deck heavy with everything the deep gave up.'
      : 'The lantern gutters, the cards drift apart on black water, and somewhere below a bell tolls once more. The tower keeps what it catches.') +
    '</div>' +
    '<div class="end-stats panel">' +
    '<div>Act reached <b>' + (run.act + 1) + ' · Floor ' + (run.floor + 1) + '</b></div>' +
    '<div>Battles won <b>' + stats.battlesWon + '</b></div>' +
    '<div>Elites &amp; bosses felled <b>' + stats.elitesWon + '</b></div>' +
    '<div>Cards in deck <b>' + run.deck.length + '</b></div>' +
    '<div>Relics carried <b>' + run.relics.length + '</b></div>' +
    '<div>Gold gathered <b>🪙 ' + stats.goldEarned + '</b></div>' +
    '<div>Run seed <b>' + app.seed + '</b></div>' +
    '</div>' +
    '<button class="big-btn" data-act="restart" style="margin-top:32px">🏮 Descend Again</button>' +
    '</div>';
  screenEl().querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', () => app.act(el.getAttribute('data-act')));
  });
}

// ---------------- overlay: deck / pile viewer / card picker ----------------
export function showCardOverlay(app, title, instances, onPick, note) {
  const overlay = document.getElementById('overlay');
  overlay.hidden = false;
  const sorted = instances.slice().sort((a, b) => {
    const da = CARDS[a.id];
    const db = CARDS[b.id];
    return da.type.localeCompare(db.type) || da.name.localeCompare(db.name);
  });
  overlay.innerHTML =
    '<div class="screen-title" style="font-size:34px">' + title + '</div>' +
    (note ? '<div class="screen-sub">' + note + '</div>' : '') +
    '<div class="deck-grid">' + sorted.map((inst) => cardHtml(inst)).join('') + '</div>' +
    '<button class="ghost-btn" id="overlay-close">Close (Esc)</button>';
  overlay.querySelectorAll('.card').forEach((el) => {
    el.addEventListener('click', () => {
      if (onPick) onPick(Number(el.getAttribute('data-card-uid')));
    });
  });
  document.getElementById('overlay-close').addEventListener('click', () => hideOverlay());
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay && !onPick) hideOverlay();
  });
}

export function hideOverlay() {
  const overlay = document.getElementById('overlay');
  overlay.hidden = true;
  overlay.innerHTML = '';
}

export function overlayOpen() {
  return !document.getElementById('overlay').hidden;
}

// ---------------- effects: floaters, particles, banner, shake ----------------
function fxLayer() {
  let layer = document.getElementById('fx-layer');
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'fx-layer';
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:45;overflow:hidden';
    document.getElementById('stage').appendChild(layer);
  }
  return layer;
}

export function spawnFloater(x, y, text, color, size) {
  const el = document.createElement('div');
  el.className = 'floater';
  el.textContent = text;
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.color = color;
  el.style.fontSize = (size || 32) + 'px';
  fxLayer().appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

export function spawnParticles(x, y, color, count) {
  const layer = fxLayer();
  for (let i = 0; i < (count || 14); i++) {
    const el = document.createElement('div');
    el.className = 'particle';
    const size = 4 + Math.random() * 7;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.background = color;
    layer.appendChild(el);
    const angle = Math.random() * Math.PI * 2;
    const dist = 46 + Math.random() * 110;
    el.animate([
      { transform: 'translate(-50%,-50%)', opacity: 1 },
      { transform: 'translate(' + (Math.cos(angle) * dist - size / 2) + 'px,' +
          (Math.sin(angle) * dist - 34) + 'px)', opacity: 0 },
    ], { duration: 620 + Math.random() * 420, easing: 'cubic-bezier(.17,.67,.35,1)' })
      .onfinish = () => el.remove();
  }
}

export function showBanner(text) {
  const banner = document.getElementById('turn-banner');
  if (!banner) return;
  banner.textContent = text;
  banner.classList.remove('show');
  void banner.offsetWidth;
  banner.classList.add('show');
}

export function animateCombatant(uid, cls) {
  const el = screenEl().querySelector('[data-enemy="' + uid + '"]');
  if (!el) return;
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 480);
}

export function shakeStage() {
  const stage = document.getElementById('stage');
  stage.classList.remove('shake');
  void stage.offsetWidth;
  stage.classList.add('shake');
  setTimeout(() => stage.classList.remove('shake'), 420);
}
