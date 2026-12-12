// Emberfall rendering: top bar, title, spire map, combat arena, reward, shop, rest, event, endings.
import { CARDS, POTIONS, RELICS } from './data.js';
import { FLOORS, cardDef, canPlay, nodeById, reachableNodes } from './engine.js';
import { ROOM_ICONS, creatureArt, glyphIcon } from './art.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function hpBar(hp, maxHp, width) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar" ${width ? `style="width:${width}px"` : ''}><i style="width:${pct}%"></i><em>${Math.max(0, hp)} / ${maxHp} HP</em></div>`;
}

export function renderTopBar(run) {
  const relics = run.relics.map((id) =>
    `<div class="relic" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${glyphIcon(RELICS[id].icon, 20)}</div>`).join('');
  const potions = run.potions.map((id, i) =>
    `<button class="potion" data-action="potion" data-index="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${glyphIcon(POTIONS[id].icon, 18)}</button>`).join('');
  return `
    <div class="brand">EMBERFALL <span>THE ASHEN SPIRE</span></div>
    <span class="stat">${glyphIcon('heart', 18)} ${hpBar(run.hp, run.maxHp)}</span>
    <span class="stat">${glyphIcon('coin', 18)} <b>${run.gold}</b> gold</span>
    <span class="stat">Floor <b>${Math.max(1, run.floor + 1)} / ${FLOORS}</b></span>
    <span class="stat">Deck <b>${run.deck.length}</b> cards</span>
    <div class="relicbar">${relics}${potions}
      <button class="topbtn" data-action="deck">Deck (D)</button>
      <button class="topbtn" data-action="restart">New Run</button>
    </div>`;
}

export function cardHtml(card, opts = {}) {
  const def = cardDef(card);
  const classes = ['card', def.type.toLowerCase()];
  if (opts.selected) classes.push('selected');
  if (opts.unaffordable) classes.push('unaffordable');
  if (opts.sold) classes.push('sold');
  return `<div class="${classes.join(' ')}" ${opts.attrs || ''} title="${esc(def.name)} — ${esc(def.text)}">
    <div class="cost">${def.unplayable ? '—' : def.cost}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
    <div class="cname">${esc(def.name)}</div>
    <div class="cart">${glyphIcon(def.icon, 46)}</div>
    <div class="ctype">${def.type}${def.target === 'all' ? ' · ALL' : ''}</div>
    <div class="ctext">${esc(def.text)}</div>
    <div class="rarity">${def.rarity}</div>
  </div>`;
}

export function renderTitle() {
  return `<div class="title-wrap">
    <h1>EMBERFALL</h1>
    <h2>THE ASHEN SPIRE</h2>
    <p>Climb fifteen floors of a burning spire with nothing but a deck of ember-cards.
       Read each enemy's intent, spend your energy wisely, draft a stronger deck after every victory —
       and face the Spire Warden at the top. Death is permanent; the spire reshuffles every run.</p>
    <div class="title-feats">
      <div><b>15</b> floors, branching map</div>
      <div><b>20</b> draftable cards</div>
      <div><b>8</b> enemy kinds + boss</div>
      <div><b>6</b> relics · shops · events</div>
    </div>
    <button class="bigbtn" data-action="start">BEGIN THE CLIMB</button>
    <p style="font-size:13px;color:#b7a6dd">Mouse: click a card, then a target &nbsp;·&nbsp; Keys 1–9 play cards, E ends turn, D views deck</p>
  </div>`;
}

const ROOM_LABELS = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', treasure: 'Treasure', boss: 'BOSS' };

