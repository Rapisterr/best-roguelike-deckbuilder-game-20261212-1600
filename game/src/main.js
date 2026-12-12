// Emberfall boot and input: screen routing, mouse + keyboard play, screenshot staging.
import { CARDS } from './data.js';
import {
  claimReward, endTurn, enterNode, grantRandomRelic, makeReward, newRun,
  playCard, startCombat, usePotion, cardDef,
} from './engine.js';
import {
  renderCombat, renderDeckOverlay, renderEnd, renderEvent, renderMap,
  renderRest, renderReward, renderShop, renderTitle, renderTopBar,
} from './ui.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
let run = newRun(seed);
let deckOpen = false;
let toastTimer = null;

const stage = document.getElementById('stage');
const topbar = document.getElementById('topbar');
const screen = document.getElementById('screen');
const overlay = document.getElementById('overlay');
const toast = document.getElementById('toast');

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 480);
  stage.style.transform = `scale(${scale})`;
}
addEventListener('resize', fitStage);
fitStage();

function showToast(text) {
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

function render() {
  topbar.innerHTML = renderTopBar(run);
  const views = {
    title: () => renderTitle(),
    map: () => renderMap(run),
    combat: () => renderCombat(run),
    reward: () => renderReward(run),
    rest: () => renderRest(run),
    shop: () => renderShop(run),
    event: () => renderEvent(run),
    victory: () => renderEnd(run, true),
    defeat: () => renderEnd(run, false),
  };
  screen.innerHTML = (views[run.screen] || views.title)();
  overlay.hidden = !deckOpen;
  if (deckOpen) overlay.innerHTML = renderDeckOverlay(run);
  if (run.combat) {
    run.combat.floaters = [];
    run.combat.shake = null;
  }
}

function afterCombatAction(beforeHp) {
  if (run.screen === 'victory') sfx.victory();
  else if (run.screen === 'defeat') sfx.defeat();
  else if (run.screen === 'reward') sfx.coin();
  else if (run.hp < beforeHp) sfx.hurt();
}

function tryPlayCard(index, targetIndex) {
  const c = run.combat;
  const card = c.hand[index];
  if (!card) return;
  const def = cardDef(card);
  if (def.unplayable) { showToast('Choking Ash cannot be played.'); return; }
  if (def.cost > c.energy) { showToast(`Not enough energy — ${def.name} costs ${def.cost}.`); return; }
  if (def.target === 'enemy' && targetIndex === undefined) {
    c.selected = c.selected === index ? null : index;
    render();
    return;
  }
  const beforeHp = run.hp;
  if (playCard(run, index, targetIndex)) {
    sfx.play();
    if (def.dmg) setTimeout(() => sfx.hit(), 60);
    if (def.block) setTimeout(() => sfx.block(), 60);
    afterCombatAction(beforeHp);
  }
  render();
}

function applyEventEffect(effect) {
  const rng = run.rng;
  if (effect === 'heal14') run.hp = Math.min(run.maxHp, run.hp + 14);
  else if (effect === 'heal10') run.hp = Math.min(run.maxHp, run.hp + 10);
  else if (effect === 'gold55') { run.gold += 55; sfx.coin(); }
  else if (effect === 'shrineRelic') {
    run.gold -= 40;
    const relic = grantRandomRelic(run);
    showToast(relic ? 'The shrine grants you a relic.' : 'The shrine is silent — you own every relic.');
  } else if (effect === 'upgradeRandom') {
    const candidates = run.deck.filter((c) => !c.upgraded && CARDS[c.id].rarity !== 'curse');
    if (candidates.length) {
      const card = rng.pick(candidates);
      card.upgraded = true;
      showToast(`${CARDS[card.id].name} was reforged into ${CARDS[card.id].name}+.`);
    }
  } else if (effect === 'wellRare') {
    run.hp = Math.max(1, run.hp - 8);
    const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
    const id = rng.pick(rares);
    run.deck.push({ id, upgraded: false });
    showToast(`You haul up ${CARDS[id].name}!`);
  }
  run.event = null;
  run.screen = 'map';
}

const actions = {
  start() { run.screen = 'map'; sfx.turn(); render(); },
  restart() { run = newRun(Math.floor(Math.random() * 1e9)); deckOpen = false; render(); },
  deck() { deckOpen = !deckOpen; render(); },
  'close-overlay'() { deckOpen = false; render(); },
  node(el) { if (enterNode(run, el.dataset.id)) { sfx.turn(); render(); } },
  card(el) { tryPlayCard(Number(el.dataset.index)); },
  enemy(el) {
    const c = run.combat;
    if (c && c.selected !== null) tryPlayCard(c.selected, Number(el.dataset.index));
  },
  endturn() {
    const beforeHp = run.hp;
    endTurn(run);
    sfx.turn();
    afterCombatAction(beforeHp);
    render();
  },
  potion(el) {
    if (run.screen !== 'combat') { showToast('Potions can only be used in combat.'); return; }
    if (usePotion(run, Number(el.dataset.index))) { sfx.play(); afterCombatAction(run.hp); }
    render();
  },
  'reward-card'(el) {
    claimReward(run, el.dataset.id);
    showToast(`${CARDS[el.dataset.id].name} added to your deck.`);
    sfx.coin();
    render();
  },
  'reward-skip'() { claimReward(run, null); render(); },
  'rest-heal'() {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
    run.screen = 'map';
    showToast('You rest and recover.');
    render();
  },
  'rest-upgrade'() {
    const candidates = run.deck.filter((c) => !c.upgraded && CARDS[c.id].rarity !== 'curse');
    if (candidates.length) {
      const card = run.rng.pick(candidates);
      card.upgraded = true;
      showToast(`${CARDS[card.id].name} upgraded to ${CARDS[card.id].name}+.`);
    }
    run.screen = 'map';
    render();
  },
  leave() { run.shop = null; run.screen = 'map'; render(); },
  'buy-card'(el) {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.deck.push({ id: item.id, upgraded: false });
      sfx.coin();
      showToast(`${CARDS[item.id].name} added to your deck.`);
    }
    render();
  },
  'buy-relic'() {
    const item = run.shop.relic;
    if (item && !item.sold && run.gold >= item.price) {
      run.gold -= item.price;
      item.sold = true;
      run.relics.push(item.id);
      sfx.coin();
    }
    render();
  },
  'buy-remove'() {
    const s = run.shop;
    if (!s.removed && run.gold >= s.removePrice && run.deck.length > 5) {
      run.gold -= s.removePrice;
      s.removed = true;
      const idx = run.deck.findIndex((c) => CARDS[c.id].rarity === 'starter');
      run.deck.splice(idx >= 0 ? idx : 0, 1);
      showToast('A card burns away to nothing.');
    }
    render();
  },
  'event-choice'(el) {
    const choice = run.event.choices[Number(el.dataset.index)];
    if (choice) applyEventEffect(choice.effect);
    render();
  },
};

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el);
});

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'd') { deckOpen = !deckOpen; render(); return; }
  if (deckOpen) return;
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) { actions.start(); return; }
  if (run.screen !== 'combat') return;
  if (key === 'e') actions.endturn();
  else if (/^[1-9]$/.test(key)) tryPlayCard(Number(key) - 1);
  else if (key === 'escape' && run.combat.selected !== null) { run.combat.selected = null; render(); }
});

