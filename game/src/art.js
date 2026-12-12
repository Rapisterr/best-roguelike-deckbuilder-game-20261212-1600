// Original inline SVG art: card glyphs, room icons and creature portraits drawn from primitives.

const GLYPHS = {
  sword: '<path d="M6 26 L24 4 L28 2 L26 10 L12 28 Z" fill="#ffd9a0"/><path d="M6 22 L10 26 L5 31 L2 28 Z" fill="#b07a3f"/>',
  shield: '<path d="M16 2 L28 6 V16 C28 24 22 29 16 31 C10 29 4 24 4 16 V6 Z" fill="#8fb7d9"/><path d="M16 6 L24 9 V16 C24 21 20 25 16 27 C12 25 8 21 8 16 V9 Z" fill="#5d84a8"/>',
  hammer: '<rect x="14" y="12" width="5" height="18" rx="2" fill="#b07a3f"/><rect x="4" y="3" width="24" height="10" rx="3" fill="#c9ccd6"/>',
  flame: '<path d="M16 1 C20 8 27 12 27 20 A11 11 0 1 1 5 20 C5 13 11 10 12 4 C14 8 16 9 17 10 C16 6 16 3 16 1Z" fill="#ff8a3c"/><path d="M16 14 C19 17 21 19 21 22 A5 5 0 1 1 11 22 C11 18 14 16 16 14Z" fill="#ffd23c"/>',
  bolt: '<path d="M19 1 L6 18 H14 L11 31 L26 13 H17 Z" fill="#ffe45c"/>',
  eye: '<ellipse cx="16" cy="16" rx="14" ry="9" fill="#e8e4f5"/><circle cx="16" cy="16" r="6" fill="#7a4fd0"/><circle cx="16" cy="16" r="2.6" fill="#1a1030"/>',
  wind: '<path d="M3 11 H20 a5 5 0 1 0 -5 -5 M2 18 H26 a5 5 0 1 1 -5 5 M4 25 H14" stroke="#a8e6e0" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  heart: '<path d="M16 29 C6 21 3 15 3 10 A7 7 0 0 1 16 6 A7 7 0 0 1 29 10 C29 15 26 21 16 29Z" fill="#ff5c7a"/>',
  star: '<path d="M16 2 L20 12 L31 13 L22 20 L25 30 L16 24 L7 30 L10 20 L1 13 L12 12 Z" fill="#ffe45c"/>',
  skull: '<ellipse cx="16" cy="14" rx="11" ry="10" fill="#d8d2c4"/><rect x="11" y="21" width="10" height="6" fill="#d8d2c4"/><circle cx="11.5" cy="14" r="3" fill="#221a2e"/><circle cx="20.5" cy="14" r="3" fill="#221a2e"/>',
  coin: '<circle cx="16" cy="16" r="13" fill="#ffd23c"/><circle cx="16" cy="16" r="9" fill="none" stroke="#c99612" stroke-width="2.4"/>',
  bell: '<path d="M16 3 a10 10 0 0 1 10 10 c0 7 2 9 4 11 H2 c2 -2 4 -4 4 -11 a10 10 0 0 1 10 -10Z" fill="#e8b64c"/><circle cx="16" cy="28" r="3" fill="#c99612"/>',
};

export function glyphIcon(name, size = 32) {
  return `<svg viewBox="0 0 32 32" width="${size}" height="${size}" aria-hidden="true">${GLYPHS[name] || GLYPHS.star}</svg>`;
}

