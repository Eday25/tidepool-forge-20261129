// Toolbar and Inspector UI rendering for Tidepool Forge
import { PART_TYPES } from './parts.js';

export class Toolbar {
  constructor() {
    this.selectedType = 'plank';
    this.types = Object.keys(PART_TYPES);
  }

  select(type) {
    if (PART_TYPES[type]) {
      this.selectedType = type;
    }
  }

  current() {
    return this.selectedType;
  }

  selectIndex(index) {
    if (index >= 0 && index < this.types.length) {
      this.selectedType = this.types[index];
    }
  }

  get selectedIndex() {
    return this.types.indexOf(this.selectedType);
  }

  render(ctx, width, height, world, tide, trialManager) {
    // --- TOP LEFT INSPECTOR ---
    ctx.save();
    ctx.fillStyle = 'rgba(11, 20, 24, 0.85)';
    ctx.strokeStyle = '#2f4f4f';
    ctx.lineWidth = 2;
    ctx.fillRect(15, 15, 260, 140);
    ctx.strokeRect(15, 15, 260, 140);

    ctx.fillStyle = '#c0c0c0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('TIDEPOOL FORGE INSPECTOR', 25, 38);

    ctx.font = '12px monospace';
    ctx.fillStyle = '#a0a0a0';
    const partsCount = world.parts.length;
    const jointsCount = world.constraints.constraints.length;
    const totalMass = Math.round(world.getTotalMass());
    const phase = tide.getPhase();
    const tideState = phase < 0.25 ? 'Low Tide' : phase < 0.5 ? 'Rising' : phase < 0.75 ? 'High Tide' : 'Ebbing';
    const waterH = Math.round(tide.baseY - tide.getWaterHeight());

    ctx.fillText(`Parts: ${partsCount} | Joints: ${jointsCount}`, 25, 62);
    ctx.fillText(`Total Mass: ${totalMass} kg`, 25, 84);
    ctx.fillText(`Tide: ${tideState} (${Math.round(phase * 100)}%)`, 25, 106);
    ctx.fillText(`Water Height: +${waterH} px`, 25, 128);
    ctx.restore();

    // --- BOTTOM TOOLBAR ---
    const barWidth = 560;
    const barHeight = 64;
    const startX = (width - barWidth) / 2;
    const startY = height - 76;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 25, 30, 0.9)';
    ctx.strokeStyle = '#3a5f5f';
    ctx.lineWidth = 2;
    ctx.fillRect(startX, startY, barWidth, barHeight);
    ctx.strokeRect(startX, startY, barWidth, barHeight);

    const slotWidth = barWidth / this.types.length;
    this.types.forEach((type, i) => {
      const def = PART_TYPES[type];
      const slotX = startX + i * slotWidth;
      const isSelected = this.selectedType === type;

      if (isSelected) {
        ctx.fillStyle = 'rgba(46, 139, 87, 0.3)';
        ctx.fillRect(slotX + 2, startY + 2, slotWidth - 4, barHeight - 4);
        ctx.strokeStyle = '#2e8b57';
        ctx.lineWidth = 2;
        ctx.strokeRect(slotX + 2, startY + 2, slotWidth - 4, barHeight - 4);
      }

      ctx.fillStyle = isSelected ? '#ffffff' : '#b0c4de';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[${i + 1}] ${def.label}`, slotX + slotWidth / 2, startY + 22);

      ctx.fillStyle = '#8fbc8f';
      ctx.font = '10px monospace';
      ctx.fillText(`${def.mass}kg`, slotX + slotWidth / 2, startY + 44);
    });
    ctx.restore();
  }
}
