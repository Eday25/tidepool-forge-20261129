// Build system for Tidepool Forge
import { PART_TYPES, SPECIAL_PARTS, allParts } from './parts.js';

export class BuildManager {
  constructor(world) {
    this.world = world;
    this.gridSize = 20;
    this.mode = 'place'; // 'place', 'connect', 'delete'
    this.draggingAnchor = null;
    this.hoverNode = null;
    this.selectedPart = null;
  }

  snap(val) {
    return Math.round(val / this.gridSize) * this.gridSize;
  }

  findNodeNear(x, y, radius = 15) {
    for (const n of this.world.nodes) {
      const d = Math.hypot(n.x - x, n.y - y);
      if (d <= radius) return n;
    }
    return null;
  }

  findPartNear(x, y) {
    for (const p of this.world.parts) {
      if (p.nodes && p.nodes.length > 0) {
        for (const n of p.nodes) {
          if (Math.hypot(n.x - x, n.y - y) < 25) return p;
        }
      } else if (p.x !== undefined && p.y !== undefined) {
        if (Math.hypot(p.x - x, p.y - y) < 25) return p;
      }
    }
    return null;
  }

  placePart(typeKey, x, y, angle = 0) {
    const def = allParts[typeKey] || PART_TYPES[typeKey] || SPECIAL_PARTS[typeKey];
    if (!def) return null;

    const sx = this.snap(x);
    const sy = this.snap(y);
    // a beam may be laid at any angle: the two ends swing about the centre
    const ca = Math.cos(angle), sa = Math.sin(angle);
    const end = (half, sign) => ({ x: sx + sign * half * ca, y: sy + sign * half * sa });
    const nodes = [];
    const part = {
      type: typeKey,
      mass: def.mass,
      cost: def.cost,
      color: def.color,
      nodes
    };

    if (typeKey === 'plank') {
      const e1 = end(50, -1), e2 = end(50, 1);
      const n1 = this.world.addNode(e1.x, e1.y, def.mass / 2, 12, false);
      const n2 = this.world.addNode(e2.x, e2.y, def.mass / 2, 12, false);
      n1.buoyancy = def.buoyancy;
      n2.buoyancy = def.buoyancy;
      nodes.push(n1, n2);
      this.world.constraints.addDistanceConstraint(n1, n2, 100, 1.0, false);
    } else if (typeKey === 'spar') {
      const e1 = end(60, -1), e2 = end(60, 1);
      const n1 = this.world.addNode(e1.x, e1.y, def.mass / 2, 8, false);
      const n2 = this.world.addNode(e2.x, e2.y, def.mass / 2, 8, false);
      n1.buoyancy = def.buoyancy;
      n2.buoyancy = def.buoyancy;
      nodes.push(n1, n2);
      this.world.constraints.addDistanceConstraint(n1, n2, 120, 1.0, false);
    } else if (typeKey === 'wheel') {
      const n1 = this.world.addNode(sx, sy, def.mass, def.radius, false);
      n1.buoyancy = def.buoyancy;
      n1.isWheel = true;
      nodes.push(n1);
    } else if (typeKey === 'balloon') {
      const n1 = this.world.addNode(sx, sy, def.mass, def.radius, false);
      n1.isBalloon = true;
      n1.buoyancy = def.buoyancy;
      nodes.push(n1);
    } else if (typeKey === 'lantern' || typeKey === 'crate' || typeKey === 'cart') {
      const n1 = this.world.addNode(sx, sy, def.mass, def.radius || 14, false);
      n1.buoyancy = def.buoyancy;
      if (typeKey === 'cart') n1.isWheel = true;
      nodes.push(n1);
    } else if (typeKey === 'cannonball') {
      const n1 = this.world.addNode(sx, sy, def.mass, def.radius, false);
      n1.buoyancy = def.buoyancy;
      nodes.push(n1);
    } else if (typeKey === 'float') {
      const n1 = this.world.addNode(sx, sy, def.mass, def.radius, false);
      n1.buoyancy = def.buoyancy;
      nodes.push(n1);
    } else if (typeKey === 'rope') {
      let prev = null;
      for (let i = 0; i < 4; i++) {
        const n = this.world.addNode(sx + i * 20, sy, def.mass / 4, 6, i === 0);
        n.buoyancy = 0.1;
        nodes.push(n);
        if (prev) {
          this.world.constraints.addDistanceConstraint(prev, n, 20, 0.9, true);
        }
        prev = n;
      }
    }

    this.world.addPart(part);
    this.saveToURL();
    return part;
  }