// Creature portraits: layered shapes, one silhouette language per kind, glowing eyes.
const CREATURES = {
  imp: (c) => `<path d="M50 96 C30 80 26 52 38 34 L28 14 L46 26 C52 20 60 20 66 26 L84 14 L74 34 C86 52 82 80 62 96 Z" fill="${c}"/><circle cx="46" cy="52" r="5" fill="#ffe45c"/><circle cx="66" cy="52" r="5" fill="#ffe45c"/><path d="M44 72 Q56 80 68 72 L62 80 L56 74 L50 80 Z" fill="#fff2d9"/>`,
  wraith: (c) => `<path d="M56 8 C34 8 24 30 24 54 L20 96 L34 84 L44 96 L56 84 L68 96 L78 84 L92 96 L88 54 C88 30 78 8 56 8Z" fill="${c}" opacity="0.92"/><circle cx="44" cy="42" r="6" fill="#a8e6ff"/><circle cx="68" cy="42" r="6" fill="#a8e6ff"/><ellipse cx="56" cy="62" rx="7" ry="11" fill="#120e24"/>`,
  brute: (c) => `<path d="M24 98 L30 46 C30 30 42 20 56 20 C70 20 82 30 82 46 L88 98 Z" fill="${c}"/><path d="M14 98 L22 52 L34 58 L32 98 Z M98 98 L90 52 L78 58 L80 98 Z" fill="${c}"/><circle cx="47" cy="40" r="4" fill="#ff5c3c"/><circle cx="65" cy="40" r="4" fill="#ff5c3c"/><path d="M42 56 H70 L64 64 H48 Z" fill="#2a1c14"/><path d="M36 26 L48 18 M76 26 L64 18" stroke="#ffd9a0" stroke-width="5" stroke-linecap="round"/>`,
  cultist: (c) => `<path d="M56 6 C38 16 32 34 34 98 L78 98 C80 34 74 16 56 6Z" fill="${c}"/><ellipse cx="56" cy="34" rx="14" ry="17" fill="#17102a"/><circle cx="50" cy="34" r="3.4" fill="#ffb03c"/><circle cx="62" cy="34" r="3.4" fill="#ffb03c"/><path d="M56 56 l7 12 l-7 12 l-7 -12 Z" fill="#ff8a3c"/>`,
  serpent: (c) => `<path d="M20 96 C20 66 44 62 44 44 C44 28 62 22 76 30 L94 16 L90 38 C96 52 84 64 68 62 C54 60 52 74 62 84 L74 96 Z" fill="${c}"/><circle cx="78" cy="34" r="4" fill="#ffe45c"/><path d="M92 24 L104 20 M92 28 L103 30" stroke="#ff5c7a" stroke-width="3" stroke-linecap="round"/><path d="M30 88 q14 -8 28 0 M36 74 q12 -7 24 0" stroke="#dff6ff" stroke-width="3" fill="none" opacity="0.6"/>`,
  knight: (c) => `<path d="M34 98 L38 44 L74 44 L78 98 Z" fill="${c}"/><path d="M40 44 C40 22 48 12 56 12 C64 12 72 22 72 44 Z" fill="#4a4f63"/><rect x="44" y="30" width="24" height="5" rx="2" fill="#ff8a3c"/><path d="M56 12 C50 2 40 0 34 4 C42 8 46 14 48 20 Z" fill="#ff5c3c"/><path d="M84 98 L88 40 L98 46 L96 98 Z" fill="#39405a"/><circle cx="56" cy="62" r="8" fill="#ff8a3c"/>`,
  matriarch: (c) => `<path d="M56 20 C40 34 30 58 26 98 L86 98 C82 58 72 34 56 20Z" fill="${c}"/><circle cx="56" cy="26" r="13" fill="#f2c9a0"/><path d="M43 22 C40 6 50 0 56 8 C62 0 72 6 69 22 C64 14 48 14 43 22Z" fill="#ff5c3c"/><circle cx="51" cy="26" r="2.6" fill="#2a1030"/><circle cx="61" cy="26" r="2.6" fill="#2a1030"/><path d="M56 48 l9 16 l-9 16 l-9 -16 Z" fill="#ffd23c"/>`,
  warden: (c) => `<path d="M28 98 L34 40 L78 40 L84 98 Z" fill="${c}"/><path d="M38 40 C38 18 46 8 56 8 C66 8 74 18 74 40 Z" fill="#2c3049"/><path d="M40 14 L34 0 L48 8 M72 14 L78 0 L64 8" stroke="#c9ccd6" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="43" y="26" width="26" height="6" rx="3" fill="#ffe45c"/><path d="M12 98 L16 30 L26 36 L24 98 Z M100 98 L96 30 L86 36 L88 98 Z" fill="#39405a"/><circle cx="56" cy="64" r="11" fill="#ffe45c"/><circle cx="56" cy="64" r="6" fill="#ff8a3c"/>`,
  hero: () => `<path d="M30 98 L38 50 L74 50 L82 98 Z" fill="#7a2e3f"/><path d="M38 50 L56 98 L74 50 L64 46 L56 78 L48 46 Z" fill="#5e2233"/><path d="M36 48 C28 22 40 6 56 6 C72 6 84 22 76 48 C68 36 44 36 36 48Z" fill="#3a2b4f"/><circle cx="56" cy="32" r="13" fill="#f2c9a0"/><path d="M43 30 C46 18 66 18 69 30 C62 24 50 24 43 30Z" fill="#2c1e47"/><circle cx="51" cy="33" r="2.3" fill="#2a1030"/><circle cx="61" cy="33" r="2.3" fill="#2a1030"/><path d="M40 46 Q56 56 72 46 L70 56 Q56 64 42 56 Z" fill="#ffb03c"/><path d="M56 62 l7 12 l-7 12 l-7 -12 Z" fill="#ffd23c"/><path d="M88 96 L98 28 L106 24 L98 96 Z" fill="#ffd9a0"/><rect x="86" y="88" width="16" height="5" rx="2" fill="#b07a3f" transform="rotate(-8 94 90)"/>`,
};

const CREATURE_COLORS = {
  imp: '#c44b32', wraith: '#4b3a75', brute: '#6e5138', cultist: '#5e2a4a',
  serpent: '#3f7d8c', knight: '#565d78', matriarch: '#8c3a5e', warden: '#454b6e', hero: '#7a2e3f',
};

export function creatureArt(kind, size = 112) {
  const draw = CREATURES[kind] || CREATURES.imp;
  return `<svg viewBox="0 0 112 104" width="${size}" height="${Math.round(size * 0.93)}" aria-hidden="true">${draw(CREATURE_COLORS[kind] || '#888')}</svg>`;
}

export const ROOM_ICONS = {
  battle: 'sword', elite: 'skull', rest: 'heart', shop: 'coin', event: 'eye', boss: 'star', treasure: 'coin',
};
