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
    INSTRUCTIONS: "INSTRUCTIONS",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER"
  });

  const GAME_STATE_TRANSITIONS = Object.freeze({
    [GameState.MAIN_MENU]: [GameState.INSTRUCTIONS, GameState.LEVEL_SELECT],
    [GameState.INSTRUCTIONS]: [GameState.MAIN_MENU, GameState.LEVEL_SELECT],
    [GameState.LEVEL_SELECT]: [GameState.MAIN_MENU, GameState.INSTRUCTIONS, GameState.PLAYING],
    [GameState.PLAYING]: [
      GameState.PAUSED,
      GameState.LEVEL_COMPLETE,
      GameState.GAME_OVER,
      GameState.LEVEL_SELECT,
      GameState.MAIN_MENU
    ],
    [GameState.PAUSED]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.MAIN_MENU],
    [GameState.LEVEL_COMPLETE]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.MAIN_MENU],
    [GameState.GAME_OVER]: [GameState.PLAYING, GameState.LEVEL_SELECT, GameState.MAIN_MENU]
  });

  const LEVELS = Object.freeze({
    1: Object.freeze({ name: "Calm Terrace", subtitle: "Guided Starter" }),
    2: Object.freeze({ name: "Knot Challenge", subtitle: "Advanced Terrace" })
  });

  const BOBBIN_LAYOUTS = Object.freeze({
    1: [
      { id: "calm-west", label: "Bobbin 01", x: 410, y: 556, capacity: 84, color: "#b86f54" },
      { id: "calm-center", label: "Bobbin 02", x: 644, y: 566, capacity: 100, color: "#54877d" },
      { id: "calm-east", label: "Bobbin 03", x: 876, y: 550, capacity: 76, color: "#c89b48" }
    ],
    2: [
      { id: "knot-west", label: "Bobbin 01", x: 328, y: 564, capacity: 96, color: "#b86f54" },
      { id: "knot-midwest", label: "Bobbin 02", x: 520, y: 572, capacity: 82, color: "#54877d" },
      { id: "knot-mideast", label: "Bobbin 03", x: 752, y: 568, capacity: 112, color: "#c89b48" },
      { id: "knot-east", label: "Bobbin 04", x: 958, y: 554, capacity: 88, color: "#718951" }
    ]
  });

  const THREAD_MOVE_SPEED = 260;
  const THREAD_POINT_SPACING = 8;

  function formatThreadUnits(value) {
    return String(Math.floor(value + 0.0001));
  }

  class StateManager {
    constructor(initialState = GameState.MAIN_MENU, onStateChange = () => {}) {
      if (!Object.values(GameState).includes(initialState)) {
        throw new Error(`Invalid game state: ${initialState}`);
      }
      this.current = initialState;
      this.previous = null;
      this.stateTime = 0;
      this.onStateChange = onStateChange;
    }

    setState(nextState) {
      if (!Object.values(GameState).includes(nextState)) {
        throw new Error(`Invalid game state: ${nextState}`);
      }
      if (this.current === nextState) {
        return;
      }
      if (!GAME_STATE_TRANSITIONS[this.current].includes(nextState)) {
        throw new Error(`Invalid game state transition: ${this.current} -> ${nextState}`);
      }
      this.previous = this.current;
      this.current = nextState;
      this.stateTime = 0;
      this.onStateChange(nextState, this.previous);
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
      if (event.button !== 0) {
        return;
      }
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
      this.level = 1;
      this.bobbins = [];
      this.selectedBobbinId = null;
      this.hoveredBobbinId = null;
    }

    reset() {
      const layout = BOBBIN_LAYOUTS[this.level];
      this.bobbins = layout.map((bobbin) => ({
        id: bobbin.id,
        label: bobbin.label,
        position: { x: bobbin.x, y: bobbin.y },
        radius: 29,
        threadCapacity: bobbin.capacity,
        remainingThread: bobbin.capacity,
        threadLength: 0,
        isActive: false,
        threadColor: bobbin.color,
        connectedNodeIds: []
      }));
      this.selectedBobbinId = null;
      this.hoveredBobbinId = null;
    }

    setLevel(level) {
      if (!BOBBIN_LAYOUTS[level]) {
        throw new Error(`No bobbin layout configured for level ${level}.`);
      }
      this.level = level;
      this.reset();
    }

    findBobbinAt(x, y) {
      return this.bobbins.find((bobbin) => {
        const dx = x - bobbin.position.x;
        const dy = y - bobbin.position.y;
        return Math.hypot(dx, dy) <= bobbin.radius + 5;
      }) || null;
    }

    getSelectedBobbin() {
      return this.bobbins.find((bobbin) => bobbin.id === this.selectedBobbinId) || null;
    }

    toggleSelectedActivation() {
      const bobbin = this.getSelectedBobbin();
      if (!bobbin || (!bobbin.isActive && bobbin.remainingThread <= 0)) {
        return null;
      }
      bobbin.isActive = !bobbin.isActive;
      return bobbin;
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }
      this.bobbins.forEach((bobbin) => {
        this._renderBobbin(
          ctx,
          bobbin,
          bobbin.id === this.selectedBobbinId,
          bobbin.id === this.hoveredBobbinId,
          context.state.stateTime
        );
      });
    }

    _renderBobbin(ctx, bobbin, isSelected, isHovered, time) {
      const { x, y } = bobbin.position;
      const radius = bobbin.radius;
      ctx.save();
      ctx.translate(x, y);

      if (isSelected || bobbin.isActive) {
        const glow = ctx.createRadialGradient(0, 0, radius * 0.6, 0, 0, radius + 16);
        glow.addColorStop(0, bobbin.isActive ? "rgba(142, 179, 111, 0.36)" : "rgba(235, 203, 119, 0.24)");
        glow.addColorStop(1, "rgba(235, 203, 119, 0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 16, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "rgba(41, 38, 29, 0.28)";
      ctx.beginPath();
      ctx.ellipse(2, 8, radius + 2, radius * 0.84, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#58402a";
      ctx.beginPath();
      ctx.ellipse(0, 4, radius, radius * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      const wood = ctx.createRadialGradient(-radius * 0.36, -radius * 0.42, 2, 0, 0, radius);
      wood.addColorStop(0, "#e4c990");
      wood.addColorStop(0.55, "#bf9861");
      wood.addColorStop(1, "#795436");
      ctx.fillStyle = wood;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 230, 177, 0.64)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 2, Math.PI * 1.05, Math.PI * 1.88);
      ctx.stroke();
      ctx.strokeStyle = "rgba(83, 55, 33, 0.58)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, radius - 3, -Math.PI * 0.08, Math.PI * 0.77);
      ctx.stroke();

      ctx.fillStyle = "#694b32";
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.73, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ddc392";
      ctx.beginPath();
      ctx.arc(0, -1, radius * 0.67, 0, Math.PI * 2);
      ctx.fill();

      ctx.lineWidth = 3;
      [0.59, 0.49, 0.39, 0.29].forEach((scale, index) => {
        ctx.strokeStyle = index % 2 === 0 ? bobbin.threadColor : "rgba(255, 244, 211, 0.9)";
        ctx.beginPath();
        ctx.arc(0, -1, radius * scale, 0, Math.PI * 2);
        ctx.stroke();
      });

      ctx.fillStyle = "#453728";
      ctx.beginPath();
      ctx.arc(0, -1, radius * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(240, 218, 172, 0.72)";
      ctx.beginPath();
      ctx.arc(-2, -3, radius * 0.075, 0, Math.PI * 2);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "rgba(255, 239, 177, 0.98)";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, radius + 6, 0, Math.PI * 2);
        ctx.stroke();
      } else if (isHovered) {
        ctx.strokeStyle = "rgba(255, 248, 218, 0.9)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (bobbin.isActive) {
        const pulse = 0.75 + Math.sin(time * 4) * 0.16;
        ctx.fillStyle = `rgba(157, 199, 121, ${pulse})`;
        ctx.beginPath();
        ctx.arc(radius * 0.68, -radius * 0.67, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(249, 246, 218, 0.9)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      ctx.shadowColor = "rgba(30, 39, 31, 0.8)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#f4ecd3";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(bobbin.label, 0, radius + 13);
      ctx.restore();
    }
  }

  class ThreadResourceSystem extends BaseSystem {
    constructor() {
      super("ThreadResourceSystem");
      this.threadLength = 0;
      this.maxThreadLength = 0;
      this.remainingThread = 0;
      this.bobbinId = null;
    }

    reset() {
      this.threadLength = 0;
      this.maxThreadLength = 0;
      this.remainingThread = 0;
      this.bobbinId = null;
    }

    bindBobbin(bobbin) {
      this.bobbinId = bobbin.id;
      this.threadLength = bobbin.threadLength;
      this.maxThreadLength = bobbin.threadCapacity;
      this.remainingThread = bobbin.remainingThread;
    }

    consume(bobbin, requestedLength) {
      if (this.bobbinId !== bobbin.id) {
        this.bindBobbin(bobbin);
      }

      const consumed = Math.min(
        Math.max(0, requestedLength),
        Math.max(0, bobbin.remainingThread)
      );
      if (consumed === 0) {
        return 0;
      }

      bobbin.remainingThread = Math.max(0, bobbin.remainingThread - consumed);
      bobbin.threadLength += consumed;
      this.threadLength = bobbin.threadLength;
      this.remainingThread = bobbin.remainingThread;
      this.maxThreadLength = bobbin.threadCapacity;
      return consumed;
    }
  }

  class ThreadPhysicsSystem extends BaseSystem {
    constructor() {
      super("ThreadPhysicsSystem");
      this.threads = new Map();
      this.resourceChanged = false;
    }

    reset() {
      this.threads.clear();
      this.resourceChanged = false;
    }

    activateBobbin(bobbin) {
      const thread = this._getOrCreateThread(bobbin);
      thread.isActive = true;
    }

    deactivateBobbin(bobbin) {
      const thread = this.threads.get(bobbin.id);
      if (thread) {
        thread.isActive = false;
      }
    }

    _getOrCreateThread(bobbin) {
      let thread = this.threads.get(bobbin.id);
      if (!thread) {
        const anchor = {
          x: bobbin.position.x,
          y: bobbin.position.y - bobbin.radius * 0.78
        };
        thread = {
          id: `thread-${bobbin.id}`,
          bobbinId: bobbin.id,
          points: [anchor],
          tip: { ...anchor },
          length: bobbin.threadLength,
          remainingLength: bobbin.remainingThread,
          capacity: bobbin.threadCapacity,
          threadColor: bobbin.threadColor,
          isActive: bobbin.isActive
        };
        this.threads.set(bobbin.id, thread);
      }
      return thread;
    }

    update(dt, context) {
      this.resourceChanged = false;
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }

      const bobbin = context.systems.bobbinArrays.getSelectedBobbin();
      if (!bobbin || !bobbin.isActive) {
        return;
      }

      const thread = this._getOrCreateThread(bobbin);
      thread.isActive = true;
      context.systems.threadResources.bindBobbin(bobbin);

      const input = context.input;
      const pointer = input.pointer;
      let target = null;
      if (pointer.isDown) {
        target = {
          x: Math.max(8, Math.min(GAME_CONFIG.BASE_WIDTH - 8, pointer.x)),
          y: Math.max(8, Math.min(GAME_CONFIG.BASE_HEIGHT - 8, pointer.y))
        };
      } else {
        const keys = input.keysDown;
        let dx = Number(keys.has("ArrowRight") || keys.has("KeyD"))
          - Number(keys.has("ArrowLeft") || keys.has("KeyA"));
        let dy = Number(keys.has("ArrowDown") || keys.has("KeyS"))
          - Number(keys.has("ArrowUp") || keys.has("KeyW"));
        const directionLength = Math.hypot(dx, dy);
        if (directionLength > 0) {
          dx /= directionLength;
          dy /= directionLength;
          target = {
            x: thread.tip.x + dx * THREAD_MOVE_SPEED * dt,
            y: thread.tip.y + dy * THREAD_MOVE_SPEED * dt
          };
        }
      }

      if (!target) {
        return;
      }

      const dx = target.x - thread.tip.x;
      const dy = target.y - thread.tip.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 0.01) {
        return;
      }

      const requestedLength = Math.min(distance, THREAD_MOVE_SPEED * dt);
      const previousRemaining = bobbin.remainingThread;
      const consumed = context.systems.threadResources.consume(bobbin, requestedLength);
      if (consumed === 0) {
        return;
      }

      thread.tip = {
        x: thread.tip.x + dx / distance * consumed,
        y: thread.tip.y + dy / distance * consumed
      };
      thread.length = bobbin.threadLength;
      thread.remainingLength = bobbin.remainingThread;

      const lastPoint = thread.points[thread.points.length - 1];
      if (
        Math.hypot(thread.tip.x - lastPoint.x, thread.tip.y - lastPoint.y) >= THREAD_POINT_SPACING ||
        bobbin.remainingThread === 0
      ) {
        thread.points.push({ ...thread.tip });
      }
      this.resourceChanged =
        Math.floor(previousRemaining + 0.0001) !== Math.floor(bobbin.remainingThread + 0.0001);
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }

      const bobbins = context.systems.bobbinArrays.bobbins;
      this.threads.forEach((thread) => {
        const bobbin = bobbins.find((candidate) => candidate.id === thread.bobbinId);
        if (!bobbin) {
          return;
        }
        this._renderThread(ctx, thread, bobbin);
        this._renderWinding(ctx, thread, bobbin);
      });
    }

    _renderThread(ctx, thread, bobbin) {
      if (thread.length <= 0) {
        return;
      }

      const route = thread.points.concat(thread.tip);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(route[0].x, route[0].y);
      for (let index = 1; index < route.length - 1; index += 1) {
        const point = route[index];
        const next = route[index + 1];
        ctx.quadraticCurveTo(
          point.x,
          point.y,
          (point.x + next.x) * 0.5,
          (point.y + next.y) * 0.5
        );
      }
      const tip = route[route.length - 1];
      ctx.lineTo(tip.x, tip.y);

      ctx.shadowColor = "rgba(35, 38, 28, 0.72)";
      ctx.shadowBlur = 5;
      ctx.strokeStyle = "rgba(40, 43, 33, 0.72)";
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.shadowBlur = thread.isActive ? 5 : 1;
      ctx.strokeStyle = thread.threadColor;
      ctx.lineWidth = 2.8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(255, 246, 220, 0.72)";
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.fillStyle = thread.threadColor;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 248, 226, 0.92)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    _renderWinding(ctx, thread, bobbin) {
      if (thread.length <= 0) {
        return;
      }

      const turnProgress = Math.min(5, thread.length / (thread.capacity / 5));
      const windingTurns = Math.ceil(turnProgress);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = 2.8;
      ctx.strokeStyle = thread.threadColor;
      ctx.shadowColor = thread.threadColor;
      ctx.shadowBlur = thread.isActive ? 5 : 2;
      for (let turn = 0; turn < windingTurns; turn += 1) {
        const progress = Math.min(1, turnProgress - turn);
        const radius = bobbin.radius * 0.82 - turn * 2.7;
        if (progress <= 0 || radius <= bobbin.radius * 0.32) {
          continue;
        }
        ctx.beginPath();
        ctx.arc(
          bobbin.position.x,
          bobbin.position.y - 1,
          radius,
          -Math.PI * 0.5,
          -Math.PI * 0.5 + Math.PI * 2 * progress
        );
        ctx.stroke();
      }
      ctx.restore();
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
      if (!context.state.is(GameState.PLAYING)) {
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

      this.menu = {
        panel: document.querySelector(".menu-panel"),
        screen: document.getElementById("menu-screen"),
        playHud: document.getElementById("play-hud"),
        screens: {
          [GameState.MAIN_MENU]: document.getElementById("main-menu-view"),
          [GameState.INSTRUCTIONS]: document.getElementById("instructions-view"),
          [GameState.LEVEL_SELECT]: document.getElementById("level-select-view"),
          [GameState.PLAYING]: document.getElementById("play-hud"),
          [GameState.PAUSED]: document.getElementById("pause-view"),
          [GameState.LEVEL_COMPLETE]: document.getElementById("level-complete-view"),
          [GameState.GAME_OVER]: document.getElementById("game-over-view")
        },
        startButton: document.getElementById("start-game"),
        instructionsBack: document.getElementById("instructions-back"),
        firstLevel: document.querySelector(".level-choice"),
        playingLevelLabel: document.getElementById("playing-level-label"),
        playingTitle: document.getElementById("playing-title"),
        bobbinName: document.getElementById("bobbin-name"),
        bobbinDetail: document.getElementById("bobbin-detail"),
        bobbinMeter: document.getElementById("bobbin-meter"),
        bobbinMeterFill: document.getElementById("bobbin-meter-fill"),
        bobbinActivateButton: document.getElementById("bobbin-activate"),
        pauseButton: document.getElementById("pause-game"),
        resumeButton: document.getElementById("resume-game")
      };
      if (
        !this.menu.panel ||
        !this.menu.screen ||
        !this.menu.playHud ||
        Object.values(this.menu.screens).some((screen) => !screen) ||
        !this.menu.startButton ||
        !this.menu.instructionsBack ||
        !this.menu.firstLevel ||
        !this.menu.playingLevelLabel ||
        !this.menu.playingTitle ||
        !this.menu.bobbinName ||
        !this.menu.bobbinDetail ||
        !this.menu.bobbinMeter ||
        !this.menu.bobbinMeterFill ||
        !this.menu.bobbinActivateButton ||
        !this.menu.pauseButton ||
        !this.menu.resumeButton
      ) {
        throw new Error("One or more game menu elements are missing.");
      }

      this.state = new StateManager(GameState.MAIN_MENU, () => this._syncMenuToState());
      this.currentLevel = null;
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
      this._onMenuClick = this._onMenuClick.bind(this);
      this._updateBobbinInteraction = this._updateBobbinInteraction.bind(this);
      this._menuControlsBound = false;
    }

    init() {
      this._onResize();
      window.addEventListener("resize", this._onResize);
      this.input.attach();
      this._bindMenuControls();
      this.resetAllSystems();
      this._syncMenuToState();
      this.start();
    }

    destroy() {
      this.stop();
      window.removeEventListener("resize", this._onResize);
      this.input.detach();
      this._unbindMenuControls();
    }

    _bindMenuControls() {
      if (this._menuControlsBound) {
        return;
      }
      this.menu.screen.addEventListener("click", this._onMenuClick);
      this.menu.playHud.addEventListener("click", this._onMenuClick);
      this._menuControlsBound = true;
    }

    _unbindMenuControls() {
      if (!this._menuControlsBound) {
        return;
      }
      this.menu.screen.removeEventListener("click", this._onMenuClick);
      this.menu.playHud.removeEventListener("click", this._onMenuClick);
      this._menuControlsBound = false;
    }

    _onMenuClick(event) {
      const button = event.target.closest("button");
      if (!button || (!this.menu.screen.contains(button) && !this.menu.playHud.contains(button))) {
        return;
      }
      if (button.dataset.level) {
        this._selectLevel(Number(button.dataset.level));
        return;
      }

      const actions = {
        "show-levels": () => this._transitionTo(GameState.LEVEL_SELECT),
        "show-instructions": () => this._openInstructions(),
        "return-from-instructions": () => this._returnFromInstructions(),
        "show-menu": () => this._transitionTo(GameState.MAIN_MENU),
        "pause-game": () => this._transitionTo(GameState.PAUSED),
        "resume-game": () => this._transitionTo(GameState.PLAYING),
        "restart-game": () => this._restartLevel(),
        "choose-levels": () => this._transitionTo(GameState.LEVEL_SELECT),
        "restart-complete": () => this._restartLevel(),
        "restart-game-over": () => this._restartLevel(),
        "toggle-bobbin": () => {
          const bobbin = this.systems.bobbinArrays.toggleSelectedActivation();
          if (bobbin) {
            if (bobbin.isActive) {
              this.systems.threadPhysics.activateBobbin(bobbin);
            } else {
              this.systems.threadPhysics.deactivateBobbin(bobbin);
            }
            this.systems.threadResources.bindBobbin(bobbin);
            this._updateBobbinHud();
          }
        }
      };
      const action = actions[button.dataset.action];
      if (action) {
        action();
      }
    }

    _openInstructions() {
      if (this.state.is(GameState.MAIN_MENU) || this.state.is(GameState.LEVEL_SELECT)) {
        this._transitionTo(GameState.INSTRUCTIONS);
      }
    }

    _returnFromInstructions() {
      const previous = this.state.previous;
      const returnState = previous === GameState.LEVEL_SELECT
        ? GameState.LEVEL_SELECT
        : GameState.MAIN_MENU;
      this._transitionTo(returnState);
    }

    _selectLevel(levelNumber) {
      if (!this.state.is(GameState.LEVEL_SELECT) || !LEVELS[levelNumber]) {
        return;
      }
      this.currentLevel = Number(levelNumber);
      this.systems.scoreHud.level = this.currentLevel;
      this.systems.bobbinArrays.setLevel(this.currentLevel);
      this.resetAllSystems();
      this._transitionTo(GameState.PLAYING);
    }

    _restartLevel() {
      if (!this.currentLevel) {
        this._transitionTo(GameState.LEVEL_SELECT);
        return;
      }
      this.resetAllSystems();
      this._transitionTo(GameState.PLAYING);
    }

    _transitionTo(nextState) {
      this.state.setState(nextState);
    }

    _syncMenuToState() {
      const activeScreen = this.menu.screens[this.state.current];
      if (!activeScreen) {
        throw new Error(`No menu screen registered for state: ${this.state.current}`);
      }
      Object.entries(this.menu.screens).forEach(([state, screen]) => {
        screen.hidden = state !== this.state.current;
      });
      this.menu.screen.hidden = this.state.is(GameState.PLAYING);
      this.menu.panel.classList.toggle("state-mode", !this.state.is(GameState.MAIN_MENU));

      if (this.currentLevel && LEVELS[this.currentLevel]) {
        const level = LEVELS[this.currentLevel];
        this.menu.playingLevelLabel.textContent = `LEVEL ${this.currentLevel}  ·  ${level.subtitle.toUpperCase()}`;
        this.menu.playingTitle.textContent = level.name.toUpperCase();
      }
      this._updateBobbinHud();

      const focusTargets = {
        [GameState.MAIN_MENU]: this.menu.startButton,
        [GameState.INSTRUCTIONS]: this.menu.instructionsBack,
        [GameState.LEVEL_SELECT]: this.menu.firstLevel,
        [GameState.PLAYING]: this.menu.pauseButton,
        [GameState.PAUSED]: this.menu.resumeButton,
        [GameState.LEVEL_COMPLETE]: document.getElementById("complete-restart"),
        [GameState.GAME_OVER]: document.getElementById("game-over-restart")
      };
      const focusTarget = focusTargets[this.state.current];
      if (!focusTarget) {
        throw new Error(`No focus target registered for state: ${this.state.current}`);
      }
      focusTarget.focus();
    }

    _updateBobbinHud() {
      const selected = this.systems.bobbinArrays.getSelectedBobbin();
      const activateButton = this.menu.bobbinActivateButton;
      if (!selected) {
        this.menu.bobbinName.textContent = "No bobbin selected";
        this.menu.bobbinDetail.textContent = "Click a bobbin on the terrace to inspect its thread.";
        this.menu.bobbinMeter.hidden = true;
        activateButton.disabled = true;
        activateButton.textContent = "ACTIVATE BOBBIN";
        activateButton.setAttribute("aria-pressed", "false");
        return;
      }

      const status = selected.remainingThread <= 0
        ? (selected.isActive ? "EMPTY" : "DEPLETED")
        : (selected.isActive ? "ACTIVE" : "READY");
      this.menu.bobbinName.textContent = `${selected.label} · ${status}`;
      this.menu.bobbinDetail.textContent =
        `Thread laid: ${formatThreadUnits(selected.threadLength)} · ` +
        `spool: ${formatThreadUnits(selected.remainingThread)} / ${selected.threadCapacity}`;
      this.menu.bobbinMeter.hidden = false;
      this.menu.bobbinMeter.setAttribute("aria-valuemax", String(selected.threadCapacity));
      this.menu.bobbinMeter.setAttribute("aria-valuenow", String(selected.remainingThread));
      this.menu.bobbinMeterFill.style.width = `${(selected.remainingThread / selected.threadCapacity) * 100}%`;
      activateButton.disabled = selected.remainingThread <= 0 && !selected.isActive;
      activateButton.textContent = selected.isActive
        ? "DEACTIVATE BOBBIN"
        : (selected.remainingThread <= 0 ? "SPOOL EMPTY" : "ACTIVATE BOBBIN");
      activateButton.setAttribute("aria-pressed", String(selected.isActive));
    }

    _updateBobbinInteraction() {
      if (!this.state.is(GameState.PLAYING)) {
        this.canvas.style.cursor = "crosshair";
        return;
      }

      const bobbins = this.systems.bobbinArrays;
      const pointer = this.input.pointer;
      const hovered = bobbins.findBobbinAt(pointer.x, pointer.y);
      bobbins.hoveredBobbinId = hovered ? hovered.id : null;
      this.canvas.style.cursor = hovered ? "pointer" : "crosshair";

      if (pointer.justPressed) {
        bobbins.selectedBobbinId = hovered ? hovered.id : null;
        this._updateBobbinHud();
      }
    }

    _handleStateShortcuts() {
      if (this.input.wasKeyPressed("Escape")) {
        if (this.state.is(GameState.INSTRUCTIONS)) {
          this._returnFromInstructions();
        } else if (
          this.state.is(GameState.LEVEL_SELECT) ||
          this.state.is(GameState.GAME_OVER) ||
          this.state.is(GameState.LEVEL_COMPLETE)
        ) {
          this._transitionTo(GameState.MAIN_MENU);
        } else if (this.state.is(GameState.PLAYING)) {
          this._transitionTo(GameState.PAUSED);
        } else if (this.state.is(GameState.PAUSED)) {
          this._transitionTo(GameState.PLAYING);
        }
      }

      if (this.input.wasKeyPressed("KeyP")) {
        if (this.state.is(GameState.PLAYING)) {
          this._transitionTo(GameState.PAUSED);
        } else if (this.state.is(GameState.PAUSED)) {
          this._transitionTo(GameState.PLAYING);
        }
      }
    }

    resetAllSystems() {
      Object.values(this.systems).forEach((system) => system.reset());
    }

    _onResize() {
      const stage = this.canvas.parentElement;
      const shell = stage && stage.parentElement;
      if (!stage || !shell) {
        return;
      }
      const shellStyle = window.getComputedStyle(shell);
      const horizontalPadding = parseFloat(shellStyle.paddingLeft) + parseFloat(shellStyle.paddingRight);
      const verticalPadding = parseFloat(shellStyle.paddingTop) + parseFloat(shellStyle.paddingBottom);
      const availWidth = Math.max(1, shell.clientWidth - horizontalPadding);
      const availHeight = Math.max(1, shell.clientHeight - verticalPadding);
      const targetRatio = GAME_CONFIG.BASE_WIDTH / GAME_CONFIG.BASE_HEIGHT;

      let cssWidth = availWidth;
      let cssHeight = cssWidth / targetRatio;

      if (cssHeight > availHeight) {
        cssHeight = availHeight;
        cssWidth = cssHeight * targetRatio;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stage.style.width = `${Math.floor(cssWidth)}px`;
      stage.style.height = `${Math.floor(cssHeight)}px`;
      this.canvas.width = Math.floor(GAME_CONFIG.BASE_WIDTH * dpr);
      this.canvas.height = Math.floor(GAME_CONFIG.BASE_HEIGHT * dpr);
      this.canvas.style.width = "100%";
      this.canvas.style.height = "100%";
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

    update(dt) {
      this.state.update(dt);
      this._handleStateShortcuts();
      this._updateBobbinInteraction();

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
        if (this.systems.threadPhysics.resourceChanged) {
          this._updateBobbinHud();
        }
      }
    }

    render() {
      const ctx = this.ctx;
      this._renderGarden(ctx);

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

      this._renderGardenSignage(ctx);
    }

    _renderGarden(ctx) {
      const width = GAME_CONFIG.BASE_WIDTH;
      const height = GAME_CONFIG.BASE_HEIGHT;
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#bed7c5");
      sky.addColorStop(0.48, "#dce0c7");
      sky.addColorStop(1, "#e8d9b8");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const sunlight = ctx.createRadialGradient(910, 142, 20, 910, 142, 430);
      sunlight.addColorStop(0, "rgba(255, 247, 211, 0.62)");
      sunlight.addColorStop(1, "rgba(255, 247, 211, 0)");
      ctx.fillStyle = sunlight;
      ctx.fillRect(450, 0, 830, 500);

      ctx.fillStyle = "rgba(255, 247, 217, 0.58)";
      ctx.beginPath();
      ctx.arc(1004, 125, 48, 0, Math.PI * 2);
      ctx.fill();

      this._drawRidge(ctx, [
        [0, 322], [124, 252], [243, 294], [372, 213], [517, 285],
        [659, 232], [810, 293], [977, 217], [1127, 276], [1280, 229]
      ], "#a5c1a8", 0.66);
      this._drawRidge(ctx, [
        [0, 369], [155, 302], [312, 344], [466, 277], [630, 343],
        [798, 291], [965, 352], [1121, 295], [1280, 339]
      ], "#8eae98", 0.44);

      ctx.fillStyle = "rgba(247, 239, 211, 0.28)";
      ctx.beginPath();
      ctx.moveTo(0, 365);
      ctx.bezierCurveTo(250, 332, 380, 392, 650, 355);
      ctx.bezierCurveTo(900, 320, 1040, 378, width, 336);
      ctx.lineTo(width, 420);
      ctx.lineTo(0, 420);
      ctx.closePath();
      ctx.fill();

      this._drawBambooSilhouette(ctx, 22, 415, 0.83, "#718d79", 0.32);
      this._drawBambooSilhouette(ctx, 1242, 410, 0.9, "#718d79", 0.34);
      this._drawCloud(ctx, 352, 166, 0.8);
      this._drawCloud(ctx, 744, 111, 0.58);

      this._drawPlatform(ctx, [
        [71, 421], [248, 383], [470, 421], [470, 465], [248, 505], [71, 464]
      ], "#8e7254", "#c5a77d");
      this._drawPlatform(ctx, [
        [790, 404], [990, 360], [1209, 402], [1209, 450], [990, 493], [790, 451]
      ], "#80694f", "#bda17a");
      this._drawPlatform(ctx, [
        [91, 515], [319, 464], [617, 490], [892, 461], [1185, 512],
        [1185, 579], [891, 631], [601, 604], [319, 633], [91, 580]
      ], "#785f46", "#b2936d");

      this._drawBonsai(ctx, 253, 410, 0.76, false);
      this._drawBonsai(ctx, 1000, 390, 0.67, true);
      this._drawStone(ctx, 132, 426, 25, 13);
      this._drawStone(ctx, 380, 420, 20, 11);
      this._drawStone(ctx, 860, 406, 22, 12);
      this._drawStone(ctx, 1158, 413, 27, 14);
      this._drawLantern(ctx, 434, 482, 0.72);
      this._drawLantern(ctx, 1113, 464, 0.65);
      this._drawGrassTuft(ctx, 161, 467, 0.9);
      this._drawGrassTuft(ctx, 350, 447, 0.72);
      this._drawGrassTuft(ctx, 884, 438, 0.8);
      this._drawGrassTuft(ctx, 1143, 454, 0.82);

      this._drawSteppingStone(ctx, 525, 512, 38, 17, -0.08);
      this._drawSteppingStone(ctx, 602, 510, 34, 15, 0.06);
      this._drawSteppingStone(ctx, 678, 505, 39, 16, -0.04);
      this._drawSteppingStone(ctx, 756, 499, 35, 15, 0.09);
      this._drawSteppingStone(ctx, 833, 493, 33, 14, -0.05);
      this._drawStone(ctx, 266, 524, 20, 10);
      this._drawStone(ctx, 1044, 512, 19, 10);
      this._drawGrassTuft(ctx, 314, 524, 0.8);
      this._drawGrassTuft(ctx, 946, 517, 0.92);
      this._drawGrassTuft(ctx, 1167, 539, 0.76);
      this._drawMossPatches(ctx);

      const vignette = ctx.createRadialGradient(640, 355, 260, 640, 355, 790);
      vignette.addColorStop(0, "rgba(38, 48, 39, 0)");
      vignette.addColorStop(1, "rgba(36, 45, 37, 0.22)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    }

    _drawRidge(ctx, points, color, opacity) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length; i += 1) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.lineTo(GAME_CONFIG.BASE_WIDTH, 475);
      ctx.lineTo(0, 475);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    _drawCloud(ctx, x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = "rgba(255, 250, 230, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 8, 58, 12, 0, 0, Math.PI * 2);
      ctx.ellipse(-28, 2, 24, 15, 0, 0, Math.PI * 2);
      ctx.ellipse(1, -6, 32, 21, 0, 0, Math.PI * 2);
      ctx.ellipse(30, 2, 26, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawBambooSilhouette(ctx, x, baseY, scale, color, opacity) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.strokeStyle = color;
      ctx.lineCap = "round";
      ctx.lineWidth = 5 * scale;
      for (let i = 0; i < 4; i += 1) {
        const stemX = x + (i - 1.5) * 13 * scale;
        const topY = baseY - (150 + (i % 2) * 36) * scale;
        ctx.beginPath();
        ctx.moveTo(stemX, baseY);
        ctx.quadraticCurveTo(stemX + 8 * scale, topY + 68 * scale, stemX, topY);
        ctx.stroke();
        for (let leaf = 0; leaf < 5; leaf += 1) {
          const leafY = topY + (leaf + 1) * 22 * scale;
          const direction = (leaf + i) % 2 === 0 ? 1 : -1;
          ctx.beginPath();
          ctx.moveTo(stemX, leafY);
          ctx.quadraticCurveTo(
            stemX + direction * 34 * scale,
            leafY - 18 * scale,
            stemX + direction * 53 * scale,
            leafY - 13 * scale
          );
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    _drawPlatform(ctx, points, sideColor, topColor) {
      const topPoints = points.map((point) => [point[0], point[1]]);
      const frontPoints = points.map((point) => [point[0], point[1] + 37]);
      const shadow = ctx.createLinearGradient(0, points[0][1], 0, points[0][1] + 75);
      shadow.addColorStop(0, "rgba(38, 43, 34, 0.18)");
      shadow.addColorStop(1, "rgba(38, 43, 34, 0)");
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1] + 14);
      points.forEach((point) => ctx.lineTo(point[0], point[1] + 37));
      ctx.lineTo(points[0][0], points[0][1] + 14);
      ctx.fill();

      ctx.fillStyle = sideColor;
      ctx.beginPath();
      ctx.moveTo(frontPoints[0][0], frontPoints[0][1]);
      frontPoints.slice(1).forEach((point) => ctx.lineTo(point[0], point[1]));
      for (let i = points.length - 1; i >= 0; i -= 1) {
        ctx.lineTo(points[i][0], points[i][1]);
      }
      ctx.closePath();
      ctx.fill();

      const top = ctx.createLinearGradient(0, points[0][1] - 25, 0, points[0][1] + 65);
      top.addColorStop(0, topColor);
      top.addColorStop(1, "#786b4f");
      ctx.fillStyle = top;
      ctx.beginPath();
      ctx.moveTo(topPoints[0][0], topPoints[0][1]);
      topPoints.slice(1).forEach((point) => ctx.lineTo(point[0], point[1]));
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(238, 215, 171, 0.58)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1] + 2);
      for (let i = 1; i < points.length; i += 1) {
        ctx.lineTo(points[i][0], points[i][1] + 2);
      }
      ctx.stroke();
    }

    _drawBonsai(ctx, x, baseY, scale, flip) {
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale((flip ? -1 : 1) * scale, scale);

      ctx.fillStyle = "rgba(47, 42, 31, 0.2)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 77, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#594532";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 21;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.bezierCurveTo(-31, -42, 12, -79, -8, -122);
      ctx.bezierCurveTo(-27, -157, -76, -167, -111, -202);
      ctx.stroke();
      ctx.lineWidth = 15;
      ctx.beginPath();
      ctx.moveTo(-5, -12);
      ctx.bezierCurveTo(16, -58, 43, -79, 45, -123);
      ctx.bezierCurveTo(44, -157, 83, -169, 116, -188);
      ctx.moveTo(1, -75);
      ctx.bezierCurveTo(-25, -103, -65, -110, -88, -145);
      ctx.moveTo(26, -98);
      ctx.bezierCurveTo(70, -112, 88, -136, 91, -165);
      ctx.moveTo(-6, -122);
      ctx.bezierCurveTo(18, -157, 18, -186, 4, -212);
      ctx.stroke();
      ctx.strokeStyle = "rgba(210, 169, 112, 0.46)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-4, -9);
      ctx.bezierCurveTo(-20, -48, 19, -86, 2, -122);
      ctx.stroke();

      const clusters = [
        [-115, -205, 48, 28, "#557b50"],
        [-79, -157, 53, 30, "#71915a"],
        [-35, -184, 48, 31, "#78965d"],
        [3, -218, 48, 30, "#6e8d56"],
        [47, -176, 55, 33, "#78955a"],
        [91, -191, 48, 29, "#58794d"],
        [118, -158, 42, 26, "#718d52"],
        [-98, -125, 39, 25, "#66844f"],
        [-34, -139, 43, 27, "#58794b"],
        [37, -130, 45, 28, "#698950"],
        [88, -133, 41, 26, "#7d9658"],
        [-3, -177, 52, 33, "#75975a"]
      ];
      clusters.forEach((cluster, index) => {
        const [leafX, leafY, radiusX, radiusY, color] = cluster;
        ctx.fillStyle = "rgba(42, 58, 39, 0.14)";
        ctx.beginPath();
        ctx.ellipse(leafX + 2, leafY + 7, radiusX * 0.98, radiusY * 0.82, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(leafX, leafY, radiusX, radiusY, (index % 3 - 1) * 0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(194, 205, 132, 0.3)";
        ctx.beginPath();
        ctx.ellipse(leafX - radiusX * 0.18, leafY - radiusY * 0.32, radiusX * 0.53, radiusY * 0.31, -0.16, Math.PI, Math.PI * 1.94);
        ctx.fill();
        for (let leaf = 0; leaf < 4; leaf += 1) {
          const dotX = leafX + (leaf - 1.5) * radiusX * 0.25;
          const dotY = leafY + ((leaf + index) % 3 - 1) * radiusY * 0.38;
          ctx.fillStyle = leaf % 2 === 0 ? "rgba(204, 211, 142, 0.64)" : "rgba(40, 65, 43, 0.25)";
          ctx.beginPath();
          ctx.ellipse(dotX, dotY, 3.2, 2.2, -0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      ctx.restore();
    }

    _drawStone(ctx, x, y, radiusX, radiusY) {
      ctx.save();
      ctx.fillStyle = "rgba(48, 46, 37, 0.2)";
      ctx.beginPath();
      ctx.ellipse(x + 2, y + 5, radiusX, radiusY * 0.78, 0, 0, Math.PI * 2);
      ctx.fill();
      const stone = ctx.createLinearGradient(x, y - radiusY, x, y + radiusY);
      stone.addColorStop(0, "#b9ad91");
      stone.addColorStop(1, "#726d5c");
      ctx.fillStyle = stone;
      ctx.beginPath();
      ctx.ellipse(x, y, radiusX, radiusY, -0.12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(239, 226, 194, 0.44)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x - 2, y - 2, radiusX * 0.72, radiusY * 0.48, -0.12, Math.PI, Math.PI * 1.9);
      ctx.stroke();
      ctx.restore();
    }

    _drawSteppingStone(ctx, x, y, radiusX, radiusY, rotation) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rotation);
      ctx.fillStyle = "rgba(45, 43, 34, 0.18)";
      ctx.beginPath();
      ctx.ellipse(2, 4, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();
      const stone = ctx.createLinearGradient(0, -radiusY, 0, radiusY);
      stone.addColorStop(0, "#c2b08b");
      stone.addColorStop(1, "#8c8063");
      ctx.fillStyle = stone;
      ctx.beginPath();
      ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(236, 220, 184, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(-1, -2, radiusX * 0.76, radiusY * 0.58, 0, Math.PI, Math.PI * 1.82);
      ctx.stroke();
      ctx.restore();
    }

    _drawGrassTuft(ctx, x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.lineCap = "round";
      ctx.lineWidth = 3;
      const blades = [
        [-9, 0, -16, -18], [-3, 0, -6, -24], [2, 0, 4, -20],
        [7, 0, 15, -23], [10, 0, 19, -13]
      ];
      blades.forEach((blade, index) => {
        ctx.strokeStyle = index % 2 === 0 ? "#516d48" : "#80915a";
        ctx.beginPath();
        ctx.moveTo(blade[0], blade[1]);
        ctx.quadraticCurveTo(blade[2] * 0.55, blade[3] * 0.55, blade[2], blade[3]);
        ctx.stroke();
      });
      ctx.restore();
    }

    _drawLantern(ctx, x, y, scale) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = "rgba(48, 41, 31, 0.19)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#746956";
      ctx.fillRect(-3, -35, 6, 33);
      ctx.fillStyle = "#8c8067";
      ctx.beginPath();
      ctx.moveTo(-16, -34);
      ctx.lineTo(-12, -49);
      ctx.lineTo(12, -49);
      ctx.lineTo(16, -34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#615b4b";
      ctx.fillRect(-12, -33, 24, 16);
      ctx.fillStyle = "rgba(246, 202, 111, 0.78)";
      ctx.fillRect(-6, -30, 12, 10);
      ctx.fillStyle = "#9d8e6e";
      ctx.fillRect(-17, -17, 34, 5);
      ctx.beginPath();
      ctx.moveTo(-19, -49);
      ctx.lineTo(0, -56);
      ctx.lineTo(19, -49);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-3, -58, 6, 4);
      ctx.fillStyle = "rgba(245, 204, 123, 0.13)";
      ctx.beginPath();
      ctx.arc(0, -25, 33, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawMossPatches(ctx) {
      const patches = [
        [183, 500, 33, 8], [295, 487, 27, 7], [410, 502, 34, 7],
        [902, 490, 30, 7], [1067, 485, 42, 8], [206, 578, 58, 10],
        [445, 591, 37, 8], [786, 580, 51, 9], [1000, 589, 42, 8]
      ];
      patches.forEach((patch) => {
        ctx.fillStyle = "rgba(107, 129, 76, 0.47)";
        ctx.beginPath();
        ctx.ellipse(patch[0], patch[1], patch[2], patch[3], 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(191, 190, 123, 0.35)";
        ctx.beginPath();
        ctx.ellipse(patch[0] - patch[2] * 0.18, patch[1] - 2, patch[2] * 0.37, patch[3] * 0.4, -0.12, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    _renderGardenSignage(ctx) {
      ctx.save();
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(36, 52, 43, 0.76)";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.letterSpacing = "2px";
      ctx.fillText("G1242  /  THE GARDEN ARCHIVE", 42, 38);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(45, 59, 47, 0.68)";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("ENVIRONMENT STUDY     •     01", 1238, 38);

      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(34, 47, 38, 0.76)";
      ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("A QUIET PLACE TO GROW", 43, 680);
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(47, 58, 44, 0.7)";
      ctx.font = "500 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("MOSS  •  STONE  •  STILLNESS", 1237, 680);
      ctx.restore();
    }
  }

  window.addEventListener("DOMContentLoaded", () => {
    const game = new BonsaiBobbinGame("game-canvas");
    game.init();
  });
})();
