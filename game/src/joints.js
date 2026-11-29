// Joint and constraint management for Tidepool Forge

export class ConstraintManager {
  constructor() {
    this.constraints = []; // list of distance / structural constraints
    this.ropes = []; // rope specific structures
  }

  addDistanceConstraint(nodeA, nodeB, restLength, stiffness = 1.0, isRope = false, id = null) {
    const c = {
      id: id ?? Math.random().toString(36).substring(2, 9),
      nodeA,
      nodeB,
      restLength: restLength ?? Math.hypot(nodeB.x - nodeA.x, nodeB.y - nodeA.y),
      stiffness,
      isRope,
      broken: false
    };
    this.constraints.push(c);
    return c;
  }

  solve() {
    for (const c of this.constraints) {
      if (c.broken) continue;
      const a = c.nodeA;
      const b = c.nodeB;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy);
      if (dist === 0) continue;
      const diff = (dist - c.restLength) / dist;
      const wA = a.pinned ? 0 : (a.invMass ?? 1);
      const wB = b.pinned ? 0 : (b.invMass ?? 1);
      const wSum = wA + wB;
      if (wSum === 0) continue;

      const correction = diff * c.stiffness;
      if (!a.pinned) {
        a.x += dx * (wA / wSum) * correction;
        a.y += dy * (wA / wSum) * correction;
      }
      if (!b.pinned) {
        b.x -= dx * (wB / wSum) * correction;
        b.y -= dy * (wB / wSum) * correction;
      }

      // Check max tension for ropes or breakable spars
      if (c.maxTension && Math.abs(dist - c.restLength) > c.maxTension) {
        c.broken = true;
      }
    }
  }

  removeForNode(node) {
    this.constraints = this.constraints.filter(c => c.nodeA !== node && c.nodeB !== node);
  }
}
