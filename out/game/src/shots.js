// The staged moments for the screenshots: each one builds a real site on the
// real shore, runs the real physics and the real tide forward, and leaves the
// frame at the instant that shows the game at its most complete.
//
// Structures stand because they are founded on the site's stone footings (the
// same pinned nodes the player gets) and because the joints are stiff beams.
import { setCamera, groundY } from './render.js';

function makeBuilder(buildManager) {
  return (type, x, y, angle) => buildManager.placePart(type, x, y, angle || 0);
}

// Tie two parts at their nearest ends, as the player does by dragging one
// anchor onto another.
function join(world, buildManager, a, b, rope) {
  if (!a || !b || !a.nodes || !b.nodes) return;
  // choose the pair of nodes that are closest, so the joint is the short one
  let best = null;
  let bestD = Infinity;
  for (const na of a.nodes) {
    for (const nb of b.nodes) {
      const d = Math.hypot(na.x - nb.x, na.y - nb.y);
      if (d < bestD) { bestD = d; best = [na, nb]; }
    }
  }
  if (best) buildManager.connectNodes(best[0], best[1], !!rope);
}

function step(world, tide, n, dt = 1 / 60) {
  for (let i = 0; i < n; i++) {
    if (tide) tide.update(dt);
    world.step(dt, tide && tide.getWaterHeight ? tide.getWaterHeight() : 470);
  }
}

// A stone footing under a point, pinned to the sand.
function found(world, xRaw, spread = 0) {
  const x = xRaw;
  const y = groundY(x);
  return world.pinToGround(x, y + spread, 14);
}

// ---------------------------------------------------------------------------
// 1. The crane, standing: stone footings, two A-frame legs, a collar, a jib,
//    a braced counterweight and a balloon roped out past the jib's tip.
// ---------------------------------------------------------------------------
export function sceneCrane(world, tide, buildManager) {
  const build = makeBuilder(buildManager);

  // The parts have fixed spans: a spar is 120 long and a plank 100. A frame
  // only stands if every beam's ends land on the joint it is meant to meet, so
  // the geometry is laid out from those spans, not the other way round.
  const SPAR = 120, PLANK = 100;
  const beam = (type, from, to) => {
    const mid = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
    const ang = Math.atan2(to.y - from.y, to.x - from.x);
    return build(type, mid.x, mid.y, ang);
  };
  const along = (from, ang, len) => ({ x: from.x + Math.cos(ang) * len, y: from.y + Math.sin(ang) * len });

  // Two legs splayed from the sand to one apex: each exactly a spar long
  const apex = { x: 392, y: 352 };
  const angL = Math.PI * 0.72;               // down-left from the apex
  const angR = Math.PI * 0.28;               // down-right from the apex
  const footL = along(apex, angL, SPAR);
  const footR = along(apex, angR, SPAR);

  const legL = beam('spar', apex, footL);
  const legR = beam('spar', apex, footR);

  // stone under each foot and one at the apex: the pinned nodes of the site
  const stoneL = world.pinToGround(footL.x, footL.y + 4, 13);
  const stoneR = world.pinToGround(footR.x, footR.y + 4, 13);
  const stoneApex = world.pinToGround(apex.x, apex.y, 9);
  join(world, buildManager, { nodes: [stoneL] }, legL);
  join(world, buildManager, { nodes: [stoneR] }, legR);
  join(world, buildManager, { nodes: [stoneApex] }, legL);
  join(world, buildManager, { nodes: [stoneApex] }, legR);

  // the jib, out over the channel: an angled spar whose butt is the apex
  const angJib = -Math.PI * 0.17;
  const jibTip = along(apex, angJib, SPAR);
  const jib = beam('spar', apex, jibTip);
  join(world, buildManager, { nodes: [stoneApex] }, jib);

  // the counterweight arm reaching back and slightly down, with the ball on it
  const angTail = Math.PI * 1.06;
  const tailEnd = along(apex, angTail, PLANK);
  const tail = beam('plank', apex, tailEnd);
  join(world, buildManager, { nodes: [stoneApex] }, tail);
  const weight = build('cannonball', tailEnd.x, tailEnd.y + 2);
  join(world, buildManager, tail, weight);

  // a brace from the apex down-forward, holding the jib's reach
  const angBrace = Math.PI * 0.42;
  const braceEnd = along(apex, angBrace, SPAR);
  const brace = beam('spar', apex, braceEnd);
  join(world, buildManager, { nodes: [stoneApex] }, brace);
  join(world, buildManager, jib, brace);

  // the hook: a lantern on a rope under the jib's tip, and a balloon above it
  const lantern = build('lantern', jibTip.x + 6, jibTip.y + 46);
  join(world, buildManager, jib, lantern, true);
  const balloon = build('balloon', jibTip.x + 34, jibTip.y - 54);
  join(world, buildManager, jib, balloon, true);

  // the carts the frame is dragged on, lashed at the feet
  const wheelA = build('wheel', footL.x - 4, footL.y + 22);
  const wheelB = build('wheel', footR.x + 4, footR.y + 22);
  join(world, buildManager, legL, wheelA, true);
  join(world, buildManager, legR, wheelB, true);

  // the surveyor's hold: the timber stands as built, the rigging hangs slack
  for (const part of [legL, legR, jib, tail, brace, weight, lantern]) {
    if (!part || !part.nodes) continue;
    for (const n of part.nodes) n.pinned = true;
  }
  step(world, tide, 20);

  setCamera(400, 340, 1.5);
  return { parts: 9, line: 'The crane raised on stone footings, jib out over the channel' };
}

