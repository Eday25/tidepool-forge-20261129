// Palette, camera, and shore profile for Tidepool Forge

export const PALETTE = {
  sky: '#16303a',
  sea: '#1b4a54',
  sand: '#8a6f50',
  timber: '#7a5232',
  brass: '#c9a24a',
  oxblood: '#8a2f2b',
  'sea glass': '#7fd6c4',
  seaglass: '#7fd6c4',
  ink: '#0a1114',
  text: '#e9dcc0',
  'dim text': '#9fb0ad',
  textDim: '#9fb0ad',
  skyTop: '#0d1b21',
  skyMid: '#16303a',
  skyLow: '#20434f',
  seaDeep: '#0f2b33',
  seaMid: '#1b4a54',
  seaTop: '#2a6570',
  foam: '#cfe6e2',
  sandDark: '#4a3a2c',
  sandMid: '#8a6f50',
  sandTop: '#c2a173',
  sandWet: '#6d5942',
  tar: '#17120e',
  timberLight: '#a9784a',
  brassLight: '#f0d489',
};

export const camera = { x: 640, y: 400, zoom: 1.0 };

export function setCamera(cx, cy, zoom) {
  camera.x = cx;
  camera.y = cy;
  if (zoom !== undefined) camera.zoom = zoom;
}

export function worldToScreen(wx, wy) {
  return {
    x: (wx - camera.x) * camera.zoom + 640,
    y: (wy - camera.y) * camera.zoom + 360,
  };
}

export function screenToWorld(sx, sy) {
  return {
    x: (sx - 640) / camera.zoom + camera.x,
    y: (sy - 360) / camera.zoom + camera.y,
  };
}

export function groundY(x) {
  if (x < 460) {
    return 470 + Math.sin(x * 0.004) * 10;
  }
  if (x < 520) {
    return 470 + (x - 460) * 0.9;
  }
  if (x < 900) {
    const t = (x - 520) / 380;
    return 524 + Math.sin(t * Math.PI) * 62;
  }
  if (x < 980) {
    return 524 - (x - 900) * 0.85;
  }
  return 456 + Math.sin(x * 0.003) * 8;
}