  /**
   * A joint: two parts tied together at their nearest ends.
   *
   * A single distance constraint makes a hinge, and a hinge lets a beam spin
   * free, so a stack built of hinges folds up the moment it is loaded. A real
   * joint welds two ends: the pair is tied at one shared point and the two
   * neighbouring nodes on each side are cross-tied to it, which pins the
   * relative angle. A rope is a single slack constraint, by design: it bends.
   */
  connectNodes(n1, n2, isRope = false) {
    if (!n1 || !n2 || n1 === n2) return;

    // the rest length of a rope follows the slack the player leaves in it
    const dist = Math.hypot(n2.x - n1.x, n2.y - n1.y);

    if (isRope) {
      this.world.constraints.addDistanceConstraint(n1, n2, Math.max(dist, 40), 0.85, true);
      this.saveToURL();
      return;
    }

    // 1. weld: pull the two ends onto one point
    this.world.constraints.addDistanceConstraint(n1, n2, 1, 1.0, false);

    // 2. the cross-ties that make the weld stiff: each node's siblings are
    //    tied to the other node, so neither beam can rotate about the joint
    const siblings = (node) => this.world.nodes.filter(
      (n) => n !== node && n !== n1 && n !== n2 &&
        Math.hypot(n.x - node.x, n.y - node.y) < 130,
    );
    const aSibs = siblings(n1).slice(0, 2);
    const bSibs = siblings(n2).slice(0, 2);
    for (const s of aSibs) {
      this.world.constraints.addDistanceConstraint(s, n2, Math.hypot(s.x - n2.x, s.y - n2.y), 0.9, false);
    }
    for (const s of bSibs) {
      this.world.constraints.addDistanceConstraint(s, n1, Math.hypot(s.x - n1.x, s.y - n1.y), 0.9, false);
    }
    this.saveToURL();
  }

  removePart(part) {
    if (!part) return;
    const partsToRemove = new Set([part]);
    const removedNodes = new Set();

    let changed = true;
    while (changed) {
      changed = false;
      for (const p of this.world.parts) {
        if (partsToRemove.has(p)) continue;
        let attachedToRemoved = false;
        if (p.nodes) {
          for (const n of p.nodes) {
            for (const c of this.world.constraints.constraints) {
              if ((c.nodeA === n && (removedNodes.has(c.nodeB) || Array.from(partsToRemove).some(pt => pt.nodes && pt.nodes.includes(c.nodeB)))) ||
                  (c.nodeB === n && (removedNodes.has(c.nodeA) || Array.from(partsToRemove).some(pt => pt.nodes && pt.nodes.includes(c.nodeA))))) {
                attachedToRemoved = true;
                break;
              }
            }
            if (attachedToRemoved) break;
          }
        }
        if (attachedToRemoved) {
          partsToRemove.add(p);
          if (p.nodes) {
            for (const n of p.nodes) removedNodes.add(n);
          }
          changed = true;
        }
      }
    }

    if (part.nodes) {
      for (const n of part.nodes) removedNodes.add(n);
    }
    for (const p of partsToRemove) {
      if (p.nodes) {
        for (const n of p.nodes) removedNodes.add(n);
      }
    }

    // (a) also removes every constraint in world.constraints.constraints that names one of the removed nodes
    this.world.constraints.constraints = this.world.constraints.constraints.filter(
      c => !removedNodes.has(c.nodeA) && !removedNodes.has(c.nodeB)
    );

    // Remove nodes from world.nodes
    for (const n of removedNodes) {
      const idx = this.world.nodes.indexOf(n);
      if (idx !== -1) this.world.nodes.splice(idx, 1);
    }

    // Remove parts from world.parts
    this.world.parts = this.world.parts.filter(p => !partsToRemove.has(p));

    // (b) walk world.parts, keep only the parts still connected to a node that is still in world.nodes, and remove the rest. A part with every node gone is always removed.
    this.world.parts = this.world.parts.filter(p => {
      if (!p.nodes || p.nodes.length === 0) return false;
      return p.nodes.some(n => this.world.nodes.includes(n));
    });

    this.saveToURL();
  }

  serialize() {
    const data = {
      nodes: this.world.nodes.map(n => ({ x: n.x, y: n.y, mass: n.mass, radius: n.radius, pinned: n.pinned, isBalloon: n.isBalloon, buoyancy: n.buoyancy })),
      parts: this.world.parts.map(p => ({ type: p.type, mass: p.mass, color: p.color })),
      constraints: this.world.constraints.constraints.map(c => ({
        a: this.world.nodes.indexOf(c.nodeA),
        b: this.world.nodes.indexOf(c.nodeB),
        len: c.restLength,
        rope: c.isRope
      }))
    };
    return encodeURIComponent(JSON.stringify(data));
  }

  deserialize(hash) {
    try {
      if (!hash || hash.length < 2) return;
      const json = JSON.parse(decodeURIComponent(hash.startsWith('#') ? hash.substring(1) : hash));
      this.world.nodes = [];
      this.world.parts = [];
      this.world.constraints.constraints = [];

      const nodeMap = [];
      if (json.nodes) {
        for (const nd of json.nodes) {
          const n = this.world.addNode(nd.x, nd.y, nd.mass, nd.radius, nd.pinned);
          n.isBalloon = nd.isBalloon;
          n.buoyancy = nd.buoyancy;
          nodeMap.push(n);
        }
      }
      if (json.parts) {
        for (const pd of json.parts) {
          this.world.addPart({ type: pd.type, mass: pd.mass, color: pd.color, nodes: [] });
        }
      }
      if (json.constraints) {
        for (const cd of json.constraints) {
          const a = nodeMap[cd.a];
          const b = nodeMap[cd.b];
          if (a && b) {
            this.world.constraints.addDistanceConstraint(a, b, cd.len, 1.0, cd.rope);
          }
        }
      }
    } catch (e) {
      console.warn('Failed to load build from hash:', e);
    }
  }

  saveToURL() {
    try {
      const hash = this.serialize();
      window.location.hash = hash;
    } catch (e) {
      // ignore
    }
  }

  loadFromURL() {
    if (window.location.hash) {
      this.deserialize(window.location.hash);
    }
  }
}
