import Phaser from "phaser";

class WorkspaceScene extends Phaser.Scene {
  constructor() {
    super({
      key: "WorkspaceScene",
    });

    this.playerSpeed = 220;
    this.interactionDistance = 110;

    this.workspace = {
      x: 0,
      y: 0,
      width: 0,
      height: 0,
    };

    this.objects = [];
  }

  // =========================================================
  // CREATE
  // =========================================================

  create() {
    this.createWorkspace();

    // Hitung ukuran workspace terlebih dahulu
    this.updateWorkspaceLayout();

    this.createPlayer();
    this.createObjects();
    this.setupInput();
    this.createInteractionText();

    // Dialog box
    this.createDialog();

    // Update layout ketika ukuran canvas berubah
    this.scale.on("resize", this.handleResize, this);

    // Cleanup ketika scene dihentikan/dihancurkan
    this.events.once("shutdown", this.shutdown, this);

    // Pastikan posisi awal benar
    this.updateWorkspaceLayout();
  }

  // =========================================================
  // UPDATE
  // =========================================================

  update(time, delta) {
    this.updatePlayer(delta);
    this.updateInteractionText();
  }

  // =========================================================
  // WORKSPACE
  // =========================================================

  createWorkspace() {
    this.floor = this.add.graphics();
    this.floor.setDepth(-1);

    this.background = this.add
      .rectangle(0, 0, this.scale.width, this.scale.height, 0x111827)
      .setOrigin(0);

    this.workspaceBorder = this.add
      .rectangle(0, 0, 0, 0)
      .setOrigin(0)
      .setStrokeStyle(4, 0x4b5563);

    this.title = this.add
      .text(0, 0, "Akbar Portfolio", {
        fontSize: "32px",
        color: "#ffffff",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    this.background.setDepth(-10);
    this.workspaceBorder.setDepth(0);
    this.title.setDepth(5);
  }

  drawWorkspaceFloor() {
    if (!this.floor || !this.workspace) {
      return;
    }

    const { x, y, width, height } = this.workspace;
    const tileSize = 40;

    this.floor.clear();

    // Lantai berwarna putih
    this.floor.fillStyle(0xffffff, 1);
    this.floor.fillRect(x, y, width, height);

    // Garis ubin berwarna hitam
    this.floor.lineStyle(2, 0xb0b0b0, 1);

    // Garis vertikal
    for (let posX = x + tileSize; posX < x + width; posX += tileSize) {
      this.floor.lineBetween(posX, y, posX, y + height);
    }

    // Garis horizontal
    for (let posY = y + tileSize; posY < y + height; posY += tileSize) {
      this.floor.lineBetween(x, posY, x + width, posY);
    }
  }

  updateWorkspaceLayout() {
    const width = this.scale.width;
    const height = this.scale.height;

    // Workspace maksimal 1200 x 700
    const workspaceWidth = Math.min(width * 0.85, 1200);
    const workspaceHeight = Math.min(height * 0.8, 700);

    const workspaceX = (width - workspaceWidth) / 2;
    const workspaceY = (height - workspaceHeight) / 2;

    this.workspace = {
      x: workspaceX,
      y: workspaceY,
      width: workspaceWidth,
      height: workspaceHeight,
    };

    this.drawWorkspaceFloor();
    // Background
    this.background.setSize(width, height);

    // Border
    this.workspaceBorder
      .setPosition(workspaceX, workspaceY)
      .setSize(workspaceWidth, workspaceHeight);

    // Title
    this.title.setPosition(width / 2, Math.max(25, workspaceY - 35));

    // Update player
    this.updatePlayerBounds();

    // Update objects
    this.updateObjectsPosition();

    // Update interaction
    if (this.player && this.interactionText) {
      this.checkInteraction();
    }
  }

  // =========================================================
  // PLAYER
  // =========================================================

  createPlayer() {
    const centerX = this.workspace.x + this.workspace.width / 2;

    const centerY = this.workspace.y + this.workspace.height / 2;

    this.player = this.add
      .sprite(centerX, centerY, "Player")
      .setOrigin(0.5)
      .setDepth(10);

    this.player.setDisplaySize(100, 120);
  }

  //membuat batas agar player tidak melewati batas
  updatePlayerBounds() {
    if (!this.player) {
      return;
    }

    const padding = 10;

    const halfWidth = this.player.displayWidth / 2;
    const halfHeight = this.player.displayHeight / 2;

    const minX = this.workspace.x + halfWidth + padding;

    const maxX = this.workspace.x + this.workspace.width - halfWidth - padding;

    const minY = this.workspace.y + halfHeight + padding;

    const maxY =
      this.workspace.y + this.workspace.height - halfHeight - padding;

    this.player.x = Phaser.Math.Clamp(this.player.x, minX, maxX);

    this.player.y = Phaser.Math.Clamp(this.player.y, minY, maxY);
  }

  // =========================================================
  // OBJECTS
  // =========================================================

  createObjects() {
    this.objects = [];

    this.createInteractiveObject(
      "projects",
      "PROJECTS",
      "Folder.png",
      0.25,
      0.75,
    );

    this.createInteractiveObject("skills", "SKILLS", "Book.png", 0.75, 0.3);

    this.createInteractiveObject("about", "ABOUT", "Id-card.png", 0.25, 0.25);

    this.createInteractiveObject("work", "WORK", "Computer.png", 0.75, 0.75);

    this.createInteractiveObject("contact", "CONTACT", "Phone.png", 0.9, 0.9);

    this.updateObjectsPosition();
  }

  createInteractiveObject(key, label, icon, relativeX, relativeY) {
    const object = this.add.container(0, 0);

    const iconImage = this.add.image(0, -10, icon).setOrigin(0.5);

    iconImage.setDisplaySize(90, 75);

    const labelText = this.add
      .text(0, 20, label, {
        fontSize: "24px",
        color: "#070707",
        fontStyle: "bold",
      })
      .setOrigin(0.5);

    // Masukkan gambar ke container
    object.add([iconImage, labelText]);

    object.setSize(130, 85);
    object.setDepth(5);

    object.setData({
      key,
      label,
      relativeX,
      relativeY,
    });

    // Simpan objek
    this.objects.push(object);
  }

  updateObjectsPosition() {
    if (!this.objects || !this.workspace) {
      return;
    }

    this.objects.forEach((object) => {
      const relativeX = object.getData("relativeX");
      const relativeY = object.getData("relativeY");

      object.x = this.workspace.x + this.workspace.width * relativeX;

      object.y = this.workspace.y + this.workspace.height * relativeY;
    });
  }

  // Memeriksa apakah player bertabrakan dengan interaction object
  // Memeriksa tabrakan menggunakan hitbox yang lebih kecil
  isCollidingWithObject() {
    if (!this.player || !this.objects) {
      return false;
    }

    // Hitbox player lebih kecil dari ukuran sprite
    const playerBounds = new Phaser.Geom.Rectangle(
      this.player.x - 25,
      this.player.y + 20,
      50,
      35,
    );

    return this.objects.some((object) => {
      // Hitbox objek interaksi diperkecil
      const objectBounds = new Phaser.Geom.Rectangle(
        object.x - 30,
        object.y - 25,
        60,
        50,
      );

      return Phaser.Geom.Intersects.RectangleToRectangle(
        playerBounds,
        objectBounds,
      );
    });
  }

  // Mengembalikan posisi player jika terjadi tabrakan
  resolveObjectCollision(previousX, previousY, axis) {
    if (!this.isCollidingWithObject()) {
      return;
    }

    if (axis === "x") {
      this.player.x = previousX;
    } else if (axis === "y") {
      this.player.y = previousY;
    }
  }

  // =========================================================
  // INPUT
  // =========================================================

  setupInput() {
    if (!this.input.keyboard) {
      console.warn("Keyboard input tidak tersedia.");
      return;
    }

    this.cursors = this.input.keyboard.createCursorKeys();

    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      E: Phaser.Input.Keyboard.KeyCodes.E,
    });
  }