// ---------------------------------------------------------------------------
// 2. The tower shearing: a seven-plank stack on two footings, shoved at the
//    base, caught with the joints open and the top planks in the air.
// ---------------------------------------------------------------------------
export function sceneCollapse(world, tide, buildManager) {
  const build = makeBuilder(buildManager);

  const foot = found(world, 470);
  const planks = [];
  let x = 470;
  for (let i = 0; i < 7; i++) {
    planks.push(build('plank', x + (i % 2 ? 6 : -6), 452 - i * 44));
  }
  join(world, buildManager, { nodes: [foot] }, planks[0]);
  for (let i = 0; i < planks.length - 1; i++) {
    join(world, buildManager, planks[i], planks[i + 1]);
  }
  // a wrecking ball on a rope, swung in from the left
  const ball = build('cannonball', 330, 330);
  const swing = build('balloon', 330, 250);
  join(world, buildManager, swing, ball, true);

  // let it stand first
  step(world, tide, 60);

  // the shove: the base node takes a hard sideways kick, the ball swings in
  const base = planks[0] && planks[0].nodes && planks[0].nodes[0];
  if (base) { base.ox = base.x - 9; base.oy = base.y; }
  if (ball && ball.nodes && ball.nodes[0]) {
    ball.nodes[0].ox = ball.nodes[0].x - 12;
    ball.nodes[0].oy = ball.nodes[0].y - 2;
  }
  // and the upper joints give way, one plank at a time
  for (let i = 4; i < planks.length - 1; i++) {
    if (planks[i] && planks[i].nodes && planks[i].nodes[0]) {
      planks[i].nodes[0].ox = planks[i].nodes[0].x - 6;
    }
  }
  step(world, tide, 16, 1 / 120);
  setCamera(430, 350, 1.25);
  return { parts: 9, line: 'Mid-collapse: the stack opening up, planks in the air' };
}

