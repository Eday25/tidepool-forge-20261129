// Trial system for Tidepool Forge

export class TrialManager {
  constructor() {
    this.trials = [
      { id: 1, title: 'Keep the Lantern Dry', desc: 'Hold lantern above high-tide line', met: false, progressTimer: 0 },
      { id: 2, title: 'Span the Channel', desc: 'Get cart/wheel across to far marker', met: false },
      { id: 3, title: 'Raise the Wreck', desc: 'Hoist sunken crate with floats/ropes', met: false },
      { id: 4, title: 'Load the Cannon', desc: 'Cannonball rides raft through full tide', met: false, progressTimer: 0 }
    ];
  }

  update(dt, world, tide) {
    const waterY = tide.getWaterHeight();
    const highTideLine = tide.baseY - tide.highOffset;

    // Trial 1: Lantern dry
    const lanterns = world.parts.filter(p => p.type === 'lantern');
    if (lanterns.length > 0) {
      const l = lanterns[0];
      const y = l.nodes ? l.nodes[0].y : l.y;
      if (y < highTideLine) {
        this.trials[0].progressTimer += dt;
        if (this.trials[0].progressTimer >= 15) { // held for 15s / full tide segment
          this.trials[0].met = true;
        }
      } else {
        this.trials[0].progressTimer = 0;
      }
    }

    // Trial 2: Span channel (cart x > 950)
    const carts = world.parts.filter(p => p.type === 'cart' || p.isCart);
    for (const c of carts) {
      const cx = c.nodes ? c.nodes[0].x : c.x;
      if (cx > 950) {
        this.trials[1].met = true;
      }
    }

    // Trial 3: Raise wreck crate (crate y < 450, initially sunked at ~580)
    const crates = world.parts.filter(p => p.type === 'crate');
    for (const cr of crates) {
      const cy = cr.nodes ? cr.nodes[0].y : cr.y;
      if (cy < 450) {
        this.trials[2].met = true;
      }
    }

    // Trial 4: Load cannonball on raft
    const cannonballs = world.parts.filter(p => p.type === 'cannonball');
    const rafts = world.parts.filter(p => p.type === 'plank' || p.type === 'float');
    if (cannonballs.length > 0 && rafts.length > 0) {
      const cb = cannonballs[0];
      const cbPos = cb.nodes ? cb.nodes[0] : cb;
      for (const r of rafts) {
        const rPos = r.nodes ? r.nodes[0] : r;
        const dist = Math.hypot(cbPos.x - rPos.x, cbPos.y - rPos.y);
        if (dist < 80 && cbPos.y < waterY) {
          this.trials[3].progressTimer += dt;
          if (this.trials[3].progressTimer >= 10) {
            this.trials[3].met = true;
          }
        }
      }
    }
  }

  reset() {
    for (const t of this.trials) {
      t.met = false;
      t.progressTimer = 0;
    }
  }

  getCompletedCount() {
    return this.trials.filter(t => t.met).length;
  }

  render(ctx, width) {
    ctx.save();
    ctx.fillStyle = 'rgba(11, 20, 24, 0.85)';
    ctx.strokeStyle = '#2f4f4f';
    ctx.lineWidth = 2;
    ctx.fillRect(width - 295, 15, 280, 160);
    ctx.strokeRect(width - 295, 15, 280, 160);

    ctx.fillStyle = '#c0c0c0';
    ctx.font = 'bold 13px monospace';
    ctx.fillText(`TRIALS (${this.getCompletedCount()}/4 MET)`, width - 280, 38);

    ctx.font = '11px monospace';
    this.trials.forEach((t, i) => {
      ctx.fillStyle = t.met ? '#2e8b57' : '#a0a0a0';
      const tick = t.met ? '[✓]' : '[ ]';
      ctx.fillText(`${tick} ${t.title}`, width - 280, 62 + i * 26);
      ctx.fillStyle = '#708090';
      ctx.font = '9px monospace';
      ctx.fillText(t.desc, width - 260, 76 + i * 26);
      ctx.font = '11px monospace';
    });
    ctx.restore();
  }
}
