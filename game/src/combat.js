// The combat engine of Emberwick: turns, energy, piles, statuses and enemy
// intents. It mutates plain state objects and reports everything that
// happened through hooks, so ui.js can float damage numbers, shake the
// screen and play sounds without the engine knowing about the DOM.

import { CARDS, cardCost } from './cards.js';
import { ENEMIES } from './enemies.js';
import { rngInt, shuffle } from './rng.js';

let uidCounter = 1;
export function nextUid() {
  return uidCounter++;
}

export function makeCardInstance(id, up) {
  return { uid: nextUid(), id: id, up: !!up };
}

export function spawnEnemy(defId, rng, actIndex) {
  const def = ENEMIES[defId];
  const bonus = actIndex === 1 && !def.boss ? 8 : 0;
  const hp = rngInt(rng, def.hp[0], def.hp[1]) + bonus;
  const enemy = {
    uid: nextUid(),
    defId: defId,
    name: def.name,
    art: def.art,
    hp: hp,
    maxHp: hp,
    block: 0,
    status: {},
    scale: def.scale || 1,
    boss: !!def.boss,
    elite: !!def.elite,
    moveIdx: rngInt(rng, 0, def.pattern.length - 1),
    move: null,
  };
  enemy.move = def.moves[def.pattern[enemy.moveIdx]];
  return enemy;
}

export function startCombat(run, enemyIds, rng, hooks) {
  const S = {
    enemies: enemyIds.map((id) => spawnEnemy(id, rng, run.act)),
    hand: [],
    drawPile: shuffle(rng, run.deck.map((c) => makeCardInstance(c.id, c.up))),
    discardPile: [],
    exhaustPile: [],
    energy: 3,
    maxEnergy: 3,
    block: 0,
    status: {},
    powers: {},
    turn: 0,
    over: false,
    won: false,
    firstAttackUsed: false,
    rng: rng,
  };
  if (run.relics.includes('moth_jar')) {
    for (const enemy of S.enemies) addStatus(enemy, 'poison', 3);
    hooks.log('The moth in the jar escapes — 3 Poison to all!');
  }
  if (run.relics.includes('rustproof_gloves')) {
    S.status.str = 1;
    hooks.log('Rustproof Gloves: +1 Strength.');
  }
  beginPlayerTurn(run, S, hooks, true);
  return S;
}

export function addStatus(target, kind, amt) {
  if (!target || target.hp <= 0) return;
  target.status[kind] = (target.status[kind] || 0) + amt;
  if (target.status[kind] <= 0) delete target.status[kind];
}

function decayStatuses(status) {
  for (const kind of ['vuln', 'weak', 'frail']) {
    if (status[kind]) {
      status[kind] -= 1;
      if (status[kind] <= 0) delete status[kind];
    }
  }
}

export function drawCards(S, count, hooks) {
  for (let i = 0; i < count; i++) {
    if (S.hand.length >= 10) return;
    if (S.drawPile.length === 0) {
      if (S.discardPile.length === 0) return;
      S.drawPile = shuffle(S.rng, S.discardPile);
      S.discardPile = [];
      hooks.log('Discard pile shuffled into the draw pile.');
    }
    S.hand.push(S.drawPile.pop());
    hooks.sfx('draw');
  }
}

export function beginPlayerTurn(run, S, hooks, firstTurn) {
  S.turn += 1;
  // Poison ticks on enemies as your turn begins, through Block.
  for (const enemy of S.enemies) {
    if (enemy.hp > 0 && enemy.status.poison) {
      const tick = enemy.status.poison + (run.relics.includes('glass_eel') ? 2 : 0);
      enemy.hp -= tick;
      hooks.floater(enemy.uid, '☠️ ' + tick, '#9fe08a', 30);
      hooks.log(enemy.name + ' takes ' + tick + ' Poison damage.');
      enemy.status.poison -= 1;
      if (enemy.status.poison <= 0) delete enemy.status.poison;
      if (enemy.hp <= 0) hooks.enemyDied(enemy);
    }
  }
  if (checkCombatEnd(run, S, hooks)) return;
  if (S.status.regen) {
    healPlayer(run, S.status.regen, hooks);
    S.status.regen -= 1;
    if (S.status.regen <= 0) delete S.status.regen;
  }
  S.block = 0;
  S.energy = S.maxEnergy + (S.powers.oath || 0);
  if (S.powers.brassHeart) gainBlock(run, S, S.powers.brassHeart, hooks, true);
  if (run.relics.includes('pocket_bell')) gainBlock(run, S, 3, hooks, true);
  if (S.powers.mothCourt) {
    for (const enemy of S.enemies) if (enemy.hp > 0) addStatus(enemy, 'poison', S.powers.mothCourt);
    hooks.log('The Moth Court dusts every enemy with Poison.');
  }
  let draw = 5 + (S.powers.ledger || 0) + (run.relics.includes('second_hand') ? 1 : 0);
  if (firstTurn && run.relics.includes('everlit_lantern')) draw += 2;
  drawCards(S, draw, hooks);
  hooks.banner(firstTurn ? 'YOUR TURN' : 'TURN ' + S.turn);
}