// Screenshot staging: ?shot=combat|map|reward|boss builds a real mid-run state through the engine,
// so the captured frame is the game's own rendering of a genuine game position.
function stageShot(kind) {
  run = newRun(20261212);
  run.relics = ['emberCharm', 'sootBoots', 'warBell'];
  run.potions = ['fire', 'swift'];
  run.gold = 187;
  run.hp = 58;
  const drafted = ['twin', 'ignite', 'shrug', 'stoke', 'cleave', 'brand', 'riposte', 'feast'];
  for (const id of drafted) run.deck.push({ id, upgraded: id === 'twin' });
  if (kind === 'map') {
    run.screen = 'map';
    // Walk a real path along the map edges so the visited trail reads correctly.
    let node = run.floors[0][1] || run.floors[0][0];
    for (let f = 0; f < 6; f++) {
      node.done = true;
      run.currentId = node.id;
      run.floor = node.floor;
      const nextId = node.next[node.next.length - 1];
      const next = run.floors.flat().find((n) => n.id === nextId);
      if (!next) break;
      node = next;
    }
    run.currentId = run.floors[run.floor].find((n) => n.done)?.id || run.currentId;
  } else if (kind === 'reward') {
    run.floor = 6;
    run.reward = makeReward(run, 'elite');
    run.reward.cards = ['inferno', 'execution', 'phoenix'];
    run.screen = 'reward';
  } else if (kind === 'boss') {
    run.floor = 14;
    startCombat(run, 'boss');
    run.combat.hand = [
      { id: 'meteor', upgraded: false }, { id: 'brand', upgraded: false },
      { id: 'wall', upgraded: false }, { id: 'twin', upgraded: true }, { id: 'surge', upgraded: false },
    ];
    run.combat.enemies[0].hp = 96;
    run.combat.enemies[0].vulnerable = 2;
    run.combat.enemies[0].burn = 4;
    run.combat.block = 9;
    run.combat.strength = 2;
  } else {
    run.floor = 4;
    startCombat(run, 'battle');
    if (run.combat.enemies.length === 1) {
      const mate = { ...run.combat.enemies[0], name: 'Ember Cultist', art: 'cultist', hp: 27, maxHp: 34, burn: 3,
        intent: { kind: 'attack', value: 8, label: 'Flame Lash' } };
      run.combat.enemies.push(mate);
    }
    run.combat.enemies[0].vulnerable = 2;
    if (run.combat.enemies[0].intent?.kind !== 'attack') {
      run.combat.enemies[0].intent = { kind: 'attack', value: 11, label: 'Coil Crush' };
    }
    run.combat.hand = [
      { id: 'bash', upgraded: false }, { id: 'twin', upgraded: true },
      { id: 'ignite', upgraded: false }, { id: 'shrug', upgraded: false }, { id: 'cleave', upgraded: false },
    ];
    run.combat.block = 5;
    run.combat.selected = 1;
  }
  render();
}

const shot = params.get('shot');
if (shot) stageShot(shot);
else render();

// Exposed for automated play-testing in a headless browser.
window.__emberfall = { get run() { return run; }, actions, render };
