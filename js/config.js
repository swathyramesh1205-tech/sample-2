/**
 * Centralized configuration for G1161: Cuckoo Centrifuge.
 */
export const CONFIG = {
  CANVAS: {
    LOGICAL_WIDTH: 960,
    LOGICAL_HEIGHT: 640,
    BACKGROUND_COLOR: "#0b1120",
  },
  CENTRIFUGE: {
    RADIUS: 180,
    RING_COLOR: "#38bdf8",
    RING_WIDTH: 4,
    ROTATION_SPEED: 0.6, // radians per second
  },
  GAME_STATES: {
    MENU: "MENU",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
  },
  LEVELS: {
    1: {
      name: "Apprentice",
      rotationSpeed: 0.5,
      nodes: 2,
      targetSeparations: 6,
      cuckooWeightsActive: false,
    },
    2: {
      name: "Clockmaker",
      rotationSpeed: 1.0,
      nodes: 8,
      targetSeparations: 12,
      cuckooWeightsActive: true,
    },
    3: {
      name: "Grandmaster",
      rotationSpeed: 1.25,
      nodes: 8,
      targetSeparations: 16,
      cuckooWeightsActive: true,
    },
  },
};
