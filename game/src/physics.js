// Deterministic and stable Verlet physics engine for Tidepool Forge
import { ConstraintManager } from './joints.js';

export class PhysicsWorld {
  constructor() {
    this.nodes = [];
    this.parts = [];
    this.constraints = new ConstraintManager();
    this.gravity = 980; // pixels / s^2 (scaled)
    this.wind = 15; // horizontal wind push
    this.subSteps = 8;
  }

  addNode(x, y, mass = 1, radius = 10, pinned = false) {
    const node = {
      x,
      y,
      ox: x,
      oy: y,
      ax: 0,
      ay: this.gravity,
      mass,
      invMass: mass === 0 || pinned ? 0 : 1 / mass,
      radius,
      pinned
    };
    this.nodes.push(node);
    return node;
  }

  addPart(partData) {
    this.parts.push(partData);
    return partData;
  }

  removePart(part) {
    // Remove its nodes and associated constraints
    if (part.nodes) {
      for (const n of part.nodes) {
        this.constraints.removeForNode(n);
        const idx = this.nodes.indexOf(n);
        if (idx !== -1) this.nodes.splice(idx, 1);
      }
    }
    const pIdx = this.parts.indexOf(part);
    if (pIdx !== -1) this.parts.splice(pIdx, 1);
  }

  step(dt, waterY) {
    const subDt = dt / this.subSteps;
    for (let step = 0; step < this.subSteps; step++) {
      this._updateNodes(subDt, waterY);
      this.constraints.solve();
      this._resolveCollisions(waterY);
    }
  }

  _updateNodes(dt, waterY) {
    for (const n of this.nodes) {
      if (n.pinned) continue;

      // Wind force on balloons / light nodes
      let ax = n.ax + (n.isBalloon ? this.wind * 3 : this.wind * 0.2);
      let ay = n.ay;

      // Buoyancy if submerged below waterY (lower Y is deeper)
      if (n.y > waterY) {
        const depth = n.y - waterY;
        const buoyancyForce = (n.buoyancy ?? 1.0) * depth * 8.0;
        ay -= buoyancyForce;
        // Water drag / damping
        const vx = (n.x - n.ox) / dt;
        const vy = (n.y - n.oy) / dt;
        ax -= vx * 2.5;
        ay -= vy * 2.5;
      }

      const vx = (n.x - n.ox) * 0.99; // velocity damping
      const vy = (n.y - n.oy) * 0.99;

      n.ox = n.x;
      n.oy = n.y;

      n.x += vx + ax * dt * dt;
      n.y += vy + ay * dt * dt;
    }
  }

  _resolveCollisions(waterY) {
    // One ground profile, the same the renderer draws (render.js exports groundY)
    const groundY = this.groundY || ((x) => 470 + Math.sin(x * 0.004) * 10);

    for (const n of this.nodes) {
      if (n.pinned) continue;
      const gy = groundY(n.x);
      if (n.y + n.radius > gy) {
        n.y = gy - n.radius;
        // Ground friction & bounce
        // Coulomb-ish friction on wet sand: most of the slide dies, and the
        // normal bounce is all but gone, so a stack can stand on a slope
        const vx = (n.x - n.ox);
        n.ox = n.x - vx * 0.14;
        const vy = (n.y - n.oy);
        n.oy = n.y + vy * 0.05;
      }

      // Screen bounds
      if (n.x < n.radius) {
        n.x = n.radius;
        n.ox = n.x + (n.x - n.ox) * 0.5;
      }
      if (n.x > 1280 - n.radius) {
        n.x = 1280 - n.radius;
        n.ox = n.x + (n.x - n.ox) * 0.5;
      }
    }
  }

  /**
   * A static footing: a node welded to the sand. Structures need something that
   * will not slide, or every tower falls the moment it is built. The player's
   * own footings are the ones the toolbar plants; these are the site's.
   */
  pinToGround(x, y, radius = 16) {
    const n = this.addNode(x, y, 0, radius, true);
    n.pinned = true;
    n.isFooting = true;
    return n;
  }

  getTotalMass() {
    return this.nodes.reduce((sum, n) => sum + (n.mass || 0), 0);
  }
}
