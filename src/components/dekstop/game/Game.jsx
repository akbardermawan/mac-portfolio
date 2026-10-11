import { useState, useEffect, useRef } from "react";
import Phaser from "phaser";

import { useSelector, useDispatch } from "react-redux";

import {
  closeWindow,
  focusWindow,
  toggleWindow,
} from "../../../common/store/state/windowSlice.js";

import { IoMdClose } from "react-icons/io";

// Sesuaikan path dengan lokasi config.js kamu
import config from "../../../games/config.js";

const Game = () => {
  // =========================
  // DESKTOP ICON POSITION
  // =========================
  const [position, setPosition] = useState({
    x: 150,
    y: 600,
  });

  const draggingIconRef = useRef(false);
  const iconOffsetRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);

  // =========================
  // REDUX
  // =========================
  const win = useSelector((state) => state.window.windows.game);

  const dispatch = useDispatch();

  // =========================
  // PHASER REFERENCES
  // =========================
  const gameRef = useRef(null);
  const containerRef = useRef(null);

  // =========================
  // ICON DRAG
  // =========================
  const handleIconMouseDown = (e) => {
    if (e.button !== 0) return;

    e.preventDefault();

    draggingIconRef.current = true;
    movedRef.current = false;

    iconOffsetRef.current = {
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!draggingIconRef.current) return;

    movedRef.current = true;

    setPosition({
      x: e.clientX - iconOffsetRef.current.x,
      y: e.clientY - iconOffsetRef.current.y,
    });
  };

  const handleMouseUp = () => {
    draggingIconRef.current = false;
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  // =========================
  // OPEN GAME
  // =========================
  const handleDoubleClick = () => {
    // Jangan membuka game jika ikon sedang digeser
    if (movedRef.current) return;

    dispatch(toggleWindow("game"));
  };

  // =========================
  // INITIALIZE PHASER
  // =========================
  useEffect(() => {
    // Buat game hanya ketika jendela terbuka
    if (!win?.isOpen || !containerRef.current) {
      return;
    }

    // Hindari membuat instance Phaser ganda
    if (gameRef.current) {
      return;
    }

    const gameConfig = {
      ...config,

      // Hubungkan canvas Phaser ke elemen React
      parent: containerRef.current,

      // Ukuran canvas mengikuti container
      scale: {
        ...config.scale,
        mode: Phaser.Scale.RESIZE,
        width: 800,
        height: 600,
      },
    };

    const game = new Phaser.Game(gameConfig);

    gameRef.current = game;

    // Cleanup ketika jendela ditutup atau komponen dilepas
    return () => {
      game.destroy(true);

      if (gameRef.current === game) {
        gameRef.current = null;
      }
    };
  }, [win?.isOpen]);

  // =========================
  // RENDER
  // =========================
  return (
    <div>
      {/* DESKTOP ICON */}
      <div
        style={{
          position: "absolute",
          zIndex: 1000,
          left: position.x,
          top: position.y,
        }}
      >
        <div
          onMouseDown={handleIconMouseDown}
          onDoubleClick={handleDoubleClick}
          className="hidden md:flex flex-col items-center cursor-move select-none"
        >
          <img
            src="./games/head.png"
            alt="RPG Game"
            draggable={false}
            className="cursor-pointer hover:scale-110 active:scale-95 w-17"
          />

          <p className="text-white font-semibold">RPG Game</p>
        </div>
      </div>

      {/* GAME WINDOW */}
      {win?.isOpen && (
        <div
          style={{
            position: "absolute",
            zIndex: win.zIndex,
            left: 0,
            top: 0,
            width: "100vw",
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
          onMouseDown={() => dispatch(focusWindow("game"))}
        >
          {/* HEADER */}
          <div className="shrink-0 w-full flex justify-end items-center px-4 bg-gray-200">
            <button
              onClick={() => dispatch(closeWindow("game"))}
              className="cursor-pointer"
              aria-label="Close game"
            >
              <IoMdClose className="w-10 h-10" />
            </button>
          </div>

          {/* PHASER CONTAINER */}
          <div
            ref={containerRef}
            onMouseDown={() => dispatch(focusWindow("game"))}
            style={{
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              width: "100%",
              overflow: "hidden",
              position: "relative",
            }}
          />
        </div>
      )}
    </div>
  );
};

export default Game;