export function gainBlock(run, S, amt, hooks, quiet) {
  let total = amt;
  if (S.status.frail) total = Math.floor(total * 0.75);
  S.block += total;
  if (!quiet) {
    hooks.floater('hero', '🛡️ ' + total, '#bfe0ff', 30);
    hooks.sfx('block');
  }
  return total;
}

export function healPlayer(run, amt, hooks) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amt);
  if (run.hp > before) {
    hooks.floater('hero', '💚 +' + (run.hp - before), '#9fe08a', 30);
    hooks.sfx('heal');
  }
}

// Attack damage from the player to one enemy, with Strength / Weak /
// Vulnerable / Block / Thorns all applied. Returns HP damage dealt.
export function playerAttack(run, S, enemy, base, hooks) {
  if (!enemy || enemy.hp <= 0) return 0;
  let dmg = base + (S.status.str || 0);
  if (!S.firstAttackUsed && run.relics.includes('salt_boots')) {
    dmg += 5;
    hooks.log('Salt-Stained Boots: +5 damage!');
  }
  S.firstAttackUsed = true;
  if (S.status.weak) dmg = Math.floor(dmg * 0.75);
  if (enemy.status.vuln) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const hpDmg = dmg - blocked;
  enemy.hp -= hpDmg;
  hooks.hitAnim(enemy.uid);
  if (hpDmg > 0) hooks.floater(enemy.uid, String(hpDmg), hpDmg >= 18 ? '#ffd968' : '#ffffff', hpDmg >= 18 ? 46 : 36);
  else hooks.floater(enemy.uid, 'Blocked', '#bfe0ff', 24);
  if (enemy.status.thorns && hpDmg > 0) damagePlayer(run, S, enemy.status.thorns, hooks, true);
  if (enemy.hp <= 0) hooks.enemyDied(enemy);
  return hpDmg;
}

// Direct damage to the player (enemy attacks, thorns). Block absorbs first.
export function damagePlayer(run, S, amt, hooks, piercing) {
  let dmg = amt;
  if (!piercing && S.block > 0) {
    const blocked = Math.min(S.block, dmg);
    S.block -= blocked;
    dmg -= blocked;
    if (blocked > 0) hooks.floater('hero', '🛡️ ' + blocked, '#bfe0ff', 26);
  }
  if (dmg > 0) {
    run.hp -= dmg;
    hooks.floater('hero', String(dmg), '#ff9d8a', dmg >= 15 ? 44 : 34);
    hooks.hitAnim('hero');
    hooks.sfx('hurt');
    if (dmg >= 12) hooks.shake();
  }
  return dmg;
}

