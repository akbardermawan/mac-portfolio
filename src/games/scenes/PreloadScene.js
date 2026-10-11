import Phaser from "phaser";

class PreloadScene extends Phaser.Scene {
  constructor() {
    super({
      key: "PreloadScene",
    });
  }

  preload() {
    this.load.image("Computer.png", "/games/genericItem_color_051.png");

    this.load.image("Id-card.png", "/games/genericItem_color_150.png");

    this.load.image("Folder.png", "/games/genericItem_color_036.png");

    this.load.image("Book.png", "/games/genericItem_color_035.png");

    this.load.image("Phone.png", "/games/genericItem_color_065.png");

    this.load.image("Player", "/games/character_robot_hold.png");
    this.load.image("Player-run0", "/games/character_robot_run0.png");
    this.load.image("Player-run1", "/games/character_robot_run1.png");
    this.load.image("Player-run2", "/games/character_robot_run2.png");
    this.load.image("Player-climb0", "/games/character_robot_climb0.png");
    this.load.image("Player-climb1", "/games/character_robot_climb1.png");
  }

  create() {
    // Buat animasi robot berlari
    this.anims.create({
      key: "robot-run",
      frames: [
        { key: "Player-run0" },
        { key: "Player-run1" },
        { key: "Player-run2" },
      ],
      frameRate: 8,
      repeat: -1,
    });
    // Buat animasi robot memanjat atau turun
    this.anims.create({
      key: "robot-climb",
      frames: [{ key: "Player-climb0" }, { key: "Player-climb1" }],
      frameRate: 8,
      repeat: -1,
    });

    this.scene.start("WorkspaceScene");
  }
}

export default PreloadScene;
