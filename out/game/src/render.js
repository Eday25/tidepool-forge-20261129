// Tidepool Forge: the whole picture, drawn by hand on a canvas 2D context.
// Palette: wet slate sky, cold slate water, wet sand, tar black timber, brass fittings, sea glass.
import { PART_TYPES } from './parts.js';

export const PALETTE = {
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
  timber: '#7a5232',
  timberLight: '#a9784a',
  brass: '#c9a24a',
  brassLight: '#f0d489',
  oxblood: '#8a2f2b',
  seaglass: '#7fd6c4',
  ink: '#0a1114',
  text: '#e9dcc0',
  textDim: '#9fb0ad',
};

// ---------------------------------------------------------------------------
// The camera: world units to screen, centred on a point and scaled so a build
// fills the frame. Everything in the world is drawn through it.
// ---------------------------------------------------------------------------
export const camera = { x: 640, y: 400, zoom: 1.0 };

export function setCamera(cx, cy, zoom) {
  camera.x = cx; camera.y = cy;
  if (zoom) camera.zoom = zoom;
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

// ---------------------------------------------------------------------------
// The shore: a rolling wet sand profile with a channel cut through it, and the
// sea that fills everything below the tide line.
// ---------------------------------------------------------------------------
export function groundY(x) {
  if (x < 460) return 470 + Math.sin(x * 0.004) * 10;
  if (x < 520) return 470 + (x - 460) * 0.9;          // the slip down into the channel
  if (x < 900) {
    const t = (x - 520) / 380;
    return 524 + Math.sin(t * Math.PI) * 62;          // the channel floor
  }
  if (x < 980) return 524 - (x - 900) * 0.85;         // the far bank climbing out
  return 456 + Math.sin(x * 0.003) * 8;
}

function drawSky(ctx, width, height, tidePhase) {
  const g = ctx.createLinearGradient(0, 0, 0, height * 0.62);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // A low sun, dim behind weather, with a brass halo
  ctx.save();
  const sx = 1010, sy = 120;
  const halo = ctx.createRadialGradient(sx, sy, 6, sx, sy, 190);
  halo.addColorStop(0, 'rgba(240, 212, 137, 0.42)');
  halo.addColorStop(1, 'rgba(240, 212, 137, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = '#f3dc9c';
  ctx.beginPath();
  ctx.arc(sx, sy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Weather bands: three long streaks of cloud
  ctx.fillStyle = 'rgba(18, 40, 48, 0.55)';
  for (let i = 0; i < 3; i++) {
    const y = 40 + i * 46;
    ctx.beginPath();
    ctx.ellipse(220 + i * 260, y, 300 - i * 40, 16 + i * 4, -0.03, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(207, 230, 226, 0.06)';
  ctx.beginPath();
  ctx.ellipse(760, 200, 420, 30, 0.02, 0, Math.PI * 2);
  ctx.fill();
}

function drawFarShore(ctx, width, height) {
  ctx.fillStyle = '#122830';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, 430 + Math.sin(x * 0.006 + 1.2) * 14 + Math.sin(x * 0.017) * 5);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.fill();
}

function drawSand(ctx, width, height, waterY) {
  // The body of the shore, darker where the sea has just left it
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= width; x += 8) ctx.lineTo(x, groundY(x));
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, 380, 0, height);
  g.addColorStop(0, PALETTE.sandTop);
  g.addColorStop(0.35, PALETTE.sandMid);
  g.addColorStop(1, PALETTE.sandDark);
  ctx.fillStyle = g;
  ctx.fill();

  // Wet line: the sand below the recent high water is a darker, glossier band
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  for (let x = 0; x <= width; x += 8) ctx.lineTo(x, Math.max(groundY(x), waterY - 26));
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = 'rgba(60, 44, 30, 0.45)';
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Grain: short strokes that follow the sand
  ctx.strokeStyle = 'rgba(40, 30, 20, 0.20)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 220; i++) {
    const x = (i * 97) % width;
    const y = groundY(x) + 10 + ((i * 53) % 190);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 9 + (i % 7), y + 1.5);
    ctx.stroke();
  }

  // The dark seam of the beach's edge, so the sand reads against the sea
  ctx.strokeStyle = PALETTE.sandTop;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 10) {
    if (x === 0) ctx.moveTo(x, groundY(x)); else ctx.lineTo(x, groundY(x));
  }
  ctx.stroke();
}

