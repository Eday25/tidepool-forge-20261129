// Tidepool Forge: rendering module (thin re-export layer and renderScene orchestrator)
export { PALETTE, camera, setCamera, worldToScreen, screenToWorld, groundY } from './palette.js';
export { drawWorld } from './sea.js';
export { drawHud, drawTitle } from './hud.js';

import { drawWorld } from './sea.js';
import { drawHud, drawTitle } from './hud.js';

export function renderScene(ctx, width, height, world, tide, toolbar, trialManager, buildManager, gameState = 'play', time = 0) {
  ctx.clearRect(0, 0, width, height);

  drawWorld(ctx, width, height, world, tide, time);
  drawHud(ctx, width, height, world, tide, toolbar, trialManager, gameState, time);

  if (gameState === 'title') {
    drawTitle(ctx, width, height, time);
  }
}
