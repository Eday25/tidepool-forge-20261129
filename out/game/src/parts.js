// Part definitions and properties for Tidepool Forge

export const PART_TYPES = {
  plank: {
    name: 'plank',
    label: 'Plank',
    key: '1',
    mass: 10,
    cost: 1,
    length: 100,
    width: 14,
    buoyancy: 0.2, // low buoyancy
    color: '#8b5a2b', // timber brown
    desc: 'Stiff heavy beam, backbone'
  },
  wheel: {
    name: 'wheel',
    label: 'Wheel',
    key: '2',
    mass: 5,
    cost: 2,
    radius: 20,
    buoyancy: 0.1,
    color: '#2f4f4f', // dark slate
    desc: 'Free-spinning disc with sand grip'
  },
  balloon: {
    name: 'balloon',
    label: 'Balloon',
    key: '3',
    mass: 1,
    cost: 2,
    radius: 18,
    buoyancy: 35.0, // pulls upward hard
    maxTension: 45,
    color: '#cd5c5c', // indian red / sea glass
    desc: 'Buoyant, pulls up, tears if overloaded'
  },
  cannonball: {
    name: 'cannonball',
    label: 'Cannon',
    key: '4',
    mass: 30,
    cost: 3,
    radius: 16,
    buoyancy: -0.5, // sinks fast
    color: '#333333', // heavy iron
    desc: 'Very heavy and dense counterweight'
  },
  spar: {
    name: 'spar',
    label: 'Spar',
    key: '5',
    mass: 2,
    cost: 1,
    length: 120,
    width: 8,
    buoyancy: 0.4,
    color: '#deb887', // light wood
    desc: 'Light long beam, cheap scaffold'
  },
  float: {
    name: 'float',
    label: 'Float',
    key: '6',
    mass: 4,
    cost: 2,
    radius: 22,
    buoyancy: 25.0, // rides tide
    color: '#2e8b57', // sea green drum
    desc: 'Buoyant drum that rides the tide'
  },
  rope: {
    name: 'rope',
    label: 'Rope',
    key: '7',
    mass: 0.5,
    cost: 1,
    length: 80,
    color: '#d2b48c', // tan rope
    desc: 'Flexible chain of links, cut with X'
  }
};

export const SPECIAL_PARTS = {
  lantern: {
    name: 'lantern',
    mass: 3,
    buoyancy: 0.5,
    color: '#ffd700',
    radius: 14,
    desc: 'Keep dry above high tide'
  },
  crate: {
    name: 'crate',
    mass: 12,
    buoyancy: 1.0,
    color: '#a0522d',
    size: 28,
    desc: 'Sunken wreck crate to hoist'
  },
  cart: {
    name: 'cart',
    mass: 15,
    buoyancy: 0.3,
    color: '#708090',
    width: 50,
    height: 30,
    desc: 'Cart with wheel to span channel'
  },
  marker: {
    name: 'marker',
    mass: 1000, // static
    color: '#ff4500',
    radius: 10,
    desc: 'Far marker destination'
  }
};

// The site's own fittings (lantern, crate, cart) are placeable exactly like the
// build parts: one table the build system reads, so nothing is unplaceable.
export const allParts = { ...PART_TYPES, ...SPECIAL_PARTS };
