import Phaser from "phaser";

import BootScene from "./scenes/BootScene.js";
import PreloadScene from "./scenes/PreloadScene.js";
import WorkspaceScene from "./scenes/WorkspaceScene.js";

const config = {
  type: Phaser.AUTO,

  backgroundColor: "#111827",

  scale: {
    mode: Phaser.Scale.RESIZE,
    width: 800,
    height: 600,
  },

  physics: {
    default: "arcade",
    arcade: {
      debug: false,
    },
  },

  scene: [BootScene, PreloadScene, WorkspaceScene],
};

export default config;
