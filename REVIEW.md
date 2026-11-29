# Tidepool Forge Code Review

## Module Summary

- **`game/src/vec.js`**: Provides core 2D vector arithmetic functions for physics and rendering computations. It would fail if vector operations encountered unhandled division by zero or NaN coordinate values.
- **`game/src/physics.js`**: Manages simulation nodes, gravity, wind, buoyancy, velocity damping, and ground collision response. It would fail if numerical instability in sub-stepping caused particles to tunnel or if ground friction lacked rolling resistance for wheels.
- **`game/src/joints.js`**: Handles distance constraints, structural stiff welds, and slack ropes using iterative position-based solving. It would fail if constraints referencing deleted nodes or orphaned ropes remained indefinitely in the constraint list.
- **`game/src/parts.js`**: Defines structural metadata, mass, cost, dimensions, buoyancy, and visual properties for standard building parts and site fittings. It would fail if consumers accessed undefined part types or inconsistent sizing attributes.
- **`game/src/build.js`**: Manages part placement, node welding, part removal, and URL hash serialization/deserialization. It would fail if removing a part left attached constraints dangling or failed to clean up hung components.
- **`game/src/tide.js`**: Maintains the periodic tide clock, phase calculations, and water height adjustments. It would fail if unbounded time accumulation caused floating-point precision loss and water level drift over long play sessions.
- **`game/src/trials.js`**: Evaluates and tracks completion states for the four sandbox trials (lantern dry, channel span, wreck raise, cannon load). It would fail if trial conditions referenced missing properties or failed to reset progress timers on violation.
- **`game/src/toolbar.js`**: Tracks the currently selected building part type for the player. It would fail if part selection indices went out of bounds or desynchronized with the UI renderer.
- **`game/src/render.js`**: Renders the visual scene, shore topography, sea, parts, joints, splash effects, and HUD panels via canvas 2D. It would fail if missing drawing handlers for specific part types caused rendering exceptions.
- **`game/src/shots.js`**: Sets up staged simulation scenes (crane, collapse, trial, raft) for screenshots and initial presentation. It would fail if scene construction referenced invalid node indices or misaligned structural constraints.
- **`game/src/main.js`**: Acts as the application entry point, coordinating the fixed-step game loop, user input listeners, and camera state. It would fail if input event handlers encountered missing DOM elements or unhandled keyboard actions.

## What I Checked

During code review of all modules and `game/index.html`, I investigated potential failure modes and identified the following concrete defects:

1. **Orphaned Constraints & Broken Rope Cutting (`build.js`, `joints.js`, `main.js`)**:
   - Pressing `X` to cut a rope attempts to remove it by passing `{ nodes: [], type: 'rope', ropeConstraint: rope }` to `buildManager.removePart()`. However, `removePart()` searches `world.parts` for the object (which fails) and never removes `ropeConstraint` from `world.constraints.constraints`.
   - Furthermore, when parts or nodes are removed, constraints attached to them or orphaned ropes whose nodes are deleted are never cleaned out of the constraint list.

2. **Wheel and Cart Rolling Friction (`physics.js`, `parts.js`)**:
   - Wheel and cart parts interact with the ground purely via point-particle linear damping, lacking rolling friction or angular/surface traction. Consequently, wheeled structures and carts slide across sand and slopes as if on frictionless ice.

3. **Tide Time Accumulation Drift (`tide.js`)**:
   - The tide clock accumulates `this.time += dt` indefinitely without modulo wrapping against `this.period`. Over extended play sessions, large floating-point numbers can degrade precision in `getPhase()` and cause water height calculations to drift.

4. **Toolbar UI Selection State Desynchronization (`toolbar.js`, `render.js`)**:
   - `render.js` attempts to highlight the active toolbar slot using `toolbar.selectedIndex`. However, the `Toolbar` class in `toolbar.js` (instantiated by `main.js`) tracks `selectedType` and lacks a `selectedIndex` property or getter, causing the UI highlight to remain permanently stuck on the first slot.

5. **Special Parts Rendering and Handling (`parts.js`, `render.js`)**:
   - Special parts such as `cart` and `crate` are defined in `allParts` but lack rendering functions in `render.js` and proper multi-node structures, causing carts placed in the world to fail rendering correctly.

6. **Part Removal Scope (`build.js`)**:
   - `removePart()` removes nodes belonging directly to the part, but does not clean up connected constraints or auxiliary parts anchored to it, leaving dangling constraints.

## Fixes Applied

1. **Rope Cutting & Constraint Cleanup (`build.js`, `joints.js`)**:
   - Fixed `removePart` and added `removeRopeConstraint` / thorough constraint pruning so cutting ropes with `X` and removing parts correctly strips associated constraints from `ConstraintManager`.
2. **Wheel Rolling Friction (`physics.js`)**:
   - Added rolling friction handling for wheel/cart nodes during ground collision resolution in `PhysicsWorld._resolveCollisions`.
3. **Tide Time Wrapping (`tide.js`)**:
   - Wrapped `this.time` modulo `this.period` in `Tide.update` to prevent floating-point precision drift.
4. **Toolbar Selection State Sync (`toolbar.js`)**:
   - Added `selectedIndex` getter/support to `Toolbar` so the HUD renderer correctly highlights the active part slot.
