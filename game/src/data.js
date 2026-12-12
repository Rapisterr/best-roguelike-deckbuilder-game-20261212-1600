// Emberfall card pool, enemy roster, relics and events. All names and art are original.

// Card definition: cost, type, rarity, target, and an effect function key read by combat.js.
export const CARDS = {
  strike:      { name: 'Ember Strike', cost: 1, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'sword',  text: 'Deal 6 damage.', dmg: 6 },
  guard:       { name: 'Ash Guard', cost: 1, type: 'Skill', rarity: 'starter', target: 'self', icon: 'shield', text: 'Gain 5 Block.', block: 5 },
  bash:        { name: 'Cinder Bash', cost: 2, type: 'Attack', rarity: 'starter', target: 'enemy', icon: 'hammer', text: 'Deal 8 damage. Apply 2 Vulnerable.', dmg: 8, vuln: 2 },
  twin:        { name: 'Twin Flames', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'flame', text: 'Deal 4 damage twice.', dmg: 4, hits: 2 },
  shrug:       { name: 'Soot Shrug', cost: 1, type: 'Skill', rarity: 'common', target: 'self', icon: 'shield', text: 'Gain 8 Block. Draw 1 card.', block: 8, draw: 1 },
  ignite:      { name: 'Ignite', cost: 1, type: 'Attack', rarity: 'common', target: 'enemy', icon: 'flame', text: 'Apply 5 Burn. Burn ticks each turn.', burn: 5 },
  cleave:      { name: 'Pyre Cleave', cost: 1, type: 'Attack', rarity: 'common', target: 'all', icon: 'sword', text: 'Deal 5 damage to ALL enemies.', dmg: 5 },
  surge:       { name: 'Kindling Surge', cost: 0, type: 'Skill', rarity: 'common', target: 'self', icon: 'bolt', text: 'Gain 1 Energy. Draw 1 card.', energy: 1, draw: 1 },
  wall:        { name: 'Obsidian Wall', cost: 2, type: 'Skill', rarity: 'common', target: 'self', icon: 'shield', text: 'Gain 13 Block.', block: 13 },
  weaken:      { name: 'Smoke Veil', cost: 1, type: 'Skill', rarity: 'common', target: 'enemy', icon: 'eye', text: 'Apply 2 Weak. Gain 4 Block.', weak: 2, block: 4 },
  riposte:     { name: 'Ember Riposte', cost: 1, type: 'Attack', rarity: 'uncommon', target: 'enemy', icon: 'sword', text: 'Deal 7 damage. Gain 5 Block.', dmg: 7, block: 5 },
  stoke:       { name: 'Stoke the Fire', cost: 1, type: 'Power', rarity: 'uncommon', target: 'self', icon: 'flame', text: 'Gain 2 Strength for this combat.', strength: 2 },
  whirl:       { name: 'Ashen Whirlwind', cost: 2, type: 'Attack', rarity: 'uncommon', target: 'all', icon: 'wind', text: 'Deal 8 damage to ALL enemies.', dmg: 8 },
  feast:       { name: 'Feast of Sparks', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'self', icon: 'heart', text: 'Heal 4 HP. Draw 2 cards.', heal: 4, draw: 2 },
  brand:       { name: 'Brand of Ruin', cost: 1, type: 'Skill', rarity: 'uncommon', target: 'enemy', icon: 'eye', text: 'Apply 3 Vulnerable and 3 Burn.', vuln: 3, burn: 3 },
  aegis:       { name: 'Aegis of Coals', cost: 2, type: 'Power', rarity: 'uncommon', target: 'self', icon: 'shield', text: 'At turn start, gain 4 Block.', plated: 4 },
  execution:   { name: 'Executioner Arc', cost: 2, type: 'Attack', rarity: 'rare', target: 'enemy', icon: 'sword', text: 'Deal 14 damage. +10 if target is Vulnerable.', dmg: 14, bonusVuln: 10 },
  inferno:     { name: 'Inferno Bloom', cost: 3, type: 'Attack', rarity: 'rare', target: 'all', icon: 'flame', text: 'Deal 12 damage to ALL. Apply 4 Burn to ALL.', dmg: 12, burnAll: 4 },
  phoenix:     { name: 'Phoenix Heart', cost: 2, type: 'Power', rarity: 'rare', target: 'self', icon: 'heart', text: 'Heal 8 HP. Gain 1 max Energy this combat.', heal: 8, maxEnergy: 1 },
  meteor:      { name: 'Falling Star', cost: 3, type: 'Attack', rarity: 'rare', target: 'enemy', icon: 'star', text: 'Deal 24 damage.', dmg: 24 },
  curse_ash:   { name: 'Choking Ash', cost: 0, type: 'Curse', rarity: 'curse', target: 'self', icon: 'skull', text: 'Unplayable. Clogs your hand.', unplayable: true },
};

export const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'strike', 'guard', 'guard', 'guard', 'guard', 'bash'];

