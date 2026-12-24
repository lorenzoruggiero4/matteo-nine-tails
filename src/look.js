// ============================================================================
//  L'ASPETTO DI MATTEO — colori e tratti. Sprite, ritratti e forma definitiva
//  vengono disegnati da qui (le forme sono in matteo-art.js).
// ============================================================================
export const LOOK = {
  skin: '#f2b594', skinShade: '#cf8468',
  hair: '#33241f', brow: '#2a1b17', beard: '#2c1d19', beardLight: '#5a4037', iris: '#5b3a22',
  glasses: '#14121a',
  chain: '#e9eef5',
  cloak: '#fdf7ea', cloakShade: '#cfc3cf', flame: '#ef3e23',
  denim: '#a9cfe8', denimShade: '#6f9fc4', belt: '#17141c',
  shoes: '#ffffff',
};
// 0 normale, 1 risvegliato, 2 definitivo
export function lookFor(form) {
  if (form === 0) return LOOK;
  if (form === 1) return { ...LOOK, iris: '#ff7a00', glow: '#ff9a2e', marks: true };
  return { ...LOOK, iris: '#ffb800', glow: '#ffe27a', marks: true, mane: true,
    maneCol: '#ffc62e', maneLight: '#fff3a8', maneShade: '#ee7a1a', chain: '#ffd23e', cloak: '#b81f1a', cloakShade: '#74101c', flame: '#ffc62e' };
}