function drawSea(ctx, width, height, waterY, time) {
  // Water body, with a slow swell along its surface
  ctx.beginPath();
  ctx.moveTo(0, waterY);
  for (let x = 0; x <= width; x += 8) {
    const y = waterY + Math.sin(x * 0.014 + time * 1.1) * 3 + Math.sin(x * 0.041 - time * 1.7) * 1.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, waterY - 20, 0, height);
  g.addColorStop(0, 'rgba(42, 101, 112, 0.86)');
  g.addColorStop(0.35, 'rgba(27, 74, 84, 0.92)');
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fill();

  // Surface line and foam
  ctx.strokeStyle = PALETTE.foam;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let x = 0; x <= width; x += 6) {
    const y = waterY + Math.sin(x * 0.014 + time * 1.1) * 3 + Math.sin(x * 0.041 - time * 1.7) * 1.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Foam flecks riding the swell line
  ctx.fillStyle = 'rgba(207, 230, 226, 0.55)';
  for (let i = 0; i < 26; i++) {
    const x = (i * 167 + time * 24) % width;
    const y = waterY + Math.sin(x * 0.014 + time * 1.1) * 3 - 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 6 + (i % 4) * 3, 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Caustics: drifting pale ribbons under the surface
  ctx.strokeStyle = 'rgba(207, 230, 226, 0.09)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = waterY + 24 + i * 26;
    ctx.beginPath();
    for (let x = 0; x <= width; x += 20) {
      const yy = y + Math.sin(x * 0.02 + i + time * 0.8) * 4;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function drawTideGauge(ctx, height, waterY, tide) {
  // A tide staff on the left edge: brass ticks, the water's height, the high-water mark
  const x = 26, top = 300, bottom = 660;
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bottom); ctx.stroke();
  for (let y = top; y <= bottom; y += 24) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (y % 120 === 0 ? 14 : 8), y);
    ctx.stroke();
  }
  // Water level marker
  ctx.fillStyle = PALETTE.seaglass;
  ctx.beginPath();
  const markY = Math.max(top, Math.min(bottom, waterY));
  ctx.moveTo(x + 16, markY);
  ctx.lineTo(x + 30, markY - 7);
  ctx.lineTo(x + 30, markY + 7);
  ctx.closePath();
  ctx.fill();
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('TIDE', x - 6, top - 14);
  const phase = tide && tide.getPhase ? tide.getPhase() : 0;
  
}

// ---------------------------------------------------------------------------
// Parts: each kind has its own material and its own silhouette.
// ---------------------------------------------------------------------------
function nodePos(n) { return { x: n.x, y: n.y }; }

