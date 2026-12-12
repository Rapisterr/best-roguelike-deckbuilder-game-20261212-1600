// Emberfall run engine: seeded RNG, branching spire map, turn-based card combat.
import { CARDS, ENEMIES, ENCOUNTERS, EVENTS as EVENTS_POOL, RELICS, STARTER_DECK, rewardPool } from './data.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return {
    next() { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; },
    int(lo, hi) { return lo + Math.floor(this.next() * (hi - lo + 1)); },
    pick(arr) { return arr[Math.floor(this.next() * arr.length)]; },
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(this.next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

export const FLOORS = 15;

// Branching map: each floor has 2-4 rooms in columns; edges link a room to nearby rooms above.
export function generateMap(rng) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    let types;
    if (f === 0) types = ['battle', 'battle', 'battle'];
    else if (f === FLOORS - 1) types = ['boss'];
    else if (f === FLOORS - 2) types = ['rest', 'rest', 'shop'];
    else if (f === 7) types = ['treasure', 'treasure', 'event'];
    else {
      const n = rng.int(2, 4);
      types = Array.from({ length: n }, () => {
        const r = rng.next();
        if (f > 3 && r < 0.14) return 'elite';
        if (r < 0.24) return 'event';
        if (r < 0.34) return 'rest';
        if (r < 0.42) return 'shop';
        return 'battle';
      });
      if (!types.includes('battle') && !types.includes('elite')) types[0] = 'battle';
    }
    floors.push(types.map((type, col) => ({ floor: f, col, type, id: `f${f}c${col}`, next: [], done: false })));
  }
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f];
    const above = floors[f + 1];
    cur.forEach((node, i) => {
      const pos = cur.length === 1 ? 0.5 : i / (cur.length - 1);
      const sorted = above
        .map((a, j) => ({ a, d: Math.abs((above.length === 1 ? 0.5 : j / (above.length - 1)) - pos) }))
        .sort((x, y) => x.d - y.d);
      node.next = sorted.slice(0, rng.next() < 0.55 ? 2 : 1).map((x) => x.a.id).sort();
    });
    // Guarantee every room above is reachable from somewhere below.
    for (const a of above) {
      if (!cur.some((n) => n.next.includes(a.id))) {
        const host = cur.reduce((best, n) => (Math.abs(n.col - a.col) < Math.abs(best.col - a.col) ? n : best), cur[0]);
        host.next.push(a.id);
      }
    }
  }
  return floors;
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng,
    screen: 'title',
    hp: 72, maxHp: 72, gold: 99,
    deck: STARTER_DECK.map((id) => ({ id, upgraded: false })),
    relics: [], potions: ['fire'],
    floors: generateMap(rng),
    currentId: null, floor: -1,
    combat: null, reward: null, event: null, shop: null,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, damageDealt: 0 },
    log: [],
  };
}

export function nodeById(run, id) {
  for (const floor of run.floors) for (const node of floor) if (node.id === id) return node;
  return null;
}

export function reachableNodes(run) {
  if (!run.currentId) return run.floors[0].map((n) => n.id);
  const cur = nodeById(run, run.currentId);
  return cur ? cur.next : [];
}

export function cardDef(card) {
  const base = CARDS[card.id];
  if (!card.upgraded) return base;
  const up = { ...base, name: `${base.name}+` };
  if (up.dmg) up.dmg += 3;
  if (up.block) up.block += 3;
  if (up.burn) up.burn += 2;
  if (up.heal) up.heal += 3;
  if (up.cost > 0 && (base.rarity === 'rare' || base.rarity === 'uncommon')) up.cost -= 1;
  up.text = `${base.text} (Upgraded)`;
  return up;
}

function spawnEnemy(run, id) {
  const def = ENEMIES[id];
  const hp = run.rng.int(def.hp[0], def.hp[1]);
  return {
    id, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
    strength: 0, vulnerable: 0, weak: 0, burn: 0,
    intent: null, moveIndex: run.rng.int(0, def.moves.length - 1),
  };
}

export function startCombat(run, nodeType) {
  const tier = nodeType === 'boss' ? 'boss'
    : nodeType === 'elite' ? 'elite'
    : run.floor < 4 ? 'early' : run.floor < 9 ? 'mid' : 'late';
  const group = run.rng.pick(ENCOUNTERS[tier]);
  const combat = {
    nodeType, turn: 0,
    enemies: group.map((id) => spawnEnemy(run, id)),
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 0, maxEnergy: 3, block: 0, strength: 0, plated: 0, weak: 0, vulnerable: 0,
    selected: null, over: false, won: false, floaters: [], shake: null,
  };
  if (run.relics.includes('sootBoots')) combat.block += 6;
  if (run.relics.includes('warBell')) combat.strength += 1;
  run.combat = combat;
  run.screen = 'combat';
  beginPlayerTurn(run, true);
  return combat;
}