  // =========================================================
  // PLAYER MOVEMENT
  // =========================================================

  updatePlayer(delta) {
    if (!this.player || !this.cursors || !this.keys) {
      return;
    }

    let velocityX = 0;
    let velocityY = 0;

    // Input horizontal
    if (this.cursors.left.isDown || this.keys.A.isDown) {
      velocityX = -1;
    } else if (this.cursors.right.isDown || this.keys.D.isDown) {
      velocityX = 1;
    }

    // Input vertikal
    if (this.cursors.up.isDown || this.keys.W.isDown) {
      velocityY = -1;
    } else if (this.cursors.down.isDown || this.keys.S.isDown) {
      velocityY = 1;
    }

    // Normalisasi gerakan diagonal
    const direction = new Phaser.Math.Vector2(velocityX, velocityY);

    if (direction.lengthSq() > 0) {
      direction.normalize();
    }

    const deltaSeconds = delta / 1000;

    // Simpan posisi awal
    const previousX = this.player.x;
    const previousY = this.player.y;

    // Gerakkan player pada sumbu X terlebih dahulu
    this.player.x += direction.x * this.playerSpeed * deltaSeconds;

    this.resolveObjectCollision(previousX, previousY, "x");

    // Simpan posisi X setelah pemeriksaan tabrakan
    const currentX = this.player.x;

    // Gerakkan player pada sumbu Y
    this.player.y += direction.y * this.playerSpeed * deltaSeconds;

    this.resolveObjectCollision(currentX, previousY, "y");

    // Pilih animasi berdasarkan arah gerakan
    if (velocityX !== 0) {
      this.player.setFlipX(velocityX < 0);
      this.player.anims.play("robot-run", true);
    } else if (velocityY !== 0) {
      this.player.anims.play("robot-climb", true);
    } else {
      this.player.anims.stop();
      this.player.setTexture("Player");
    }

    // Batasi player di dalam workspace
    this.updatePlayerBounds();
  }