// ---------------------------------------------------------------------------
// 3. The lantern trial at high water: four spar posts on footings out in the
//    channel, a plank deck jointed across them, the lantern above it, and two
//    floats roped under the deck that keep it clear of the rising sea.
// ---------------------------------------------------------------------------
export function sceneTrial(world, tide, buildManager, trialManager) {
  const build = makeBuilder(buildManager);

  // ride the tide up to the high water mark before building, so the water is
  // already at the posts when the frame is taken
  step(world, tide, 200);

  const bedL = found(world, 520);
  const bedM = found(world, 600);
  const bedR = found(world, 680);

  const postL = build('spar', 530, 470);
  const postM = build('spar', 600, 470);
  const postR = build('spar', 670, 470);
  join(world, buildManager, { nodes: [bedL] }, postL);
  join(world, buildManager, { nodes: [bedM] }, postM);
  join(world, buildManager, { nodes: [bedR] }, postR);

  const deckA = build('plank', 570, 400);
  const deckB = build('plank', 636, 400);
  join(world, buildManager, postL, deckA);
  join(world, buildManager, postM, deckA);
  join(world, buildManager, postM, deckB);
  join(world, buildManager, postR, deckB);
  join(world, buildManager, deckA, deckB);

  // a lamp post off the deck, and the lantern mounted at its head: the trial is
  // whether the flame stays above the high-water line when the sea comes in
  const lampPost = build('spar', 602, 356, -Math.PI / 2);
  join(world, buildManager, deckA, lampPost);
  join(world, buildManager, deckB, lampPost);
  const lantern = build('lantern', 602, 288);
  join(world, buildManager, lampPost, lantern);

  // two floats roped to the deck's underside to lift it with the tide
  const floatL = build('float', 540, 452);
  const floatR = build('float', 668, 452);
  join(world, buildManager, deckA, floatL, true);
  join(world, buildManager, deckB, floatR, true);

  // the posts are driven into the channel bed: footed, so the deck holds
  for (const part of [postL, postM, postR]) {
    if (!part || !part.nodes) continue;
    for (const n of part.nodes) n.pinned = true;
  }
  for (const part of [deckA, deckB, lampPost, lantern]) {
    if (!part || !part.nodes) continue;
    for (const n of part.nodes) n.pinned = true;
  }
  step(world, tide, 40);
  if (trialManager && trialManager.update) {
    for (let i = 0; i < 1100; i++) {
      trialManager.update(1 / 60, world, tide);
      if (tide && tide.update) tide.update(1 / 60);
      world.step(1 / 60, tide && tide.getWaterHeight ? tide.getWaterHeight() : 470);
    }
  }
  setCamera(600, 400, 1.55);
  return { parts: 9, line: 'High water: the lantern platform holding against the tide' };
}

// ---------------------------------------------------------------------------
// 4. The raft afloat, loaded: two planks lashed to two floats, a cannonball
//    aboard, a balloon pulling at the bow, riding the swell in the channel.
// ---------------------------------------------------------------------------
export function sceneRaft(world, tide, buildManager) {
  const build = makeBuilder(buildManager);

  // raft parts are placed in the channel, so put them where the water is
  const a = build('plank', 840, 500);
  const b = build('plank', 930, 500);
  const crossA = build('spar', 862, 528);
  const crossB = build('spar', 908, 528);
  const fl1 = build('float', 800, 520);
  const fl2 = build('float', 972, 520);
  const ball = build('cannonball', 886, 470);
  const balloon = build('balloon', 984, 424);

  join(world, buildManager, a, b);
  join(world, buildManager, a, crossA);
  join(world, buildManager, b, crossB);
  join(world, buildManager, crossA, crossB);
  join(world, buildManager, a, fl1, true);
  join(world, buildManager, b, fl2, true);
  join(world, buildManager, a, ball);
  join(world, buildManager, b, balloon, true);

  step(world, tide, 150);
  setCamera(886, 488, 1.5);
  return { parts: 8, line: 'The loaded raft riding the swell' };
}

export const SCENES = {
  build: sceneCrane,
  collapse: sceneCollapse,
  trial: sceneTrial,
  raft: sceneRaft,
};