export function chooseIntent(run, enemy) {
  const def = ENEMIES[enemy.id];
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  if (run.rng.next() < 0.3) enemy.moveIndex = run.rng.int(0, def.moves.length - 1);
  enemy.intent = def.moves[enemy.moveIndex];
}

export function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn += 1;
  c.block = first ? c.block : 0;
  if (c.plated) c.block += c.plated;
  c.energy = c.maxEnergy + (first && run.relics.includes('emberCharm') ? 1 : 0);
  c.selected = null;
  for (const e of c.enemies) if (e.hp > 0) { e.block = 0; chooseIntent(run, e); }
  drawCards(run, 5 + (first && run.relics.includes('ironLantern') ? 1 : 0));
  pushLog(run, `Turn ${c.turn} — your move.`);
}

export function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discardPile.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discardPile);
      c.discardPile = [];
    }
    if (c.hand.length < 10) c.hand.push(c.drawPile.pop());
  }
}

export function pushLog(run, text) {
  run.log.push(text);
  if (run.log.length > 40) run.log.shift();
}

function damageEnemy(run, enemy, raw) {
  const c = run.combat;
  let amount = raw + c.strength;
  if (c.weak > 0) amount = Math.floor(amount * 0.75);
  if (enemy.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(enemy.block, amount);
  enemy.block -= blocked;
  const dealt = amount - blocked;
  enemy.hp -= dealt;
  run.stats.damageDealt += dealt;
  c.floaters.push({ target: enemy.name, text: dealt > 0 ? `-${dealt}` : 'Blocked', kind: 'dmg' });
  if (enemy.hp <= 0) pushLog(run, `${enemy.name} crumbles to ash.`);
  return dealt;
}

function damagePlayer(run, raw, source) {
  const c = run.combat;
  let amount = raw;
  if (c.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(c.block, amount);
  c.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  c.shake = 'hero';
  c.floaters.push({ target: 'hero', text: dealt > 0 ? `-${dealt}` : 'Blocked', kind: 'hurt' });
  pushLog(run, `${source} hits you for ${dealt}${blocked ? ` (${blocked} blocked)` : ''}.`);
}

export function canPlay(run, handIndex) {
  const c = run.combat;
  const card = c.hand[handIndex];
  if (!card || c.over) return false;
  const def = cardDef(card);
  return !def.unplayable && def.cost <= c.energy;
}

export function playCard(run, handIndex, targetIndex) {
  const c = run.combat;
  if (!canPlay(run, handIndex)) return false;
  const [card] = c.hand.splice(handIndex, 1);
  const def = cardDef(card);
  c.energy -= def.cost;
  c.selected = null;
  run.stats.cardsPlayed += 1;
  const alive = c.enemies.filter((e) => e.hp > 0);
  const target = def.target === 'enemy'
    ? (c.enemies[targetIndex] && c.enemies[targetIndex].hp > 0 ? c.enemies[targetIndex] : alive[0])
    : null;
  if (def.dmg) {
    const targets = def.target === 'all' ? alive : [target];
    for (const t of targets) {
      const hits = def.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = def.dmg;
        if (def.bonusVuln && t.vulnerable > 0 && h === 0) dmg += def.bonusVuln;
        damageEnemy(run, t, dmg);
      }
      c.shake = t.name;
    }
  }
  if (target && def.vuln) target.vulnerable += def.vuln;
  if (target && def.weak) target.weak += def.weak;
  if (target && def.burn) target.burn += def.burn;
  if (def.burnAll) for (const t of alive) t.burn += def.burnAll;
  if (def.block) c.block += def.block;
  if (def.strength) c.strength += def.strength;
  if (def.plated) c.plated += def.plated;
  if (def.maxEnergy) { c.maxEnergy += def.maxEnergy; c.energy += def.maxEnergy; }
  if (def.energy) c.energy += def.energy;
  if (def.heal) run.hp = Math.min(run.maxHp, run.hp + def.heal);
  if (def.draw) drawCards(run, def.draw);
  pushLog(run, `Played ${def.name}.`);
  if (def.type === 'Power') c.exhaustPile.push(card);
  else c.discardPile.push(card);
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, index, targetIndex) {
  const c = run.combat;
  const id = run.potions[index];
  if (!id || !c || c.over) return false;
  run.potions.splice(index, 1);
  const alive = c.enemies.filter((e) => e.hp > 0);
  if (id === 'fire') {
    const t = c.enemies[targetIndex]?.hp > 0 ? c.enemies[targetIndex] : alive[0];
    if (t) { t.hp -= 20; c.floaters.push({ target: t.name, text: '-20', kind: 'dmg' }); }
  } else if (id === 'block') c.block += 12;
  else if (id === 'swift') drawCards(run, 3);
  pushLog(run, 'Potion used.');
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (c.over) return;
  c.discardPile.push(...c.hand);
  c.hand = [];
  c.selected = null;
  // Burn ticks before enemies act.
  for (const e of c.enemies) {
    if (e.hp > 0 && e.burn > 0) {
      e.hp -= e.burn;
      c.floaters.push({ target: e.name, text: `Burn -${e.burn}`, kind: 'burn' });
      e.burn = Math.max(0, e.burn - 1);
    }
  }
  if (checkCombatEnd(run)) return;
  for (const e of c.enemies) {
    if (e.hp <= 0 || run.hp <= 0) continue;
    const move = e.intent;
    if (!move) continue;
    if (move.kind === 'attack') {
      let value = move.value + e.strength;
      if (e.weak > 0) value = Math.floor(value * 0.75);
      for (let h = 0; h < (move.hits || 1); h++) damagePlayer(run, value, e.name);
      if (move.healSelf) e.hp = Math.min(e.maxHp, e.hp + move.healSelf);
      if (move.weakPlayer) c.weak += move.weakPlayer;
      if (move.vulnPlayer) c.vulnerable += move.vulnPlayer;
    } else if (move.kind === 'defend') {
      e.block += move.value;
      pushLog(run, `${e.name} braces (+${move.value} Block).`);
    } else if (move.kind === 'buff') {
      e.strength += move.value;
      pushLog(run, `${e.name} grows stronger (+${move.value} Strength).`);
    } else if (move.kind === 'debuff') {
      if (move.curse) { c.discardPile.push({ id: 'curse_ash', upgraded: false }); pushLog(run, `${e.name} chokes your deck with ash.`); }
      if (move.weakPlayer) c.weak += move.weakPlayer;
    }
  }
  for (const e of c.enemies) {
    if (e.vulnerable > 0) e.vulnerable -= 1;
    if (e.weak > 0) e.weak -= 1;
  }
  if (c.weak > 0) c.weak -= 1;
  if (c.vulnerable > 0) c.vulnerable -= 1;
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}

export function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return c?.over;
  if (run.hp <= 0) {
    run.hp = 0;
    c.over = true;
    run.screen = 'defeat';
    return true;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    c.won = true;
    run.stats.battles += 1;
    if (c.nodeType === 'elite') run.stats.elites += 1;
    if (run.relics.includes('heartOfCoal')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (c.nodeType === 'boss') {
      run.screen = 'victory';
    } else {
      run.reward = makeReward(run, c.nodeType);
      run.screen = 'reward';
    }
    return true;
  }
  return false;
}

export function makeReward(run, nodeType) {
  let gold = nodeType === 'elite' ? run.rng.int(35, 55) : run.rng.int(14, 28);
  if (run.relics.includes('gildedAsh')) gold = Math.round(gold * 1.4);
  const pool = rewardPool(run.floor);
  const cards = [];
  while (cards.length < 3) {
    const total = pool.reduce((s, p) => s + p.weight, 0);
    let roll = run.rng.next() * total;
    for (const p of pool) {
      roll -= p.weight;
      if (roll <= 0) { if (!cards.includes(p.id)) cards.push(p.id); break; }
    }
  }
  const relic = nodeType === 'elite' ? grantRandomRelic(run) : null;
  const potion = run.rng.next() < 0.35 && run.potions.length < 3 ? run.rng.pick(['fire', 'block', 'swift']) : null;
  return { gold, cards, relic, potion, nodeType, claimed: false };
}

export function grantRandomRelic(run) {
  const missing = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  if (!missing.length) return null;
  const id = run.rng.pick(missing);
  run.relics.push(id);
  return id;
}

export function claimReward(run, cardId) {
  const r = run.reward;
  if (!r || r.claimed) return;
  r.claimed = true;
  run.gold += r.gold;
  if (cardId) run.deck.push({ id: cardId, upgraded: false });
  if (r.potion) run.potions.push(r.potion);
  run.reward = null;
  run.screen = 'map';
}

export function enterNode(run, id) {
  const node = nodeById(run, id);
  if (!node || !reachableNodes(run).includes(id)) return false;
  run.currentId = id;
  run.floor = node.floor;
  node.done = true;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') startCombat(run, node.type);
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'treasure') {
    const relic = grantRandomRelic(run);
    run.reward = { gold: 30, cards: [], relic, potion: null, nodeType: 'treasure', claimed: false };
    run.screen = 'reward';
  } else if (node.type === 'event') {
    run.event = run.rng.pick(EVENTS_POOL);
    run.screen = 'event';
  }
  return true;
}

export function makeShop(run) {
  const pool = rewardPool(run.floor).map((p) => p.id);
  const cards = run.rng.shuffle(pool).slice(0, 4).map((id) => ({
    id, price: CARDS[id].rarity === 'rare' ? 150 : CARDS[id].rarity === 'uncommon' ? 95 : 55, sold: false,
  }));
  const missing = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  const relic = missing.length ? { id: run.rng.pick(missing), price: 170, sold: false } : null;
  return { cards, relic, removePrice: 75, removed: false };
}