function drawBeamPart(ctx, part, colour, light, grain) {
  const [a, b] = part.nodes;
  if (!a || !b) return;
  const dx = b.x - a.x, dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const ang = Math.atan2(dy, dx);
  const w = part.type === 'spar' ? 7 : 13;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(ang);
  // shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.fillRect(3, -w / 2 + 3, len, w);
  // body
  const g = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
  g.addColorStop(0, light);
  g.addColorStop(0.5, colour);
  g.addColorStop(1, PALETTE.tar);
  ctx.fillStyle = g;
  ctx.fillRect(0, -w / 2, len, w);
  ctx.strokeStyle = PALETTE.tar;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(0, -w / 2, len, w);
  // grain
  if (grain) {
    ctx.strokeStyle = 'rgba(20, 14, 10, 0.35)';
    ctx.lineWidth = 0.8;
    for (let x = 10; x < len - 6; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, -w / 2 + 2);
      ctx.lineTo(x + 4, w / 2 - 2);
      ctx.stroke();
    }
  }
  // brass end caps where bolts go
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(3, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(len - 3, 0, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawDiscPart(ctx, part, fill, ring, r) {
  const n = part.nodes[0];
  if (!n) return;
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
  ctx.beginPath(); ctx.ellipse(3, 4, r, r, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = ring;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(10, 17, 20, 0.35)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 0, (r * i) / 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, 0); ctx.lineTo(r * 0.8, 0);
  ctx.moveTo(0, -r * 0.8); ctx.lineTo(0, r * 0.8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBalloonPart(ctx, part) {
  const n = part.nodes[0];
  if (!n) return;
  const r = n.radius || 20;
  ctx.save();
  ctx.translate(n.x, n.y);
  // string
  ctx.strokeStyle = 'rgba(233, 220, 192, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, r * 0.85); ctx.lineTo(0, r * 1.7); ctx.stroke();
  // canopy
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.2, 0, 0, r);
  g.addColorStop(0, '#e8b4a0');
  g.addColorStop(0.6, PALETTE.oxblood);
  g.addColorStop(1, '#4a1414');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20, 14, 10, 0.6)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // seams
  ctx.strokeStyle = 'rgba(255, 230, 210, 0.22)';
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.abs(i) * r * 0.22 + 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFloatPart(ctx, part) {
  const n = part.nodes[0];
  if (!n) return;
  const r = n.radius || 16;
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath(); ctx.ellipse(2, 4, r, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  // drum: two brass-hooped barrels
  ctx.fillStyle = '#3f6f5e';
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.82, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.82, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(240, 212, 137, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.5, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawLanternPart(ctx, part) {
  const n = part.nodes[0] || part.nodes[1];
  if (!n) return;
  ctx.save();
  ctx.translate(n.x, n.y);
  // glow: the reason the trial exists
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 42);
  glow.addColorStop(0, 'rgba(255, 226, 150, 0.85)');
  glow.addColorStop(0.4, 'rgba(255, 200, 110, 0.32)');
  glow.addColorStop(1, 'rgba(255, 200, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
  // cage
  ctx.fillStyle = '#f7e6b0';
  ctx.fillRect(-7, -9, 14, 18);
  ctx.strokeStyle = PALETTE.tar;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-7, -9, 14, 18);
  ctx.beginPath();
  ctx.moveTo(-7, -3); ctx.lineTo(7, -3);
  ctx.moveTo(-7, 3); ctx.lineTo(7, 3);
  ctx.moveTo(0, -9); ctx.lineTo(0, 9);
  ctx.stroke();
  // hook
  ctx.beginPath(); ctx.arc(0, -12, 4, Math.PI * 0.9, Math.PI * 0.1, true); ctx.stroke();
  ctx.restore();
}

function drawCannonballPart(ctx, part) {
  const n = part.nodes[0];
  if (!n) return;
  const r = n.radius || 12;
  ctx.save();
  ctx.translate(n.x, n.y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath(); ctx.ellipse(2, 4, r, r, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.15, 0, 0, r);
  g.addColorStop(0, '#7d8a8f');
  g.addColorStop(0.55, '#3a4549');
  g.addColorStop(1, '#0e1518');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.5)';
  ctx.lineWidth = 1;
  ctx.stroke();
  // a glint
  ctx.fillStyle = 'rgba(230, 240, 240, 0.5)';
  ctx.beginPath(); ctx.ellipse(-r * 0.35, -r * 0.4, r * 0.22, r * 0.13, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawPart(ctx, part) {
  switch (part.type) {
    case 'plank': drawBeamPart(ctx, part, PALETTE.timber, PALETTE.timberLight, true); break;
    case 'spar': drawBeamPart(ctx, part, '#6a5a3e', '#a08a5c', true); break;
    case 'wheel': drawDiscPart(ctx, part, '#2d2f33', PALETTE.brass, 15); break;
    case 'balloon': drawBalloonPart(ctx, part); break;
    case 'float': drawFloatPart(ctx, part); break;
    case 'lantern': drawLanternPart(ctx, part); break;
    case 'cannonball': drawCannonballPart(ctx, part); break;
    case 'rope': {
      const nodes = part.nodes;
      ctx.strokeStyle = '#c9b892';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (i === 0) ctx.moveTo(n.x, n.y); else ctx.lineTo(n.x, n.y);
      }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(23, 18, 14, 0.55)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      break;
    }
    default: {
      for (let i = 0; i < part.nodes.length - 1; i++) {
        const a = part.nodes[i], b = part.nodes[i + 1];
        ctx.strokeStyle = '#8a6f50';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
    }
  }
}

function drawJoints(ctx, world) {
  // Every joint is a brass bolt at the shared node; ropes are drawn slack
  if (!world || !world.constraints) return;
  for (const c of world.constraints.constraints) {
    if (!c.nodeA || !c.nodeB) continue;
    const ax = c.nodeA.x, ay = c.nodeA.y, bx = c.nodeB.x, by = c.nodeB.y;
    const d = Math.hypot(bx - ax, by - ay);
    if (c.isRope) {
      ctx.strokeStyle = 'rgba(201, 184, 146, 0.85)';
      ctx.lineWidth = 1.8;
      const sag = Math.max(0, (c.restLength || d) - d) * 0.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 + sag, bx, by);
      ctx.stroke();
    } else if (d < 6) {
      ctx.fillStyle = PALETTE.brassLight;
      ctx.beginPath(); ctx.arc(ax, ay, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.tar;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

// ---------------------------------------------------------------------------
// Splash and spray: a part moving fast in water throws a foam crown.
// ---------------------------------------------------------------------------
function drawSplashes(ctx, world, waterY, time) {
  if (!world) return;
  for (const n of world.nodes) {
    if (!n || n.y < waterY - 2) continue;
    const sp = Math.hypot(n.vx || 0, n.vy || 0);
    if (sp < 40) continue;
    ctx.fillStyle = 'rgba(207, 230, 226, 0.32)';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + time;
      ctx.beginPath();
      ctx.arc(n.x + Math.cos(a) * 14, Math.max(n.y, waterY) + Math.sin(a) * 4, 3 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ---------------------------------------------------------------------------
// The HUD: the toolbar, the inspector and the trials panel.
// ---------------------------------------------------------------------------
const PART_ORDER = ['plank', 'wheel', 'balloon', 'cannonball', 'spar', 'float', 'rope'];

function drawToolbar(ctx, width, height, toolbar) {
  const slotW = 96, slotH = 62, gap = 6;
  const total = PART_ORDER.length * (slotW + gap) - gap;
  const x0 = (width - total) / 2;
  const y0 = height - slotH - 18;

  ctx.save();
  ctx.fillStyle = 'rgba(10, 17, 20, 0.82)';
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x0 - 12, y0 - 30, total + 24, slotH + 42, 6);
  ctx.fill(); ctx.stroke();

  ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('PARTS  ·  1-7 or click to select  ·  drag anchor to anchor to joint  ·  X to cut  ·  S save  ·  L load', x0, y0 - 12);

  const selected = toolbar && toolbar.selectedIndex !== undefined ? toolbar.selectedIndex : 0;
  PART_ORDER.forEach((key, i) => {
    const def = PART_TYPES[key] || {};
    const x = x0 + i * (slotW + gap);
    const on = i === selected;
    ctx.fillStyle = on ? 'rgba(201, 162, 74, 0.22)' : 'rgba(26, 42, 48, 0.9)';
    ctx.strokeStyle = on ? PALETTE.brassLight : 'rgba(201, 162, 74, 0.35)';
    ctx.lineWidth = on ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(x, y0, slotW, slotH, 5); ctx.fill(); ctx.stroke();

    // icon
    ctx.save();
    ctx.translate(x + 22, y0 + 28);
    if (key === 'plank' || key === 'spar') {
      ctx.fillStyle = key === 'plank' ? PALETTE.timber : '#6a5a3e';
      ctx.fillRect(-16, -4, 32, 8);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(-17, -5, 3, 10); ctx.fillRect(14, -5, 3, 10);
    } else if (key === 'wheel') {
      ctx.strokeStyle = '#2d2f33'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(0, -8); ctx.lineTo(0, 8); ctx.stroke();
    } else if (key === 'balloon') {
      ctx.fillStyle = PALETTE.oxblood;
      ctx.beginPath(); ctx.arc(0, -2, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(233,220,192,0.6)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, 9); ctx.lineTo(0, 14); ctx.stroke();
    } else if (key === 'cannonball') {
      ctx.fillStyle = '#3a4549';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(230,240,240,0.5)';
      ctx.beginPath(); ctx.ellipse(-3, -4, 3, 2, -0.6, 0, Math.PI * 2); ctx.fill();
    } else if (key === 'float') {
      ctx.fillStyle = '#3f6f5e';
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = PALETTE.brass; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 10, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (key === 'rope') {
      ctx.strokeStyle = '#c9b892'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const px = -15 + t * 30, py = Math.sin(t * Math.PI * 2.2) * 6;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = PALETTE.text;
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(`${key}`, x + 40, y0 + 22);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(`${def.mass !== undefined ? def.mass : '?'} kg`, x + 40, y0 + 38);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = '9px ui-monospace, monospace';
    ctx.fillText(def.cost !== undefined ? `${def.cost} cr` : 'fitted', x + 40, y0 + 52);
    // key number badge
    ctx.fillStyle = 'rgba(10, 17, 20, 0.85)';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(x + 6, y0 + 6, 15, 15, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillText(String(i + 1), x + 11, y0 + 17);
  });
  ctx.restore();
}

function drawInspector(ctx, world, tide) {
  const x = 20, y = 18, w = 268, h = 108;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 17, 20, 0.82)';
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();

  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.fillText('TIDEPOOL FORGE  ·  SITE', x + 12, y + 22);

  const parts = world ? world.parts.length : 0;
  const joints = world && world.constraints ? world.constraints.constraints.length : 0;
  let mass = 0;
  if (world) for (const p of world.parts) mass += p.mass || 0;
  const phase = tide && tide.getPhase ? tide.getPhase() : 0;
  const level = tide && tide.getWaterHeight ? tide.getWaterHeight() : 0;

  ctx.font = '11px ui-monospace, monospace';
  ctx.fillStyle = PALETTE.textDim;
  ctx.fillText('parts', x + 12, y + 44);
  ctx.fillText('joints', x + 12, y + 62);
  ctx.fillText('mass', x + 12, y + 80);
  ctx.fillText('tide', x + 12, y + 98);
  ctx.fillStyle = PALETTE.text;
  ctx.fillText(String(parts), x + 74, y + 44);
  ctx.fillText(String(joints), x + 74, y + 62);
  ctx.fillText(`${Math.round(mass)} kg`, x + 74, y + 80);
  ctx.fillText(`${phase > 0.5 ? 'ebb' : 'flow'} · ${Math.round(level)}`, x + 74, y + 98);

  // a little tide bar
  const bx = x + 160, by = y + 88, bw = 96, bh = 10;
  ctx.fillStyle = 'rgba(207, 230, 226, 0.15)';
  ctx.fillRect(bx, by, bw, bh);
  const t = tide && tide.getPhase ? (tide.getPhase() % 1) : 0;
  ctx.fillStyle = PALETTE.seaglass;
  ctx.fillRect(bx, by, bw * (0.5 + 0.5 * Math.sin(t * Math.PI * 2)), bh);
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.6)';
  ctx.lineWidth = 1;
  ctx.strokeRect(bx, by, bw, bh);
  ctx.restore();
}

function drawTrials(ctx, width, trialManager) {
  const list = trialManager && trialManager.trials ? trialManager.trials : [];
  const x = width - 330, y = 18, w = 310;
  const h = 34 + list.length * 40 + 10;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 17, 20, 0.82)';
  ctx.strokeStyle = 'rgba(201, 162, 74, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.fill(); ctx.stroke();

  const met = list.filter(t => t.met).length;
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'bold 12px ui-monospace, monospace';
  ctx.fillText(`TRIALS  ·  ${met} / ${list.length} MET`, x + 12, y + 22);

  list.forEach((t, i) => {
    const ty = y + 44 + i * 40;
    ctx.strokeStyle = t.met ? PALETTE.seaglass : 'rgba(159, 176, 173, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.roundRect(x + 12, ty - 11, 14, 14, 3); ctx.stroke();
    if (t.met) {
      ctx.strokeStyle = PALETTE.seaglass;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(x + 15, ty - 4);
      ctx.lineTo(x + 18, ty);
      ctx.lineTo(x + 24, ty - 9);
      ctx.stroke();
    }
    ctx.fillStyle = t.met ? PALETTE.seaglass : PALETTE.text;
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(t.title, x + 34, ty);
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = '9px ui-monospace, monospace';
    ctx.fillText(t.desc, x + 34, ty + 13);
  });
  ctx.restore();
}

function drawTitle(ctx, width, height, time) {
  ctx.fillStyle = 'rgba(6, 12, 15, 0.55)';
  ctx.fillRect(0, 0, width, height);

  // the game's mark: a lantern over a timber frame
  ctx.save();
  ctx.translate(width / 2, 210);
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 150);
  glow.addColorStop(0, 'rgba(255, 226, 150, 0.35)');
  glow.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 150, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7e6b0';
  ctx.fillRect(-16, -22, 32, 44);
  ctx.strokeStyle = PALETTE.tar;
  ctx.lineWidth = 3;
  ctx.strokeRect(-16, -22, 32, 44);
  ctx.beginPath();
  ctx.moveTo(-16, -8); ctx.lineTo(16, -8);
  ctx.moveTo(-16, 8); ctx.lineTo(16, 8);
  ctx.moveTo(0, -22); ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -30, 9, Math.PI * 0.95, Math.PI * 0.05, true); ctx.stroke();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 62px Georgia, "Times New Roman", serif';
  ctx.fillText('TIDEPOOL FORGE', width / 2, 380);
  ctx.fillStyle = PALETTE.brassLight;
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('build against the tide', width / 2, 414);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '14px ui-monospace, monospace';
  ctx.fillText('a physics sandbox on a wet shore: planks, wheels, balloons and cannonballs, and a sea that takes them back', width / 2, 462);

  const pulse = 0.6 + 0.4 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(240, 212, 137, ${pulse})`;
  ctx.font = 'bold 16px ui-monospace, monospace';
  ctx.fillText('press SPACE or click to make a landing', width / 2, 540);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '12px ui-monospace, monospace';
  ctx.fillText('1-7 pick a part   ·   drag an anchor to another to joint it   ·   X cuts a rope   ·   R resets the site', width / 2, 572);
  ctx.textAlign = 'left';
}

// ---------------------------------------------------------------------------
// The scene: one call draws everything, in layers.
// ---------------------------------------------------------------------------
export function renderScene(ctx, width, height, world, tide, toolbar, trialManager, buildManager, gameState = 'play', time = 0) {
  ctx.clearRect(0, 0, width, height);
  const waterY = tide && tide.getWaterHeight ? tide.getWaterHeight() : 470;

  drawSky(ctx, width, height, tide);
  drawFarShore(ctx, width, height);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(camera.zoom, camera.zoom);
  ctx.translate(-camera.x, -camera.y);

  drawSand(ctx, width * 3, height * 3, waterY);
  drawSea(ctx, width * 3, height * 3, waterY, time);

  if (world) {
    // parts first, then the joints over them, then any splashes
    for (const part of world.parts) drawPart(ctx, part);
    drawJoints(ctx, world);
    drawSplashes(ctx, world, waterY, time);
  }

  ctx.restore();

  // The HUD stays in screen space so it never scales away
  drawTideGauge(ctx, height, waterY, tide);
  if (gameState !== 'title') {
    drawInspector(ctx, world, tide);
    drawTrials(ctx, width, trialManager);
    drawToolbar(ctx, width, height, toolbar);
  }
  if (gameState === 'title') drawTitle(ctx, width, height, time);
}