export function renderMap(run) {
  const reachable = new Set(reachableNodes(run));
  const W = 1236; const H = 348;
  // The spire climbs left to right: one column per floor, rooms spread vertically.
  const pos = (node) => {
    const floorNodes = run.floors[node.floor];
    const x = 46 + (node.floor / (FLOORS - 1)) * (W - 92);
    const y = floorNodes.length === 1 ? H / 2 : 44 + (node.col / (floorNodes.length - 1)) * (H - 88);
    return { x, y };
  };
  let edges = '';
  for (const floor of run.floors) for (const node of floor) {
    const a = pos(node);
    for (const nextId of node.next) {
      const b = pos(nodeById(run, nextId));
      const hot = node.id === run.currentId || (!run.currentId && node.floor === 0);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${hot ? '#ffb03c' : '#5a478a'}" stroke-width="${hot ? 3 : 2}" stroke-dasharray="${hot ? '' : '5 5'}" opacity="${hot ? 0.95 : 0.55}"/>`;
    }
  }
  let rooms = '';
  for (const floor of run.floors) for (const node of floor) {
    const { x, y } = pos(node);
    const cls = ['room', node.type];
    if (node.done) cls.push('done');
    if (node.id === run.currentId) cls.push('current');
    if (reachable.has(node.id)) cls.push('reachable');
    rooms += `<div class="${cls.join(' ')}" style="left:${x}px;top:${y}px"
      ${reachable.has(node.id) ? `data-action="node" data-id="${node.id}"` : ''}
      title="Floor ${node.floor + 1}: ${ROOM_LABELS[node.type]}">
      ${glyphIcon(ROOM_ICONS[node.type], node.type === 'boss' ? 38 : 28)}
      <small>${ROOM_LABELS[node.type]}</small></div>`;
  }
  const legend = ['battle', 'elite', 'event', 'rest', 'shop', 'boss']
    .map((t) => `<span>${glyphIcon(ROOM_ICONS[t], 16)} ${ROOM_LABELS[t]}</span>`).join('');
  return `<div class="map-wrap">
    <div class="map-head"><h2>Choose your path up the spire</h2>
      <p>${run.currentId ? `You stand on floor ${run.floor + 1}. Glowing rooms are reachable.` : 'Pick a starting room on floor 1.'}</p>
      <div class="map-legend">${legend}</div></div>
    <div class="map-board"><svg class="edges" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">${edges}</svg>${rooms}</div>
  </div>`;
}

function intentHtml(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const per = Math.max(0, m.value + enemy.strength);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    return `<div class="intent">${glyphIcon('sword', 17)} ${m.label}: ${shown}${m.hits ? ` × ${m.hits}` : ''} damage</div>`;
  }
  if (m.kind === 'defend') return `<div class="intent defend">${glyphIcon('shield', 17)} ${m.label}: +${m.value} Block</div>`;
  if (m.kind === 'buff') return `<div class="intent buff">${glyphIcon('bolt', 17)} ${m.label}: +${m.value} Strength</div>`;
  return `<div class="intent debuff">${glyphIcon('eye', 17)} ${m.label}: curse</div>`;
}

function statusBadges(c, isHero) {
  const out = [];
  if (c.block > 0) out.push(`<span class="badge block">${c.block} Block</span>`);
  if (c.strength > 0) out.push(`<span class="badge good">+${c.strength} Strength</span>`);
  if (c.vulnerable > 0) out.push(`<span class="badge bad">${c.vulnerable} Vulnerable</span>`);
  if (c.weak > 0) out.push(`<span class="badge bad">${c.weak} Weak</span>`);
  if (!isHero && c.burn > 0) out.push(`<span class="badge bad">${c.burn} Burn</span>`);
  if (isHero && c.plated > 0) out.push(`<span class="badge good">Aegis ${c.plated}</span>`);
  return out.join('');
}

function floatersFor(run, target) {
  return run.combat.floaters.filter((f) => f.target === target)
    .map((f, i) => `<div class="floater ${f.kind}" style="top:${6 + i * 30}px">${esc(f.text)}</div>`).join('');
}

