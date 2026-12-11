(() => {
  "use strict";

  const GAME_CONFIG = Object.freeze({
    TITLE: "BONSAI BOBBIN",
    CODE: "G1242",
    BASE_WIDTH: 1280,
    BASE_HEIGHT: 720,
    MAX_DT: 0.05,
    BG_COLOR: "#18201b",
    ACCENT_COLOR: "#8ec07c",
    TEXT_COLOR: "#f3efe6",
    MUTED_TEXT_COLOR: "#a8b3aa"
  });

  const GameState = Object.freeze({
    MAIN_MENU: "MAIN_MENU",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETED: "LEVEL_COMPLETED",
    GAME_OVER: "GAME_OVER"
  });

  class StateManager {
    constructor(initialState = GameState.MAIN_MENU) {
      this.current = initialState;
      this.previous = null;
      this.stateTime = 0;
    }

    setState(nextState) {
      if (!Object.values(GameState).includes(nextState)) {
        throw new Error(`Invalid game state: ${nextState}`);
      }
      if (this.current === nextState) {
        return;
      }
      this.previous = this.current;
      this.current = nextState;
      this.stateTime = 0;
    }

    is(state) {
      return this.current === state;
    }

    update(dt) {
      this.stateTime += dt;
    }
  }

  class InputManager {
    constructor(canvas) {
      this.canvas = canvas;
      this.keysDown = new Set();
      this.keysPressed = new Set();
      this.pointer = {
        x: GAME_CONFIG.BASE_WIDTH * 0.5,
        y: GAME_CONFIG.BASE_HEIGHT * 0.5,
        isDown: false,
        justPressed: false,
        justReleased: false
      };
      this.bound = false;

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onBlur = this._onBlur.bind(this);
    }

    attach() {
      if (this.bound) {
        return;
      }
      window.addEventListener("keydown", this._onKeyDown);
      window.addEventListener("keyup", this._onKeyUp);
      window.addEventListener("blur", this._onBlur);
      this.canvas.addEventListener("pointerdown", this._onPointerDown);
      window.addEventListener("pointermove", this._onPointerMove);
      window.addEventListener("pointerup", this._onPointerUp);
      this.bound = true;
    }

    detach() {
      if (!this.bound) {
        return;
      }
      window.removeEventListener("keydown", this._onKeyDown);
      window.removeEventListener("keyup", this._onKeyUp);
      window.removeEventListener("blur", this._onBlur);
      this.canvas.removeEventListener("pointerdown", this._onPointerDown);
      window.removeEventListener("pointermove", this._onPointerMove);
      window.removeEventListener("pointerup", this._onPointerUp);
      this.bound = false;
    }

    _toCanvasCoords(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return { x: this.pointer.x, y: this.pointer.y };
      }
      const scaleX = GAME_CONFIG.BASE_WIDTH / rect.width;
      const scaleY = GAME_CONFIG.BASE_HEIGHT / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    _onKeyDown(event) {
      if (!this.keysDown.has(event.code)) {
        this.keysPressed.add(event.code);
      }
      this.keysDown.add(event.code);
    }

    _onKeyUp(event) {
      this.keysDown.delete(event.code);
    }

    _onPointerDown(event) {
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.isDown = true;
      this.pointer.justPressed = true;
    }

    _onPointerMove(event) {
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
    }

    _onPointerUp(event) {
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      if (this.pointer.isDown) {
        this.pointer.justReleased = true;
      }
      this.pointer.isDown = false;
    }

    _onBlur() {
      this.keysDown.clear();
      this.keysPressed.clear();
      this.pointer.isDown = false;
      this.pointer.justPressed = false;
      this.pointer.justReleased = false;
    }

    wasKeyPressed(code) {
      return this.keysPressed.has(code);
    }

    endFrame() {
      this.keysPressed.clear();
      this.pointer.justPressed = false;
      this.pointer.justReleased = false;
    }
  }

  class BaseSystem {
    constructor(name) {
      this.name = name;
      this.enabled = true;
    }

    reset() {}
    update(_dt, _context) {}
    render(_ctx, _context) {}
  }

  class PlayerInteractionSystem extends BaseSystem {
    constructor() {
      super("PlayerInteractionSystem");
    }
  }

  class BobbinArraySystem extends BaseSystem {
    constructor() {
      super("BobbinArraySystem");
      this.bobbins = [];
    }

    reset() {
      this.bobbins = [];
    }
  }

  class ThreadResourceSystem extends BaseSystem {
    constructor() {
      super("ThreadResourceSystem");
      this.threadLength = 0;
      this.maxThreadLength = 100;
    }

    reset() {
      this.threadLength = this.maxThreadLength;
    }
  }

  class ThreadPhysicsSystem extends BaseSystem {
    constructor() {
      super("ThreadPhysicsSystem");
      this.segments = [];
    }

    reset() {
      this.segments = [];
    }
  }

  class AngledBumperCollisionSystem extends BaseSystem {
    constructor() {
      super("AngledBumperCollisionSystem");
      this.bumpers = [];
    }

    reset() {
      this.bumpers = [];
    }
  }

  class SeamPatternObjectiveSystem extends BaseSystem {
    constructor() {
      super("SeamPatternObjectiveSystem");
      this.objectives = [];
    }

    reset() {
      this.objectives = [];
    }
  }

  class BranchKnotHazardSystem extends BaseSystem {
    constructor() {
      super("BranchKnotHazardSystem");
      this.hazards = [];
    }

    reset() {
      this.hazards = [];
    }
  }

  class ScoreHudSystem extends BaseSystem {
    constructor() {
      super("ScoreHudSystem");
      this.score = 0;
      this.level = 1;
    }

    reset() {
      this.score = 0;
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING) && !context.state.is(GameState.PAUSED)) {
        return;
      }
      ctx.save();
      ctx.fillStyle = GAME_CONFIG.TEXT_COLOR;
      ctx.font = "600 18px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(`LEVEL ${this.level}`, 28, 38);
      ctx.textAlign = "right";
      ctx.fillText(`SCORE ${this.score}`, GAME_CONFIG.BASE_WIDTH - 28, 38);
      ctx.restore();
    }
  }

  class AudioVisualEffectsSystem extends BaseSystem {
    constructor() {
      super("AudioVisualEffectsSystem");
      this.particles = [];
    }

    reset() {
      this.particles = [];
    }
  }

  class BonsaiBobbinGame {
    constructor(canvasId) {
      this.canvas = document.getElementById(canvasId);
      if (!this.canvas) {
        throw new Error(`Canvas element #${canvasId} not found.`);
      }
      this.ctx = this.canvas.getContext("2d");
      if (!this.ctx) {
        throw new Error("2D rendering context is unavailable.");
      }

      this.state = new StateManager(GameState.MAIN_MENU);
      this.input = new InputManager(this.canvas);
      this.systems = {
        playerInteraction: new PlayerInteractionSystem(),
        bobbinArrays: new BobbinArraySystem(),
        threadResources: new ThreadResourceSystem(),
        threadPhysics: new ThreadPhysicsSystem(),
        angledBumpers: new AngledBumperCollisionSystem(),
        seamObjectives: new SeamPatternObjectiveSystem(),
        branchKnots: new BranchKnotHazardSystem(),
        scoreHud: new ScoreHudSystem(),
        effects: new AudioVisualEffectsSystem()
      };

      this.rafId = null;
      this.lastTimestamp = 0;
      this.isRunning = false;

      this._onResize = this._onResize.bind(this);
      this._loop = this._loop.bind(this);
    }

    init() {
      this._onResize();
      window.addEventListener("resize", this._onResize);
      this.input.attach();
      this.resetAllSystems();
      this.start();
    }

    destroy() {
      this.stop();
      window.removeEventListener("resize", this._onResize);
      this.input.detach();
    }

    resetAllSystems() {
      Object.values(this.systems).forEach((system) => system.reset());
    }

    _onResize() {
      const shell = this.canvas.parentElement;
      if (!shell) {
        return;
      }
      const availWidth = Math.max(320, shell.clientWidth - 24);
      const availHeight = Math.max(180, shell.clientHeight - 24);
      const targetRatio = GAME_CONFIG.BASE_WIDTH / GAME_CONFIG.BASE_HEIGHT;

      let cssWidth = availWidth;
      let cssHeight = cssWidth / targetRatio;

      if (cssHeight > availHeight) {
        cssHeight = availHeight;
        cssWidth = cssHeight * targetRatio;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.style.width = `${Math.floor(cssWidth)}px`;
      this.canvas.style.height = `${Math.floor(cssHeight)}px`;
      this.canvas.width = Math.floor(GAME_CONFIG.BASE_WIDTH * dpr);
      this.canvas.height = Math.floor(GAME_CONFIG.BASE_HEIGHT * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    start() {
      if (this.isRunning) {
        return;
      }
      this.isRunning = true;
      this.lastTimestamp = performance.now();
      this.rafId = requestAnimationFrame(this._loop);
    }

    stop() {
      if (!this.isRunning) {
        return;
      }
      this.isRunning = false;
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _loop(timestamp) {
      if (!this.isRunning) {
        return;
      }
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      this.lastTimestamp = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), GAME_CONFIG.MAX_DT);

      this.update(dt);
      this.render();
      this.input.endFrame();

      this.rafId = requestAnimationFrame(this._loop);
    }

    _handleStateShortcuts() {
      if (this.input.wasKeyPressed("Enter") || this.input.wasKeyPressed("Space")) {
        if (this.state.is(GameState.MAIN_MENU)) {
          this.state.setState(GameState.LEVEL_SELECT);
        } else if (this.state.is(GameState.LEVEL_SELECT)) {
          this.resetAllSystems();
          this.state.setState(GameState.PLAYING);
        } else if (this.state.is(GameState.LEVEL_COMPLETED) || this.state.is(GameState.GAME_OVER)) {
          this.state.setState(GameState.MAIN_MENU);
        }
      }

      if (this.input.wasKeyPressed("KeyP") || this.input.wasKeyPressed("Escape")) {
        if (this.state.is(GameState.PLAYING)) {
          this.state.setState(GameState.PAUSED);
        } else if (this.state.is(GameState.PAUSED)) {
          this.state.setState(GameState.PLAYING);
        }
      }
    }

    update(dt) {
      this.state.update(dt);
      this._handleStateShortcuts();

      const context = {
        state: this.state,
        input: this.input,
        systems: this.systems
      };

      if (this.state.is(GameState.PLAYING)) {
        Object.values(this.systems).forEach((system) => {
          if (system.enabled) {
            system.update(dt, context);
          }
        });
      }
    }

    render() {
      const ctx = this.ctx;
      ctx.fillStyle = GAME_CONFIG.BG_COLOR;
      ctx.fillRect(0, 0, GAME_CONFIG.BASE_WIDTH, GAME_CONFIG.BASE_HEIGHT);

      const context = {
        state: this.state,
        input: this.input,
        systems: this.systems
      };

      Object.values(this.systems).forEach((system) => {
        if (system.enabled) {
          system.render(ctx, context);
        }
      });

      this._renderStateOverlay(ctx);
    }

    _renderStateOverlay(ctx) {
      ctx.save();
      ctx.textAlign = "center";

      if (this.state.is(GameState.MAIN_MENU)) {
        ctx.fillStyle = GAME_CONFIG.ACCENT_COLOR;
        ctx.font = "700 54px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText(GAME_CONFIG.TITLE, GAME_CONFIG.BASE_WIDTH * 0.5, 290);

        ctx.fillStyle = GAME_CONFIG.MUTED_TEXT_COLOR;
        ctx.font = "500 20px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("Phase 1 Foundation Ready • Press ENTER or SPACE to continue", GAME_CONFIG.BASE_WIDTH * 0.5, 350);
      } else if (this.state.is(GameState.LEVEL_SELECT)) {
        ctx.fillStyle = GAME_CONFIG.TEXT_COLOR;
        ctx.font = "700 40px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("LEVEL SELECTION", GAME_CONFIG.BASE_WIDTH * 0.5, 290);

        ctx.fillStyle = GAME_CONFIG.MUTED_TEXT_COLOR;
        ctx.font = "500 20px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("Press ENTER or SPACE to enter Playing State", GAME_CONFIG.BASE_WIDTH * 0.5, 345);
      } else if (this.state.is(GameState.PAUSED)) {
        ctx.fillStyle = "rgba(12, 16, 14, 0.72)";
        ctx.fillRect(0, 0, GAME_CONFIG.BASE_WIDTH, GAME_CONFIG.BASE_HEIGHT);

        ctx.fillStyle = GAME_CONFIG.TEXT_COLOR;
        ctx.font = "700 44px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("PAUSED", GAME_CONFIG.BASE_WIDTH * 0.5, 340);

        ctx.fillStyle = GAME_CONFIG.MUTED_TEXT_COLOR;
        ctx.font = "500 18px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("Press P or ESC to resume", GAME_CONFIG.BASE_WIDTH * 0.5, 385);
      } else if (this.state.is(GameState.LEVEL_COMPLETED)) {
        ctx.fillStyle = GAME_CONFIG.ACCENT_COLOR;
        ctx.font = "700 44px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("LEVEL COMPLETED", GAME_CONFIG.BASE_WIDTH * 0.5, 330);
      } else if (this.state.is(GameState.GAME_OVER)) {
        ctx.fillStyle = "#e06c75";
        ctx.font = "700 44px 'Segoe UI', system-ui, sans-serif";
        ctx.fillText("GAME OVER", GAME_CONFIG.BASE_WIDTH * 0.5, 330);
      }

      ctx.restore();
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const game = new BonsaiBobbinGame("game-canvas");
    game.init();
  });
})();