// Enemy definition: hp range, a move table the intent system reads, and SVG art kind.
export const ENEMIES = {
  cinderImp:   { name: 'Cinder Imp', hp: [24, 30], art: 'imp', moves: [
    { kind: 'attack', value: 7, label: 'Scratch' }, { kind: 'attack', value: 5, label: 'Ember Spit', burnPlayer: 0 },
    { kind: 'buff', value: 2, label: 'Stoke' } ] },
  sootWraith:  { name: 'Soot Wraith', hp: [30, 38], art: 'wraith', moves: [
    { kind: 'attack', value: 9, label: 'Cold Grasp' }, { kind: 'debuff', value: 1, label: 'Ashen Curse', curse: true },
    { kind: 'attack', value: 6, label: 'Drain', healSelf: 4 } ] },
  slagBrute:   { name: 'Slag Brute', hp: [46, 56], art: 'brute', moves: [
    { kind: 'attack', value: 12, label: 'Overhead Slam' }, { kind: 'defend', value: 10, label: 'Harden' },
    { kind: 'attack', value: 8, label: 'Backhand', weakPlayer: 1 } ] },
  emberCultist:{ name: 'Ember Cultist', hp: [28, 34], art: 'cultist', moves: [
    { kind: 'buff', value: 3, label: 'Dark Ritual' }, { kind: 'attack', value: 8, label: 'Flame Lash' },
    { kind: 'attack', value: 11, label: 'Pyre Offering' } ] },
  glassSerpent:{ name: 'Glass Serpent', hp: [34, 42], art: 'serpent', moves: [
    { kind: 'attack', value: 6, hits: 2, label: 'Twin Fangs' }, { kind: 'debuff', value: 1, label: 'Shard Venom', weakPlayer: 2 },
    { kind: 'attack', value: 13, label: 'Coil Crush' } ] },
  ashKnight:   { name: 'Ashen Knight', hp: [62, 72], art: 'knight', elite: true, moves: [
    { kind: 'attack', value: 14, label: 'Grave Cleave' }, { kind: 'defend', value: 14, label: 'Raise Bulwark' },
    { kind: 'attack', value: 9, label: 'Oathbreaker', vulnPlayer: 2 } ] },
  pyreMatriarch:{ name: 'Pyre Matriarch', hp: [78, 88], art: 'matriarch', elite: true, moves: [
    { kind: 'attack', value: 10, hits: 2, label: 'Cinder Barrage' }, { kind: 'buff', value: 2, label: 'Feed the Pyre' },
    { kind: 'attack', value: 17, label: 'Immolation' } ] },
  spireWarden: { name: 'The Spire Warden', hp: [150, 150], art: 'warden', boss: true, moves: [
    { kind: 'attack', value: 16, label: 'Sentence' }, { kind: 'defend', value: 18, label: 'Iron Vigil' },
    { kind: 'attack', value: 9, hits: 3, label: 'Triune Blades' }, { kind: 'buff', value: 3, label: 'Warden’s Wrath' },
    { kind: 'debuff', value: 1, label: 'Ashen Edict', curse: true } ] },
};

export const ENCOUNTERS = {
  early: [['cinderImp'], ['cinderImp', 'cinderImp'], ['emberCultist'], ['sootWraith']],
  mid: [['slagBrute'], ['glassSerpent'], ['emberCultist', 'cinderImp'], ['sootWraith', 'cinderImp']],
  late: [['slagBrute', 'emberCultist'], ['glassSerpent', 'sootWraith'], ['slagBrute', 'glassSerpent']],
  elite: [['ashKnight'], ['pyreMatriarch']],
  boss: [['spireWarden']],
};

export const RELICS = {
  emberCharm:  { name: 'Ember Charm', icon: 'flame', text: 'Start each combat with 1 extra Energy on turn 1.' },
  ironLantern: { name: 'Iron Lantern', icon: 'star', text: 'Draw 1 extra card on turn 1 of each combat.' },
  sootBoots:   { name: 'Soot Boots', icon: 'wind', text: 'Gain 6 Block at the start of each combat.' },
  gildedAsh:   { name: 'Gilded Ash', icon: 'coin', text: 'Earn 40% more gold from battles.' },
  heartOfCoal: { name: 'Heart of Coal', icon: 'heart', text: 'Heal 3 HP after each battle.' },
  warBell:     { name: 'War Bell', icon: 'bell', text: 'Start each combat with 1 Strength.' },
};

export const EVENTS = [
  { id: 'shrine', title: 'The Cinder Shrine', art: 'shrine',
    body: 'A shrine of fused glass hums with trapped heat. An offering bowl waits, black with old coins.',
    choices: [
      { label: 'Offer 40 gold — gain a random relic', need: { gold: 40 }, effect: 'shrineRelic' },
      { label: 'Breathe the warm ash — heal 14 HP', effect: 'heal14' },
      { label: 'Leave it be', effect: 'none' } ] },
  { id: 'forge', title: 'The Abandoned Forge', art: 'forge',
    body: 'Bellows still sigh on their own. One card could be reforged here, if you dare the heat.',
    choices: [
      { label: 'Reforge a card — upgrade a random card', effect: 'upgradeRandom' },
      { label: 'Take the coal-sack — gain 55 gold', effect: 'gold55' },
      { label: 'Walk on', effect: 'none' } ] },
  { id: 'well', title: 'The Ash Well', art: 'well',
    body: 'Something glitters far below the ash. The rope is frayed, but so are you.',
    choices: [
      { label: 'Climb down — lose 8 HP, gain a rare card', effect: 'wellRare' },
      { label: 'Drink from the bucket — heal 10 HP', effect: 'heal10' },
      { label: 'Leave it be', effect: 'none' } ] },
];

export const POTIONS = {
  fire:  { name: 'Fire Potion', icon: 'flame', text: 'Deal 20 damage to an enemy.' },
  block: { name: 'Stone Potion', icon: 'shield', text: 'Gain 12 Block.' },
  swift: { name: 'Swift Potion', icon: 'bolt', text: 'Draw 3 cards.' },
};

export function rewardPool(floor) {
  const ids = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter' && CARDS[id].rarity !== 'curse');
  return ids.map((id) => {
    const r = CARDS[id].rarity;
    const weight = r === 'common' ? 60 : r === 'uncommon' ? 32 : 8 + Math.min(10, floor);
    return { id, weight };
  });
}