export function renderCombat(run) {
  const c = run.combat;
  const selectedDef = c.selected !== null && c.hand[c.selected] ? cardDef(c.hand[c.selected]) : null;
  const needsTarget = selectedDef && selectedDef.target === 'enemy';
  const hero = `<div class="fighter ${c.shake === 'hero' ? 'shake' : ''}">
      ${floatersFor(run, 'hero')}
      <div class="art">${creatureArt('hero', 110)}</div>
      <div class="name">You, the Emberbearer</div>
      ${hpBar(run.hp, run.maxHp, 168)}
      <div class="badges">${statusBadges(c, true)}</div>
    </div>`;
  const enemies = c.enemies.map((e, i) => `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${needsTarget && e.hp > 0 ? 'targetable' : ''} ${c.shake === e.name ? 'shake' : ''}"
      data-action="enemy" data-index="${i}">
      ${e.hp > 0 ? intentHtml(e) : ''}
      ${floatersFor(run, e.name)}
      <div class="art">${creatureArt(e.art, e.id === 'spireWarden' ? 130 : 106)}</div>
      <div class="name">${esc(e.name)}</div>
      ${hpBar(e.hp, e.maxHp, 168)}
      <div class="badges">${statusBadges(e, false)}</div>
    </div>`).join('');
  const hint = needsTarget
    ? `<b>Choose a target</b><br>Click an enemy to unleash ${esc(selectedDef.name)}.`
    : `<b>Turn ${c.turn}</b> — ${c.nodeType === 'boss' ? 'The Warden bars the summit!' : c.nodeType === 'elite' ? 'An elite foe!' : 'Spend energy, play cards, then end your turn.'}`;
  const log = run.log.slice(-2).map(esc).join('<br>');
  const hand = c.hand.map((card, i) => cardHtml(card, {
    selected: c.selected === i,
    unaffordable: !canPlay(run, i),
    key: i + 1,
    attrs: `data-action="card" data-index="${i}"`,
  })).join('');
  return `<div class="combat">
    <div class="arena">
      <svg class="spire-bg" viewBox="0 0 1280 240" preserveAspectRatio="none">
        <path d="M0 240 L140 90 L240 240 Z M180 240 L330 40 L470 240 Z M820 240 L980 30 L1120 240 Z M1050 240 L1180 100 L1280 240 Z" fill="#170e2c"/>
        <circle cx="640" cy="52" r="30" fill="#ff8a3c" opacity="0.35"/><circle cx="640" cy="52" r="18" fill="#ffb03c" opacity="0.5"/>
      </svg>
      ${hero}
      <div class="vs">${hint}<div class="log">${log}</div></div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="handbar">
      <div class="pile"><div class="stack">${c.drawPile.length}</div><small>DRAW PILE</small></div>
      <div class="energy"><div class="orb">${c.energy}/${c.maxEnergy}</div><small>ENERGY</small></div>
      <div class="hand">${hand || '<p style="color:#b7a6dd;padding-bottom:60px">No cards in hand — end your turn.</p>'}</div>
      <div class="pile discard"><div class="stack">${c.discardPile.length}</div><small>DISCARD</small></div>
      <div class="endturn"><button data-action="endturn">END TURN</button><small>press E · enemies then act</small></div>
    </div>
  </div>`;
}

export function renderReward(run) {
  const r = run.reward;
  const loot = [`<span>${glyphIcon('coin', 17)} +${r.gold} gold</span>`];
  if (r.relic) loot.push(`<span>Relic: ${esc(RELICS[r.relic].name)} — ${esc(RELICS[r.relic].text)}</span>`);
  if (r.potion) loot.push(`<span>Potion: ${esc(POTIONS[r.potion].name)}</span>`);
  const cards = r.cards.map((id) => cardHtml({ id, upgraded: false }, {
    attrs: `data-action="reward-card" data-id="${id}"`,
  })).join('');
  return `<div class="center-wrap">
    <h2>${r.nodeType === 'treasure' ? 'A hidden cache!' : r.nodeType === 'elite' ? 'Elite vanquished!' : 'Victory!'}</h2>
    <div class="lootline">${loot.join('')}</div>
    ${r.cards.length ? `<p class="sub">Draft <b>one card</b> into your deck (${run.deck.length} cards) — this is how your build takes shape:</p>
    <div class="reward-cards">${cards}</div>
    <button class="topbtn" data-action="reward-skip" style="font-size:14px;padding:8px 20px">Skip — keep the deck lean</button>`
    : `<button class="bigbtn" data-action="reward-skip">TAKE THE LOOT</button>`}
  </div>`;
}

export function renderRest(run) {
  const heal = Math.round(run.maxHp * 0.3);
  const upgradable = run.deck.some((c) => !c.upgraded && CARDS[c.id].rarity !== 'curse');
  return `<div class="center-wrap">
    <div class="event-art">${glyphIcon('flame', 72)}</div>
    <h2>A quiet landing</h2>
    <p class="sub">Embers drift like slow snow. For a moment, the spire lets you breathe.
       Current health: <b>${run.hp} / ${run.maxHp} HP</b>.</p>
    <div class="choices">
      <button class="choicebtn" data-action="rest-heal">Rest — heal ${heal} HP (30% of max)</button>
      <button class="choicebtn" data-action="rest-upgrade" ${upgradable ? '' : 'disabled'}>Smith — upgrade a random card in your deck</button>
      <button class="choicebtn" data-action="leave">Keep climbing</button>
    </div>
  </div>`;
}