function makeContext(run, S, hooks) {
  const alive = () => S.enemies.filter((e) => e.hp > 0);
  return {
    state: S,
    dmg: (target, amt) => { hooks.lunge('hero'); hooks.sfx(amt >= 16 ? 'bigAttack' : 'attack'); playerAttack(run, S, target, amt, hooks); },
    dmgTimes: (target, amt, times) => {
      hooks.lunge('hero');
      for (let i = 0; i < times; i++) {
        if (target && target.hp > 0) { hooks.sfx('attack'); playerAttack(run, S, target, amt, hooks); }
      }
    },
    dmgAll: (amt) => {
      hooks.lunge('hero');
      hooks.sfx(amt >= 16 ? 'bigAttack' : 'attack');
      for (const enemy of alive()) playerAttack(run, S, enemy, amt, hooks);
      if (amt >= 14) hooks.shake();
    },
    block: (amt) => gainBlock(run, S, amt, hooks),
    status: (target, kind, amt) => {
      addStatus(target, kind, amt);
      hooks.floater(target.uid, statusFloater(kind, amt), '#dcbfff', 25);
      hooks.sfx(kind === 'poison' ? 'poison' : 'debuff');
    },
    statusAll: (kind, amt) => {
      for (const enemy of alive()) addStatus(enemy, kind, amt);
      hooks.sfx(kind === 'poison' ? 'poison' : 'debuff');
    },
    self: (kind, amt) => {
      addStatus({ hp: 1, status: S.status }, kind, amt);
      hooks.floater('hero', statusFloater(kind, amt), '#ffe9a8', 25);
      hooks.sfx('buff');
    },
    power: (kind, amt) => {
      S.powers[kind] = (S.powers[kind] || 0) + amt;
      hooks.sfx('buff');
      hooks.log('Power in play: ' + kind + '.');
    },
    draw: (amt) => drawCards(S, amt, hooks),
    energy: (amt) => { S.energy += amt; hooks.floater('hero', '⚡ +' + amt, '#ffd968', 28); },
    heal: (amt) => healPlayer(run, amt, hooks),
  };
}

function statusFloater(kind, amt) {
  const icons = { vuln: '💔', weak: '🌀', poison: '☠️', str: '💪', thorns: '🌵', frail: '🍂' };
  return (icons[kind] || '✦') + ' ' + amt;
}

export function canPlay(S, inst) {
  const def = CARDS[inst.id];
  return !S.over && S.energy >= cardCost(def, inst.up);
}

export function playCard(run, S, inst, targetUid, hooks) {
  const def = CARDS[inst.id];
  if (!canPlay(S, inst)) return false;
  const handIndex = S.hand.indexOf(inst);
  if (handIndex < 0) return false;
  let target = null;
  if (def.target === 'enemy') {
    target = S.enemies.find((e) => e.uid === targetUid && e.hp > 0) || null;
    if (!target) return false;
  }
  S.energy -= cardCost(def, inst.up);
  S.hand.splice(handIndex, 1);
  hooks.sfx('cardPlay');
  hooks.log('You play ' + def.name + (inst.up ? '+' : '') + '.');
  def.run(makeContext(run, S, hooks), target, inst.up);
  if (def.type === 'power' || def.exhaust) S.exhaustPile.push(inst);
  else S.discardPile.push(inst);
  checkCombatEnd(run, S, hooks);
  return true;
}

export function usePotion(run, S, potionId, targetUid, hooks) {
  const C = makeContext(run, S, hooks);
  if (potionId === 'ember_draught') {
    const target = S.enemies.find((e) => e.uid === targetUid && e.hp > 0);
    if (!target) return false;
    target.hp -= 20;
    hooks.floater(target.uid, '20', '#ffd968', 42);
    hooks.hitAnim(target.uid);
    hooks.sfx('bigAttack');
    if (target.hp <= 0) hooks.enemyDied(target);
  } else if (potionId === 'tide_tonic') {
    healPlayer(run, 16, hooks);
  } else if (potionId === 'smoke_vial') {
    gainBlock(run, S, 14, hooks);
  } else if (potionId === 'mothwater') {
    drawCards(S, 3, hooks);
    S.energy += 1;
  } else {
    return false;
  }
  hooks.sfx('potion');
  checkCombatEnd(run, S, hooks);
  return true;
}

