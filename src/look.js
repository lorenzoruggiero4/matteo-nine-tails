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
// Danilo l'egoista
export const DANILO = { skin: '#e3a47e', skinShade: '#b9704f', hair: '#1d1618', hairLight: '#4d4046', brow: '#1a1213', beard: '#2a1c1a', beardLight: '#5a4037', iris: '#3a2214', tee: '#fbf3ee', teeShade: '#d9b9bd', pants: '#2b2c44', pantsShade: '#1c1c30', shoes: '#f2f2f7' };
// 0 normale, 1 risvegliato, 2 definitivo, 3 il Guastanatale
export function lookFor(form) {
  if (form === 0) return LOOK;
  if (form === 1) return { ...LOOK, iris: '#ff7a00', glow: '#ff9a2e', marks: true };
  if (form === 3) return { ...LOOK, iris: '#ffb01f', glow: '#ffd98a', festa: true, body: '#d8439c', bodyShade: '#97246e', fur: '#e255aa', furLight: '#ff9ad2', furShade: '#a32c78',
    cloak: '#26306e', cloakShade: '#161b47', flame: '#ffc62e', denim: '#d8439c', denimShade: '#97246e', shoes: '#ffc62e' };
  return { ...LOOK, iris: '#ffb800', glow: '#ffe27a', marks: true, mane: true,
    maneCol: '#ffc62e', maneLight: '#fff3a8', maneShade: '#ee7a1a', chain: '#ffd23e', cloak: '#b81f1a', cloakShade: '#74101c', flame: '#ffc62e' };
}