export function renderShop(run) {
  const s = run.shop;
  const items = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml({ id: item.id, upgraded: false }, { sold: item.sold })}
      <div class="price">${item.sold ? 'SOLD' : `${item.price} gold <button class="buybtn" data-action="buy-card" data-index="${i}" ${run.gold < item.price ? 'disabled' : ''}>BUY</button>`}</div>
    </div>`).join('');
  const relic = s.relic ? `<div class="shop-item panel" style="padding:18px 16px;width:170px">
      <div>${glyphIcon(RELICS[s.relic.id].icon, 52)}</div>
      <div style="font-weight:800;margin:6px 0">${esc(RELICS[s.relic.id].name)}</div>
      <div style="font-size:13px;color:#e8dcc4;min-height:54px">${esc(RELICS[s.relic.id].text)}</div>
      <div class="price">${s.relic.sold ? 'SOLD' : `${s.relic.price} gold <button class="buybtn" data-action="buy-relic" ${run.gold < s.relic.price ? 'disabled' : ''}>BUY</button>`}</div>
    </div>` : '';
  return `<div class="center-wrap" style="gap:10px">
    <h2>The Ash Merchant</h2>
    <p class="sub">“Cards for coin, climber. You have <b>${run.gold} gold</b>.”</p>
    <div class="shop-grid">${items}${relic}</div>
    <div style="display:flex;gap:12px">
      <button class="choicebtn" style="width:auto" data-action="buy-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>
        Remove a card from your deck — ${s.removePrice} gold</button>
      <button class="bigbtn" style="padding:10px 26px;font-size:15px" data-action="leave">LEAVE SHOP</button>
    </div>
  </div>`;
}

export function renderEvent(run) {
  const ev = run.event;
  const choices = ev.choices.map((choice, i) => {
    const blocked = choice.need?.gold && run.gold < choice.need.gold;
    return `<button class="choicebtn" data-action="event-choice" data-index="${i}" ${blocked ? 'disabled' : ''}>${esc(choice.label)}${blocked ? ` (need ${choice.need.gold} gold)` : ''}</button>`;
  }).join('');
  return `<div class="center-wrap">
    <div class="event-art">${glyphIcon('eye', 68)}</div>
    <h2>${esc(ev.title)}</h2>
    <p class="sub">${esc(ev.body)}</p>
    <div class="choices">${choices}</div>
  </div>`;
}

export function renderEnd(run, won) {
  const s = run.stats;
  return `<div class="center-wrap">
    <h2 style="font-size:52px">${won ? 'THE SPIRE IS YOURS' : 'THE ASH CLAIMS YOU'}</h2>
    <p class="sub">${won
      ? 'The Warden shatters into a thousand cooling embers. Dawn breaks over a spire that no longer burns — because you carry its fire now.'
      : `You fell on floor ${run.floor + 1} of ${FLOORS}. The spire reshuffles its rooms and waits for the next climber.`}</p>
    <div class="endstats">
      <div><b>${s.battles}</b><span>Battles won</span></div>
      <div><b>${s.elites}</b><span>Elites slain</span></div>
      <div><b>${run.deck.length}</b><span>Deck size</span></div>
      <div><b>${s.cardsPlayed}</b><span>Cards played</span></div>
      <div><b>${s.damageDealt}</b><span>Damage dealt</span></div>
      <div><b>${run.relics.length}</b><span>Relics</span></div>
    </div>
    <button class="bigbtn" data-action="restart">CLIMB AGAIN</button>
  </div>`;
}

export function renderDeckOverlay(run) {
  const sorted = [...run.deck].sort((a, b) => CARDS[a.id].name.localeCompare(CARDS[b.id].name));
  return `<h2>Your deck — ${run.deck.length} cards</h2>
    <div class="deck-grid">${sorted.map((card) => cardHtml(card)).join('')}</div>
    <button class="bigbtn" data-action="close-overlay" style="margin-top:14px;padding:9px 28px;font-size:15px">CLOSE (D)</button>`;
}