export function checkCombatEnd(run, S, hooks) {
  if (S.over) return true;
  if (run.hp <= 0) {
    S.over = true;
    S.won = false;
    hooks.combatEnded(false);
    return true;
  }
  if (S.enemies.every((e) => e.hp <= 0)) {
    S.over = true;
    S.won = true;
    hooks.combatEnded(true);
    return true;
  }
  return false;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Enemy phase: each living enemy performs the intent it showed, then picks
// its next one. Sequential with pauses so the player can follow the hits.
export async function enemyTurn(run, S, hooks) {
  S.discardPile.push(...S.hand);
  S.hand = [];
  decayStatuses(S.status);
  hooks.banner('ENEMY TURN');
  hooks.render();
  await sleep(620);
  for (const enemy of S.enemies.slice()) {
    if (S.over) return;
    if (enemy.hp <= 0) continue;
    if (enemy.status.regen) {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.status.regen);
      hooks.floater(enemy.uid, '🌿 ' + enemy.status.regen, '#9fe08a', 26);
      enemy.status.regen -= 1;
      if (enemy.status.regen <= 0) delete enemy.status.regen;
    }
    enemy.block = 0;
    const move = enemy.move;
    hooks.log(enemy.name + ': ' + (move.word || move.kind) + '.');
    await performMove(run, S, enemy, move, hooks);
    if (enemy.status.ritual && enemy.hp > 0) {
      addStatus(enemy, 'str', enemy.status.ritual);
      hooks.floater(enemy.uid, '💪 +' + enemy.status.ritual, '#ffb03c', 26);
    }
    decayStatuses(enemy.status);
    advanceIntent(enemy);
    hooks.render();
    if (checkCombatEnd(run, S, hooks)) return;
    await sleep(430);
  }
  if (!S.over) beginPlayerTurn(run, S, hooks, false);
  hooks.render();
}

async function performMove(run, S, enemy, move, hooks) {
  const str = enemy.status.str || 0;
  const weakened = enemy.status.weak ? 0.75 : 1;
  const hitOnce = (base) => {
    let dmg = Math.floor((base + str) * weakened);
    if (S.status.vuln) dmg = Math.floor(dmg * 1.5);
    hooks.lunge(enemy.uid);
    hooks.sfx(dmg >= 15 ? 'bigAttack' : 'attack');
    const dealt = damagePlayer(run, S, dmg, hooks, false);
    if (dealt > 0 && S.status.thorns) {
      enemy.hp -= S.status.thorns;
      hooks.floater(enemy.uid, '🌵 ' + S.status.thorns, '#c9e88a', 25);
      if (enemy.hp <= 0) hooks.enemyDied(enemy);
    }
  };
  switch (move.kind) {
    case 'attack':
      for (let i = 0; i < move.hits; i++) {
        hitOnce(move.dmg);
        hooks.render();
        if (i < move.hits - 1) await sleep(300);
        if (run.hp <= 0) return;
      }
      break;
    case 'attackDebuff':
      hitOnce(move.dmg);
      addStatus({ hp: 1, status: S.status }, move.status, move.amt);
      hooks.floater('hero', statusFloater(move.status, move.amt), '#c9ffb0', 26);
      hooks.sfx('debuff');
      break;
    case 'block':
      enemy.block += move.amt;
      hooks.floater(enemy.uid, '🛡️ ' + move.amt, '#bfe0ff', 28);
      hooks.sfx('block');
      break;
    case 'buff':
      addStatus(enemy, 'str', move.str);
      hooks.floater(enemy.uid, '💪 +' + move.str, '#ffb03c', 28);
      hooks.sfx('buff');
      break;
    case 'ritual':
      addStatus(enemy, 'ritual', move.amt);
      hooks.floater(enemy.uid, '🕯️ Ritual ' + move.amt, '#dcbfff', 26);
      hooks.sfx('buff');
      break;
    case 'debuff':
      addStatus({ hp: 1, status: S.status }, move.status, move.amt);
      hooks.floater('hero', statusFloater(move.status, move.amt), '#c9ffb0', 28);
      hooks.sfx('debuff');
      break;
    case 'heal':
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + move.amt);
      hooks.floater(enemy.uid, '🌿 +' + move.amt, '#9fe08a', 28);
      hooks.sfx('heal');
      break;
    case 'summon': {
      const aliveCount = S.enemies.filter((e) => e.hp > 0).length;
      if (aliveCount < 4) {
        const minion = spawnEnemy(move.id, S.rng, run.act);
        S.enemies.push(minion);
        hooks.floater(minion.uid, '✨', '#ffe9a8', 34);
        hooks.log(enemy.name + ' summons a ' + minion.name + '!');
      } else {
        addStatus(enemy, 'str', 2);
        hooks.floater(enemy.uid, '💪 +2', '#ffb03c', 28);
      }
      hooks.sfx('buff');
      break;
    }
    default:
      break;
  }
  hooks.render();
}

function advanceIntent(enemy) {
  const def = ENEMIES[enemy.defId];
  enemy.moveIdx = (enemy.moveIdx + 1) % def.pattern.length;
  enemy.move = def.moves[def.pattern[enemy.moveIdx]];
}
