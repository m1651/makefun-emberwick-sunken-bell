// The tower map: each act is a branching climb of room nodes. Paths are
// generated so every node can reach the boss, and the player picks a route
// that trades safety (rest, shop) against riches (elites, treasure).

import { rngInt, rngChance, weightedPick } from './rng.js';

export const NODE_INFO = {
  battle: { icon: '⚔️', label: 'Battle' },
  elite: { icon: '💀', label: 'Elite' },
  rest: { icon: '🔥', label: 'Rest' },
  shop: { icon: '🛒', label: 'Shop' },
  event: { icon: '❓', label: 'Mystery' },
  treasure: { icon: '🎁', label: 'Treasure' },
  boss: { icon: '🔔', label: 'BOSS' },
  start: { icon: '🏮', label: 'Entrance' },
};

export const ACTS = [
  { name: 'Act I — The Flooded Nave', floors: 13, boss: 'rust_choir', bossName: 'The Rust Choir' },
  { name: 'Act II — The Belfry Deep', floors: 13, boss: 'drowned_bell', bossName: 'The Drowned Bell' },
];

// Build one act: rows of nodes (floor 0 at the bottom), edges upward.
export function generateMap(rng, actIndex) {
  const act = ACTS[actIndex];
  const rows = [];
  for (let floor = 0; floor < act.floors; floor++) {
    let count;
    if (floor === 0) count = 3;
    else if (floor === act.floors - 1) count = 1; // boss
    else if (floor === act.floors - 2) count = 3; // rest row before the boss
    else count = rngInt(rng, 3, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: floor + '-' + i,
        floor: floor,
        slot: i,
        slots: count,
        type: pickNodeType(rng, floor, act.floors),
        next: [],
        done: false,
      });
    }
    rows.push(row);
  }
  rows[act.floors - 1][0].type = 'boss';
  for (const node of rows[act.floors - 2]) node.type = 'rest';
  for (const node of rows[0]) node.type = 'battle';
  // A guaranteed treasure somewhere in the middle floors.
  const midFloor = rngInt(rng, 5, 7);
  rows[midFloor][rngInt(rng, 0, rows[midFloor].length - 1)].type = 'treasure';

  // Connect each node to 1-2 nodes on the floor above (nearby slots only,
  // so paths braid instead of crossing the whole tower).
  for (let floor = 0; floor < act.floors - 1; floor++) {
    const here = rows[floor];
    const above = rows[floor + 1];
    for (const node of here) {
      const pos = here.length === 1 ? 0.5 : node.slot / (here.length - 1);
      const targets = above
        .map((candidate) => ({
          node: candidate,
          dist: Math.abs((above.length === 1 ? 0.5 : candidate.slot / (above.length - 1)) - pos),
        }))
        .sort((a, b) => a.dist - b.dist);
      node.next.push(targets[0].node.id);
      if (targets.length > 1 && rngChance(rng, 0.55) && targets[1].dist < 0.55) {
        node.next.push(targets[1].node.id);
      }
    }
    // Make sure every node above has at least one path leading into it.
    for (const candidate of above) {
      const hasParent = here.some((node) => node.next.includes(candidate.id));
      if (!hasParent) {
        const pos = above.length === 1 ? 0.5 : candidate.slot / (above.length - 1);
        let best = here[0];
        let bestDist = 9;
        for (const node of here) {
          const dist = Math.abs((here.length === 1 ? 0.5 : node.slot / (here.length - 1)) - pos);
          if (dist < bestDist) { bestDist = dist; best = node; }
        }
        if (!best.next.includes(candidate.id)) best.next.push(candidate.id);
      }
    }
  }
  return { act: actIndex, rows: rows };
}

function pickNodeType(rng, floor, floors) {
  if (floor < 2) return weightedPick(rng, [['battle', 8], ['event', 2]]);
  if (floor > floors - 5) {
    return weightedPick(rng, [['battle', 5], ['elite', 2], ['rest', 2], ['shop', 1.4], ['event', 2]]);
  }
  return weightedPick(rng, [
    ['battle', 6], ['elite', 1.6], ['rest', 1.6], ['shop', 1.5], ['event', 2.4], ['treasure', 0.5],
  ]);
}

export function findNode(map, id) {
  for (const row of map.rows) {
    for (const node of row) if (node.id === id) return node;
  }
  return null;
}

// Screen position of a node inside the 1280x746 map area (below the top bar).
export function nodePosition(map, node) {
  const floors = map.rows.length;
  const x = node.slots === 1 ? 640 : 330 + (node.slot / (node.slots - 1)) * 620;
  const jitter = ((node.floor * 37 + node.slot * 53) % 25) - 12;
  const y = 668 - (node.floor / (floors - 1)) * 540;
  return { x: x + (node.slots === 1 ? 0 : jitter), y: y };
}