  // =========================================================
  // INTERACTION
  // =========================================================

  createInteractionText() {
    this.interactionText = this.add
      .text(0, 0, "", {
        fontSize: "14px",
        color: "#ffffff",
        backgroundColor: "#000000",
        padding: {
          x: 8,
          y: 5,
        },
      })
      .setOrigin(0.5)
      .setDepth(20)
      .setVisible(false);
  }

  checkInteraction() {
    if (!this.player || !this.objects || !this.objects.length) {
      return null;
    }

    let nearestObject = null;
    let nearestDistance = Infinity;

    this.objects.forEach((object) => {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        object.x,
        object.y,
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestObject = object;
      }
    });

    if (nearestObject && nearestDistance <= this.interactionDistance) {
      this.showInteraction(nearestObject);
      return nearestObject;
    }

    this.hideInteraction();

    return null;
  }

  updateInteractionText() {
    const nearestObject = this.checkInteraction();

    if (
      nearestObject &&
      this.keys &&
      Phaser.Input.Keyboard.JustDown(this.keys.E)
    ) {
      this.openObject(nearestObject);
    }
  }

  showInteraction(object) {
    const label = object.getData("label");

    this.interactionText
      .setText(`Press E - ${label}`)
      .setPosition(this.player.x, this.player.y - 45)
      .setVisible(true);
  }

  hideInteraction() {
    if (this.interactionText) {
      this.interactionText.setVisible(false);
    }
  }

  createDialog() {
    const width = this.scale.width;
    const height = this.scale.height;

    // Container dialog
    this.dialogContainer = this.add.container(0, height);

    // Background dialog
    const background = this.add.rectangle(
      width / 2,
      0,
      width - 40,
      150,
      0x111827,
      0.95,
    );

    background.setOrigin(0.5, 0);

    // Judul
    this.dialogTitle = this.add.text(30, 20, "", {
      fontSize: "24px",
      color: "#ffffff",
      fontStyle: "bold",
    });

    // Isi dialog
    this.dialogText = this.add.text(30, 60, "", {
      fontSize: "18px",
      color: "#d1d5db",
      wordWrap: {
        width: width - 100,
      },
    });

    // =========================
    // CLOSE BUTTON
    // =========================

    this.closeButton = this.add.text(width - 55, 15, "✕", {
      fontSize: "28px",
      color: "#ffffff",
      fontStyle: "bold",
      backgroundColor: "#374151",
      padding: {
        x: 8,
        y: 4,
      },
    });

    this.closeButton.setOrigin(0.5).setInteractive({ useHandCursor: true });

    // Hover
    this.closeButton.on("pointerover", () => {
      this.closeButton.setColor("#f87171");
    });

    this.closeButton.on("pointerout", () => {
      this.closeButton.setColor("#ffffff");
    });

    // Klik tombol close
    this.closeButton.on("pointerdown", () => {
      this.hideDialog();
    });

    // Masukkan semua ke container
    this.dialogContainer.add([
      background,
      this.dialogTitle,
      this.dialogText,
      this.closeButton,
    ]);

    // Dialog awalnya berada di bawah layar
    this.dialogVisible = false;
  }

  showDialog(title, text) {
    this.dialogTitle.setText(title);
    this.dialogText.setText(text);

    this.dialogVisible = true;

    // Pastikan dialog berada di posisi bawah
    this.dialogContainer.setY(this.scale.height);

    // Animasi naik dari bawah
    this.tweens.add({
      targets: this.dialogContainer,
      y: this.scale.height - 150,
      duration: 400,
      ease: "Power2",
    });
  }
  hideDialog() {
    this.dialogVisible = false;

    this.tweens.add({
      targets: this.dialogContainer,
      y: this.scale.height,
      duration: 300,
      ease: "Power2",
    });
  }
  // =========================================================
  // OPEN OBJECT
  // =========================================================

  openObject(object) {
    const key = object.getData("key");

    console.log("OPEN WINDOW:", key);

    const dialogs = {
      projects: {
        title: "PROJECTS",
        text: "Check out my projects: https://akbardermawanmac.netlify.app/",
      },

      skills: {
        title: "SKILLS",
        text: "I specialize in frontend development using React.js, Vue.js, and Blazor (.NET), as well as backend development with Node.js, Next.js, NestJS, Go (Echo), and ASP.NET Core",
      },

      about: {
        title: "ABOUT",
        text: "Halo, I am a website developer with an educational background in Agricultural Engineering from the University of Jember, Indonesia. Although my career path slightly deviates from my academic background, I chose to focus on enhancing my programming skills, particularly in web development.",
      },
      work: {
        title: "WORK",
        text: "Here you will find information about my experience and work.",
      },

      contact: {
        title: "CONTACT",
        text: "Let's Connect @akbardermawan27.gmail.com",
      },
    };

    const dialog = dialogs[key];

    if (!dialog) {
      console.warn("Dialog tidak ditemukan untuk:", key);
      return;
    }

    this.showDialog(dialog.title, dialog.text);
  }

  // =========================================================
  // RESIZE
  // =========================================================

  handleResize(gameSize) {
    const { width, height } = gameSize;

    this.updateWorkspaceLayout();

    if (this.dialogContainer) {
      this.dialogContainer.setY(this.dialogVisible ? height - 150 : height);

      const background = this.dialogContainer.list[0];

      if (background) {
        background.setPosition(width / 2, 0);
        background.setSize(width - 40, 150);
      }

      this.dialogTitle.setPosition(30, 20);

      this.dialogText.setPosition(30, 60);
      this.dialogText.setWordWrapWidth(width - 100);

      // Posisi tombol close
      this.closeButton.setPosition(width - 55, 25);
    }
  }

  // =========================================================
  // CLEANUP
  // =========================================================

  shutdown() {
    this.scale.off("resize", this.handleResize, this);
  }
}

export default WorkspaceScene;
