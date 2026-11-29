// Tidepool Forge: HUD drawing (tide staff, inspector, trials, toolbar, title card)
import { PALETTE } from './palette.js';
import { PART_TYPES } from './parts.js';

function drawTideGauge(ctx, height, waterY, tide) {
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
}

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
      for (let j = 0; j <= 24; j++) {
        const t = j / 24;
        const px = -15 + t * 30, py = Math.sin(t * Math.PI * 2.2) * 6;
        if (j === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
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

  const parts = world && world.parts ? world.parts.length : 0;
  const joints = world && world.constraints && world.constraints.constraints ? world.constraints.constraints.length : 0;
  let mass = 0;
  if (world && world.parts) for (const p of world.parts) mass += p.mass || 0;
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

export function drawHud(ctx, width, height, world, tide, toolbar, trialManager, gameState = 'play', time = 0) {
  const waterY = tide && tide.getWaterHeight ? tide.getWaterHeight() : 470;
  drawTideGauge(ctx, height, waterY, tide);
  if (gameState !== 'title') {
    drawInspector(ctx, world, tide);
    drawTrials(ctx, width, trialManager);
    drawToolbar(ctx, width, height, toolbar);
  }
}

export function drawTitle(ctx, width, height, time) {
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
