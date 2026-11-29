// Tidepool Forge: the entry point. It builds the world, runs the fixed-step
// loop, reads the input, and either plays or stages one of the shot moments.
import { PhysicsWorld } from './physics.js';
import { Tide } from './tide.js';
import { Toolbar } from './toolbar.js';
import { TrialManager } from './trials.js';
import { BuildManager } from './build.js';
import { renderScene, camera, setCamera, screenToWorld, worldToScreen, groundY } from './render.js';
import { SCENES } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const width = 1280;
const height = 720;
canvas.width = width;
canvas.height = height;

const world = new PhysicsWorld();
world.groundY = groundY;
const tide = new Tide(height);
const toolbar = new Toolbar();
const trialManager = new TrialManager();
const buildManager = new BuildManager(world);

let gameState = 'title';       // title | play
let clock = 0;
let pointer = { x: 640, y: 360, down: false };
let dragFrom = null;           // a node the player is dragging a joint from

// ---------------------------------------------------------------------------
// Staged moments for the screenshots: ?shot=build|collapse|trial|raft|title
// ---------------------------------------------------------------------------
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

if (shot) {
  if (shot === 'title') {
    gameState = 'title';
    setCamera(640, 400, 1.0);
  } else if (SCENES[shot]) {
    gameState = 'play';
    SCENES[shot](world, tide, buildManager, trialManager);
  } else if (shot === 'play' || shot === 'end') {
    gameState = 'play';
    SCENES.raft(world, tide, buildManager);
  }
  renderScene(ctx, width, height, world, tide, toolbar, trialManager, buildManager, gameState, clock);
  window.__shotReady = true;
} else {
  startLoop();
}

// ---------------------------------------------------------------------------
// The loop: a fixed 1/60 s step, with the picture at whatever the display gives.
// ---------------------------------------------------------------------------
let last = 0;
let acc = 0;
const STEP = 1 / 60;

function startLoop() {
  requestAnimationFrame(frame);
}

function frame(ts) {
  if (!last) last = ts;
  const dt = Math.min(0.1, (ts - last) / 1000);
  last = ts;
  clock += dt;

  if (gameState === 'play') {
    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard < 6) {
      tide.update(STEP);
      world.step(STEP, tide.getWaterHeight());
      trialManager.update(STEP, world, tide);
      acc -= STEP;
      guard++;
    }
  }

  renderScene(ctx, width, height, world, tide, toolbar, trialManager, buildManager, gameState, clock);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------------
// Input: the toolbar, placing parts, dragging joints, cutting ropes, the tide
// ---------------------------------------------------------------------------
function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * width,
    y: ((e.clientY - r.top) / r.height) * height,
  };
}

function nearestNode(sx, sy, radius = 22) {
  const w = screenToWorld(sx, sy);
  let best = null;
  let bestD = radius / camera.zoom;
  for (const n of world.nodes) {
    const d = Math.hypot(n.x - w.x, n.y - w.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(e);
  pointer.x = p.x; pointer.y = p.y;
});

canvas.addEventListener('mousedown', (e) => {
  const p = canvasPoint(e);
  pointer.x = p.x; pointer.y = p.y; pointer.down = true;

  if (gameState === 'title') {
    gameState = 'play';
    setCamera(640, 400, 1.15);
    return;
  }

  if (e.button === 2) {
    // right click: take the part away, with everything hung from it
    const w = screenToWorld(p.x, p.y);
    const part = world.parts.find((pt) => pt.nodes.some((n) => Math.hypot(n.x - w.x, n.y - w.y) < 26));
    if (part) buildManager.removePart(part);
    return;
  }

  const node = nearestNode(p.x, p.y);
  if (node) {
    if (e.shiftKey) {
      // shift-drag: a rope from this anchor
      dragFrom = node;
    } else {
      dragFrom = node;
    }
  } else {
    // placing a part where the pointer stands
    const key = toolbar.current ? toolbar.current() : null;
    const w = screenToWorld(p.x, p.y);
    if (key) buildManager.placePart(key, w.x, w.y);
  }
});

canvas.addEventListener('mouseup', (e) => {
  const p = canvasPoint(e);
  pointer.down = false;
  if (dragFrom) {
    const node = nearestNode(p.x, p.y);
    if (node && node !== dragFrom) buildManager.connectNodes(dragFrom, node, e.shiftKey);
    dragFrom = null;
  }
});

canvas.addEventListener('contextmenu', (e) => e.preventDefault());

window.addEventListener('keydown', (e) => {
  if (e.key >= '1' && e.key <= '7') {
    toolbar.selectIndex(parseInt(e.key, 10) - 1);
  } else if (e.key === 'r' || e.key === 'R') {
    world.nodes.length = 0;
    world.parts.length = 0;
    if (world.constraints && world.constraints.constraints) world.constraints.constraints.length = 0;
    trialManager.reset();
  } else if (e.key === 's' || e.key === 'S') {
    buildManager.saveToURL();
  } else if (e.key === 'l' || e.key === 'L') {
    buildManager.loadFromURL();
  } else if (e.key === ' ') {
    if (gameState === 'title') { gameState = 'play'; setCamera(640, 400, 1.15); }
  } else if (e.key === 'x' || e.key === 'X') {
    // cut the rope nearest the pointer
    if (pointer) {
      const w = screenToWorld(pointer.x, pointer.y);
      const idx = world.constraints.constraints.findIndex((c) => c.isRope &&
        c.nodeA && c.nodeB &&
        Math.hypot((c.nodeA.x + c.nodeB.x) / 2 - w.x, (c.nodeA.y + c.nodeB.y) / 2 - w.y) < 40);
      if (idx !== -1) {
        world.constraints.constraints.splice(idx, 1);
        buildManager.saveToURL();
      }
    }
  }
});
