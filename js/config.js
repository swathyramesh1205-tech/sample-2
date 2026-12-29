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
    VICTORY: "VICTORY",
    GAME_OVER: "GAME_OVER",
  },
  LEVELS: {
    1: {
      name: "Apprentice",
      objective: "Separate 6 ores using 2 collector nodes.",
      rotationSpeed: 0.5,
      nodes: 2,
      drumCount: 4,
      targetSeparations: 6,
      cuckooWeightsActive: false,
    },
    2: {
      name: "Tinkerer",
      objective: "Separate 10 ores across 4 collector nodes.",
      rotationSpeed: 0.75,
      nodes: 4,
      drumCount: 4,
      targetSeparations: 10,
      cuckooWeightsActive: false,
    },
    3: {
      name: "Clockmaker",
      objective: "Navigate cuckoo weights to separate 12 ores.",
      rotationSpeed: 0.95,
      nodes: 8,
      drumCount: 6,
      targetSeparations: 12,
      cuckooWeightsActive: true,
    },
    4: {
      name: "Artificer",
      objective: "Master thermal shifts and separate 15 ores.",
      rotationSpeed: 1.15,
      nodes: 8,
      drumCount: 6,
      targetSeparations: 15,
      cuckooWeightsActive: true,
    },
    5: {
      name: "Grandmaster",
      objective: "Complete the ultimate 20-ore centrifuge challenge.",
      rotationSpeed: 1.3,
      nodes: 8,
      drumCount: 6,
      targetSeparations: 20,
      cuckooWeightsActive: true,
    },
  },
};
