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

  const LEVEL_CONFIGS = Object.freeze({
    1: Object.freeze({
      name: "Calm Terrace",
      subtitle: "Guided Starter",
      objective: "Complete both Calm Current seam nodes before your bobbins run dry.",
      guidance: "Bobbin 02: steer up into the center rail, then right to SEAM 01. Bobbin 03: steer up into the nearby deflector, then left to SEAM 02.",
      bobbins: [
        { id: "calm-west", label: "Bobbin 01", x: 410, y: 556, capacity: 96, color: "#b86f54" },
        { id: "calm-center", label: "Bobbin 02", x: 644, y: 566, capacity: 96, color: "#54877d" },
        { id: "calm-east", label: "Bobbin 03", x: 876, y: 550, capacity: 96, color: "#c89b48" }
      ],
      bumpers: [
        { id: "calm-west-rail", start: { x: 510, y: 493 }, end: { x: 582, y: 541 } },
        { id: "calm-center-rail", start: { x: 610, y: 519 }, end: { x: 681, y: 465 } },
        { id: "calm-east-rail", start: { x: 762, y: 515 }, end: { x: 832, y: 466 } },
        { id: "calm-seam-deflector", start: { x: 888, y: 510 }, end: { x: 864, y: 486 } }
      ],
      seamPattern: {
        name: "Calm Current",
        nodes: [
          { id: "calm-seam-01", label: "SEAM 01", x: 700, y: 500 },
          { id: "calm-seam-02", label: "SEAM 02", x: 830, y: 500 }
        ],
        sections: [
          { from: "calm-seam-01", to: "calm-seam-02" }
        ]
      }
    }),
    2: Object.freeze({
      name: "Knot Challenge",
      fullName: "Knot Challenge – Advanced Terrace",
      subtitle: "Advanced Terrace",
      environment: "knot-terrace",
      objective: "Connect all three Knot Blossom nodes using angled rebounds while conserving four independent spools.",
      guidance: "Watch each thread meter and the amber knot warnings. Save larger spools for longer detours; switch before supplies run low.",
      terraces: [
        {
          points: [[38, 440], [226, 398], [414, 438], [414, 478], [226, 520], [38, 480]],
          sideColor: "#67513f",
          topColor: "#ae8b63"
        },
        {
          points: [[362, 418], [568, 375], [777, 418], [777, 460], [568, 506], [362, 464]],
          sideColor: "#5c4a3e",
          topColor: "#9b7958"
        },
        {
          points: [[748, 438], [990, 394], [1234, 437], [1234, 480], [990, 526], [748, 483]],
          sideColor: "#5c4939",
          topColor: "#a17c55"
        },
        {
          points: [[54, 525], [315, 476], [566, 514], [823, 474], [1226, 526], [1226, 594], [936, 650], [656, 621], [354, 654], [54, 608]],
          sideColor: "#493d38",
          topColor: "#80684d"
        }
      ],
      knotReserves: [
        { x: 455, y: 354, radius: 32 },
        { x: 650, y: 347, radius: 29 },
        { x: 850, y: 354, radius: 32 }
      ],
      branchKnots: [
        {
          id: "overgrowth-west",
          label: "West Branch Knot",
          root: { x: 454, y: 390 },
          destination: { x: 500, y: 474 },
          growthRate: 8,
          warningAt: 50,
          activeAt: 74,
          initialRadius: 6,
          maxRadius: 23,
          startDelay: 0
        },
        {
          id: "overgrowth-center",
          label: "Center Branch Knot",
          root: { x: 650, y: 386 },
          destination: { x: 658, y: 474 },
          growthRate: 7.6,
          warningAt: 44,
          activeAt: 68,
          initialRadius: 6,
          maxRadius: 22,
          startDelay: 4
        },
        {
          id: "overgrowth-east",
          label: "East Branch Knot",
          root: { x: 872, y: 388 },
          destination: { x: 850, y: 460 },
          growthRate: 7.5,
          warningAt: 38,
          activeAt: 58,
          initialRadius: 6,
          maxRadius: 23,
          startDelay: 8
        }
      ],
      bobbins: [
        { id: "knot-west", label: "Bobbin 01", x: 328, y: 564, capacity: 96, color: "#b86f54" },
        { id: "knot-midwest", label: "Bobbin 02", x: 520, y: 572, capacity: 82, color: "#54877d" },
        { id: "knot-mideast", label: "Bobbin 03", x: 752, y: 568, capacity: 112, color: "#c89b48" },
        { id: "knot-east", label: "Bobbin 04", x: 958, y: 554, capacity: 88, color: "#718951" }
      ],
      bumpers: [
        { id: "knot-west-rail", start: { x: 390, y: 510 }, end: { x: 465, y: 458 } },
        { id: "knot-midwest-rail", start: { x: 560, y: 516 }, end: { x: 633, y: 462 } },
        { id: "knot-mideast-rail", start: { x: 694, y: 466 }, end: { x: 765, y: 518 } },
        { id: "knot-east-rail", start: { x: 839, y: 512 }, end: { x: 912, y: 459 } },
        { id: "knot-west-seam-deflector", start: { x: 340, y: 524 }, end: { x: 316, y: 500 } },
        { id: "knot-east-seam-deflector", start: { x: 970, y: 514 }, end: { x: 946, y: 490 } }
      ],
      seamPattern: {
        name: "Knot Blossom",
        nodes: [
          { id: "knot-seam-01", label: "SEAM 01", x: 282, y: 514 },
          { id: "knot-seam-02", label: "SEAM 02", x: 714, y: 530 },
          { id: "knot-seam-03", label: "SEAM 03", x: 912, y: 504 }
        ],
        sections: [
          { from: "knot-seam-01", to: "knot-seam-02" },
          { from: "knot-seam-02", to: "knot-seam-03" },
          { from: "knot-seam-03", to: "knot-seam-01" }
        ]
      }
    })
  });

  const THREAD_MOVE_SPEED = 260;
  const LOW_THREAD_RATIO = 0.25;
  const THREAD_POINT_SPACING = 8;
  const THREAD_COLLISION_RADIUS = 2.5;
  const COLLISION_EPSILON = 0.6;
  const MAX_COLLISIONS_PER_STEP = 4;
  const GEOMETRY_EPSILON = 0.0001;
  const THREAD_CONTROL_KEYS = new Set([
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
    "KeyW", "KeyA", "KeyS", "KeyD"
  ]);

  function dotProduct(a, b) {
    return a.x * b.x + a.y * b.y;
  }

  function formatThreadUnits(value) {
    return String(Math.floor(value + 0.0001));
  }

  function formatRemainingThread(value) {
    return String(value <= GEOMETRY_EPSILON ? 0 : Math.ceil(value - GEOMETRY_EPSILON));
  }

  function findCircleEntry(start, movement, center, radius) {
    const movementLengthSquared = dotProduct(movement, movement);
    if (movementLengthSquared <= GEOMETRY_EPSILON * GEOMETRY_EPSILON) {
      return null;
    }

    const offset = { x: start.x - center.x, y: start.y - center.y };
    const offsetLength = Math.hypot(offset.x, offset.y);
    const constant = dotProduct(offset, offset) - radius * radius;
    if (constant <= GEOMETRY_EPSILON) {
      const normal = offsetLength > GEOMETRY_EPSILON
        ? { x: offset.x / offsetLength, y: offset.y / offsetLength }
        : { x: -movement.x / Math.sqrt(movementLengthSquared), y: -movement.y / Math.sqrt(movementLengthSquared) };
      return dotProduct(movement, normal) < -GEOMETRY_EPSILON
        ? { time: 0, point: { ...start }, normal }
        : null;
    }

    const linear = 2 * dotProduct(offset, movement);
    const discriminant = linear * linear - 4 * movementLengthSquared * constant;
    if (discriminant < 0) {
      return null;
    }

    const time = (-linear - Math.sqrt(discriminant)) / (2 * movementLengthSquared);
    if (time <= GEOMETRY_EPSILON || time > 1) {
      return null;
    }
    const point = {
      x: start.x + movement.x * time,
      y: start.y + movement.y * time
    };
    const normal = {
      x: (point.x - center.x) / radius,
      y: (point.y - center.y) / radius
    };
    return dotProduct(movement, normal) < -GEOMETRY_EPSILON
      ? { time, point, normal }
      : null;
  }

  function distanceToSegment(point, start, end) {
    const segment = { x: end.x - start.x, y: end.y - start.y };
    const lengthSquared = dotProduct(segment, segment);
    if (lengthSquared <= GEOMETRY_EPSILON * GEOMETRY_EPSILON) {
      return Math.hypot(point.x - start.x, point.y - start.y);
    }

    const fromStart = { x: point.x - start.x, y: point.y - start.y };
    const projection = Math.max(0, Math.min(1, dotProduct(fromStart, segment) / lengthSquared));
    const closest = {
      x: start.x + segment.x * projection,
      y: start.y + segment.y * projection
    };
    return Math.hypot(point.x - closest.x, point.y - closest.y);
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
    constructor(canvas, isGameplayActive) {
      this.canvas = canvas;
      this.isGameplayActive = isGameplayActive;
      this.keysDown = new Set();
      this.keysPressed = new Set();
      this.pointer = {
        x: GAME_CONFIG.BASE_WIDTH * 0.5,
        y: GAME_CONFIG.BASE_HEIGHT * 0.5,
        pointerId: null,
        clientX: null,
        clientY: null,
        isDown: false,
        dragX: 0,
        dragY: 0,
        justPressed: false,
        justReleased: false
      };
      this.bound = false;

      this._onKeyDown = this._onKeyDown.bind(this);
      this._onKeyUp = this._onKeyUp.bind(this);
      this._onPointerDown = this._onPointerDown.bind(this);
      this._onPointerMove = this._onPointerMove.bind(this);
      this._onPointerUp = this._onPointerUp.bind(this);
      this._onPointerCancel = this._onPointerCancel.bind(this);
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
      window.addEventListener("pointercancel", this._onPointerCancel);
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
      window.removeEventListener("pointercancel", this._onPointerCancel);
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
        x: Math.max(0, Math.min(GAME_CONFIG.BASE_WIDTH, (clientX - rect.left) * scaleX)),
        y: Math.max(0, Math.min(GAME_CONFIG.BASE_HEIGHT, (clientY - rect.top) * scaleY))
      };
    }

    _onKeyDown(event) {
      const target = event.target instanceof Element ? event.target : null;
      if (
        target &&
        (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']"))
      ) {
        return;
      }
      if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
      }

      if (event.repeat) {
        return;
      }

      const isMovementKey = THREAD_CONTROL_KEYS.has(event.code);
      if (isMovementKey && !this.isGameplayActive()) {
        return;
      }
      if (isMovementKey || (event.code === "Escape" && this.isGameplayActive())) {
        event.preventDefault();
      }
      if (!this.keysDown.has(event.code)) {
        this.keysPressed.add(event.code);
      }
      this.keysDown.add(event.code);
    }

    _onKeyUp(event) {
      this.keysDown.delete(event.code);
    }

    _onPointerDown(event) {
      if (event.button !== 0 || event.isPrimary === false || this.pointer.isDown) {
        return;
      }
      event.preventDefault();
      this.canvas.focus({ preventScroll: true });
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.pointerId = event.pointerId;
      this.pointer.clientX = event.clientX;
      this.pointer.clientY = event.clientY;
      this.pointer.isDown = true;
      this.pointer.dragX = 0;
      this.pointer.dragY = 0;
      this.pointer.justPressed = true;
      if (this.canvas.setPointerCapture) {
        this.canvas.setPointerCapture(event.pointerId);
      }
    }

    _onPointerMove(event) {
      if (this.pointer.isDown && event.pointerId !== this.pointer.pointerId) {
        return;
      }
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      if (this.pointer.isDown) {
        this.pointer.dragX += pos.x - this.pointer.x;
        this.pointer.dragY += pos.y - this.pointer.y;
      }
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.clientX = event.clientX;
      this.pointer.clientY = event.clientY;
    }

    _onPointerUp(event) {
      if (this.pointer.isDown && event.pointerId !== this.pointer.pointerId) {
        return;
      }
      const pos = this._toCanvasCoords(event.clientX, event.clientY);
      if (this.pointer.isDown) {
        this.pointer.dragX += pos.x - this.pointer.x;
        this.pointer.dragY += pos.y - this.pointer.y;
        this.pointer.justReleased = true;
      }
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      this.pointer.clientX = event.clientX;
      this.pointer.clientY = event.clientY;
      this.pointer.isDown = false;
      this.pointer.pointerId = null;
    }

    _onPointerCancel(event) {
      if (!this.pointer.isDown || event.pointerId !== this.pointer.pointerId) {
        return;
      }
      this.pointer.isDown = false;
      this.pointer.pointerId = null;
      this.pointer.dragX = 0;
      this.pointer.dragY = 0;
      this.pointer.justReleased = false;
    }

    _onBlur() {
      this.keysDown.clear();
      this.keysPressed.clear();
      this.pointer.isDown = false;
      this.pointer.pointerId = null;
      this.pointer.clientX = null;
      this.pointer.clientY = null;
      this.pointer.dragX = 0;
      this.pointer.dragY = 0;
      this.pointer.justPressed = false;
      this.pointer.justReleased = false;
    }

    syncPointerAfterResize() {
      if (this.pointer.clientX === null || this.pointer.clientY === null) {
        return;
      }
      const pos = this._toCanvasCoords(this.pointer.clientX, this.pointer.clientY);
      this.pointer.x = pos.x;
      this.pointer.y = pos.y;
      if (this.pointer.isDown) {
        this.pointer.dragX = 0;
        this.pointer.dragY = 0;
      }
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
      const layout = LEVEL_CONFIGS[this.level].bobbins;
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
      if (!LEVEL_CONFIGS[level]) {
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
      if (!bobbin || (!bobbin.isActive && bobbin.remainingThread <= GEOMETRY_EPSILON)) {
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
      const isDepleted = bobbin.remainingThread <= GEOMETRY_EPSILON;
      const isRouted = bobbin.connectedNodeIds.length > 0;
      const isLowThread = !isDepleted &&
        bobbin.remainingThread <= bobbin.threadCapacity * LOW_THREAD_RATIO;
      const status = isRouted
        ? "ROUTED"
        : (isDepleted ? "EMPTY" : (isLowThread ? "LOW" : (bobbin.isActive ? "ACTIVE" : "READY")));
      const statusColor = isRouted
        ? "#9dc984"
        : (isDepleted ? "#e28b73" : (isLowThread ? "#e3ad52" : (bobbin.isActive ? "#a5d080" : "#b9b49b")));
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

      ctx.globalAlpha = isDepleted ? 0.5 : 1;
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

      ctx.globalAlpha = 1;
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

      const indicatorAlpha = bobbin.isActive ? 0.75 + Math.sin(time * 4) * 0.16 : 1;
      ctx.fillStyle = statusColor;
      ctx.globalAlpha = indicatorAlpha;
      ctx.beginPath();
      ctx.arc(radius * 0.68, -radius * 0.67, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "rgba(249, 246, 218, 0.9)";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.shadowColor = "rgba(30, 39, 31, 0.8)";
      ctx.shadowBlur = 4;
      ctx.fillStyle = "#f4ecd3";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(bobbin.label, 0, radius + 13);

      const resourceY = radius + 27;
      const resourcePercent = bobbin.threadCapacity > 0
        ? Math.max(0, Math.min(1, bobbin.remainingThread / bobbin.threadCapacity))
        : 0;
      ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(27, 35, 29, 0.78)";
      ctx.fillRect(-44, resourceY, 88, 17);
      ctx.strokeStyle = isSelected ? "rgba(255, 239, 177, 0.85)" : `${statusColor}88`;
      ctx.lineWidth = 1;
      ctx.strokeRect(-44, resourceY, 88, 17);
      ctx.fillStyle = statusColor;
      ctx.font = "700 7px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(status, -39, resourceY + 6.5);
      ctx.textAlign = "right";
      ctx.fillStyle = "#f4ecd3";
      ctx.fillText(
        `${formatRemainingThread(bobbin.remainingThread)}/${bobbin.threadCapacity}`,
        39,
        resourceY + 6.5
      );
      ctx.fillStyle = "rgba(235, 230, 205, 0.3)";
      ctx.fillRect(-39, resourceY + 12, 78, 2);
      ctx.fillStyle = statusColor;
      ctx.fillRect(-39, resourceY + 12, 78 * resourcePercent, 2);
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

      const capacity = Math.max(0, bobbin.threadCapacity);
      const threadLength = Math.max(0, Math.min(capacity, bobbin.threadLength));
      const available = Math.max(
        0,
        Math.min(capacity - threadLength, bobbin.remainingThread)
      );
      const consumed = Math.min(Math.max(0, requestedLength), available);
      if (consumed === 0) {
        return 0;
      }

      bobbin.threadLength = Math.min(capacity, threadLength + consumed);
      bobbin.remainingThread = Math.max(
        0,
        Math.min(capacity - bobbin.threadLength, available - consumed)
      );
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
      this.connectionChanged = false;
      this.feedbackChanged = false;
      this.feedbackMessage = "Activate a bobbin, then guide its thread toward an angled rail.";
      this.feedbackTone = "info";
      this.feedbackTime = 0;
    }

    reset() {
      this.threads.clear();
      this.resourceChanged = false;
      this.connectionChanged = false;
      this.feedbackChanged = true;
      this.feedbackMessage = "Activate a bobbin, then guide its thread toward an angled rail.";
      this.feedbackTone = "info";
      this.feedbackTime = 0;
    }

    activateBobbin(bobbin) {
      const thread = this._getOrCreateThread(bobbin);
      thread.isActive = true;
    }

    setFeedback(message, tone = "info", duration = 2.4) {
      this.feedbackMessage = message;
      this.feedbackTone = tone;
      this.feedbackTime = duration;
      this.feedbackChanged = true;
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
          isActive: bobbin.isActive,
          reboundCount: 0,
          reboundBumperIds: [],
          targetId: null,
          isConnected: false,
          blockedTargetId: null
        };
        this.threads.set(bobbin.id, thread);
      }
      return thread;
    }

    update(dt, context) {
      this.resourceChanged = false;
      this.connectionChanged = false;
      this.feedbackChanged = false;
      if (this.feedbackTime > 0) {
        this.feedbackTime = Math.max(0, this.feedbackTime - dt);
        if (this.feedbackTime === 0) {
          this.feedbackMessage = "";
          this.feedbackTone = "info";
          this.feedbackChanged = true;
        }
      }
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }

      const pointer = context.input.pointer;
      const bobbin = context.systems.bobbinArrays.getSelectedBobbin();
      if (!bobbin || !bobbin.isActive) {
        pointer.dragX = 0;
        pointer.dragY = 0;
        return;
      }

      const thread = this._getOrCreateThread(bobbin);
      if (thread.isConnected) {
        pointer.dragX = 0;
        pointer.dragY = 0;
        return;
      }
      thread.isActive = true;
      context.systems.threadResources.bindBobbin(bobbin);

      const dragDistance = pointer.isDown || pointer.justReleased
        ? Math.hypot(pointer.dragX, pointer.dragY)
        : 0;
      let movement = null;
      if (dragDistance > GEOMETRY_EPSILON) {
        const distance = Math.min(dragDistance, THREAD_MOVE_SPEED * dt);
        movement = {
          x: pointer.dragX / dragDistance * distance,
          y: pointer.dragY / dragDistance * distance
        };
        pointer.dragX -= movement.x;
        pointer.dragY -= movement.y;
      } else {
        const keys = context.input.keysDown;
        let dx = Number(keys.has("ArrowRight") || keys.has("KeyD"))
          - Number(keys.has("ArrowLeft") || keys.has("KeyA"));
        let dy = Number(keys.has("ArrowDown") || keys.has("KeyS"))
          - Number(keys.has("ArrowUp") || keys.has("KeyW"));
        const directionLength = Math.hypot(dx, dy);
        if (directionLength > 0) {
          dx /= directionLength;
          dy /= directionLength;
          movement = {
            x: dx * THREAD_MOVE_SPEED * dt,
            y: dy * THREAD_MOVE_SPEED * dt
          };
        }
      }

      if (movement) {
        this._advanceThread(thread, bobbin, movement, context);
      }
      if (pointer.justReleased) {
        pointer.dragX = 0;
        pointer.dragY = 0;
      }
    }

    _advanceThread(thread, bobbin, movement, context) {
      const requestedLength = Math.hypot(movement.x, movement.y);
      const availableThread = Math.max(
        0,
        Math.min(bobbin.remainingThread, bobbin.threadCapacity - bobbin.threadLength)
      );
      const movementLength = Math.min(requestedLength, availableThread);
      if (movementLength <= GEOMETRY_EPSILON) {
        return;
      }

      const scale = movementLength / requestedLength;
      context.systems.effects.playThreadMovement();
      let remaining = { x: movement.x * scale, y: movement.y * scale };
      let position = { ...thread.tip };
      let travelledLength = 0;
      let collisionCount = 0;
      const previousRemaining = bobbin.remainingThread;
      const bumperSystem = context.systems.angledBumpers;
      const targetSystem = context.systems.seamObjectives;
      const knotSystem = context.systems.branchKnots;

      while (Math.hypot(remaining.x, remaining.y) > GEOMETRY_EPSILON) {
        const bumperHit = bumperSystem.findEarliestCollision(position, remaining);
        const targetHit = targetSystem.findEarliestHit(position, remaining);
        const knotHit = knotSystem.findEarliestCollision(position, remaining);
        const remainingLength = Math.hypot(remaining.x, remaining.y);

        if (
          targetHit &&
          (!bumperHit || targetHit.time < bumperHit.time) &&
          (!knotHit || targetHit.time < knotHit.time)
        ) {
          const hitDistance = remainingLength * targetHit.time;
          const previousPosition = { ...position };
          position = {
            x: position.x + remaining.x / remainingLength * hitDistance,
            y: position.y + remaining.y / remainingLength * hitDistance
          };
          this._notifyKnotAvoidance(previousPosition, position, bobbin, knotSystem);
          travelledLength += hitDistance;
          this._recordPoint(thread, position, true);
          thread.blockedTargetId = targetHit.target.id;
          if (targetSystem.connectTarget(targetHit.target, thread)) {
            thread.targetId = targetHit.target.id;
            thread.isConnected = true;
            thread.isActive = false;
            bobbin.isActive = false;
            if (!bobbin.connectedNodeIds.includes(targetHit.target.id)) {
              bobbin.connectedNodeIds.push(targetHit.target.id);
            }
            this.connectionChanged = true;
            const progress = targetSystem.getProgress();
            context.systems.effects.playSeamTarget();
            context.systems.effects.spawnSeamBurst(targetHit.target.position);
            this.setFeedback(
              `${targetHit.target.label} reached after a bumper rebound · ${progress.completed}/${progress.total} nodes.`,
              "success"
            );
          } else {
            context.systems.effects.playBlocked();
            this.setFeedback(
              "Direct route blocked. Rebound off an angled rail before the seam.",
              "warning"
            );
          }
          targetHit.target.flashTime = thread.reboundCount > 0 ? 0.55 : 0.4;
          remaining = { x: 0, y: 0 };
          break;
        }

        if (
          knotHit &&
          (!bumperHit || knotHit.time < bumperHit.time) &&
          (!targetHit || knotHit.time <= targetHit.time)
        ) {
          const hitDistance = remainingLength * knotHit.time;
          position = { ...knotHit.point };
          travelledLength += hitDistance;
          this._recordPoint(thread, position, true);
          knotSystem.recordImpact(knotHit.hazard, bobbin.id, position);
          context.systems.effects.playBlocked();
          this.setFeedback(
            `${knotHit.hazard.label} blocks this path. Reroute or switch bobbins.`,
            "warning"
          );
          remaining = { x: 0, y: 0 };
          break;
        }

        if (bumperHit) {
          const hitDistance = remainingLength * bumperHit.time;
          const previousPosition = { ...position };
          position = {
            x: position.x + remaining.x / remainingLength * hitDistance,
            y: position.y + remaining.y / remainingLength * hitDistance
          };
          this._notifyKnotAvoidance(previousPosition, position, bobbin, knotSystem);
          travelledLength += hitDistance;
          this._recordPoint(thread, position, true);
          thread.reboundCount += 1;
          thread.reboundBumperIds.push(bumperHit.bumper.id);
          bumperSystem.recordImpact(bumperHit.bumper, position);
          context.systems.effects.playRebound();
          context.systems.effects.spawnReboundBurst(position, bobbin.threadColor);
          this.setFeedback("Rebound! Thread reflected from an angled rail.", "success");

          const residualScale = 1 - bumperHit.time;
          const residual = {
            x: remaining.x * residualScale,
            y: remaining.y * residualScale
          };
          const normalDot = dotProduct(residual, bumperHit.normal);
          remaining = {
            x: residual.x - 2 * normalDot * bumperHit.normal.x,
            y: residual.y - 2 * normalDot * bumperHit.normal.y
          };
          position.x += bumperHit.normal.x * COLLISION_EPSILON;
          position.y += bumperHit.normal.y * COLLISION_EPSILON;

          collisionCount += 1;
          if (collisionCount >= MAX_COLLISIONS_PER_STEP) {
            remaining = { x: 0, y: 0 };
          }
          continue;
        }

        const previousPosition = { ...position };
        position.x += remaining.x;
        position.y += remaining.y;
        this._notifyKnotAvoidance(previousPosition, position, bobbin, knotSystem);
        travelledLength += remainingLength;
        remaining = { x: 0, y: 0 };
      }

      const consumed = context.systems.threadResources.consume(bobbin, travelledLength);
      thread.tip = position;
      thread.length = bobbin.threadLength;
      thread.remainingLength = bobbin.remainingThread;
      if (thread.isConnected) {
        thread.isActive = false;
      } else if (bobbin.remainingThread <= GEOMETRY_EPSILON) {
        bobbin.isActive = false;
        thread.isActive = false;
        context.systems.effects.playDepleted();
        this.setFeedback(
          `${bobbin.label} spool empty. Select another bobbin to continue.`,
          "warning"
        );
      } else if (
        previousRemaining > bobbin.threadCapacity * LOW_THREAD_RATIO &&
        bobbin.remainingThread <= bobbin.threadCapacity * LOW_THREAD_RATIO
      ) {
        context.systems.effects.playLowThread();
        this.setFeedback(
          `${bobbin.label} is low on thread. Switch bobbins or shorten the route.`,
          "warning",
          3.5
        );
      }
      this._recordPoint(thread, thread.tip);
      this.resourceChanged =
        Math.floor(previousRemaining + 0.0001) !== Math.floor(bobbin.remainingThread + 0.0001);
      if (Math.abs(consumed - travelledLength) > GEOMETRY_EPSILON) {
        throw new Error("Thread movement did not match the bobbin's available supply.");
      }
    }

    _notifyKnotAvoidance(start, end, bobbin, knotSystem) {
      const hazard = knotSystem.findAvoidedHazard(start, end, bobbin.id);
      if (hazard) {
        this.setFeedback(
          `Thread cleared ${hazard.label}'s danger zone.`,
          "success"
        );
      }
    }

    _recordPoint(thread, point, force = false) {
      const lastPoint = thread.points[thread.points.length - 1];
      if (force || Math.hypot(point.x - lastPoint.x, point.y - lastPoint.y) >= THREAD_POINT_SPACING) {
        thread.points.push({ ...point, isContact: force });
      }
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
        if (point.isContact) {
          ctx.lineTo(point.x, point.y);
          continue;
        }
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
      this.level = 1;
      this.bumpers = [];
    }

    setLevel(level) {
      if (!LEVEL_CONFIGS[level]) {
        throw new Error(`No bumper layout configured for level ${level}.`);
      }
      this.level = level;
      this.reset();
    }

    reset() {
      this.bumpers = LEVEL_CONFIGS[this.level].bumpers.map((layout) => {
        const dx = layout.end.x - layout.start.x;
        const dy = layout.end.y - layout.start.y;
        const length = Math.hypot(dx, dy);
        const tangent = { x: dx / length, y: dy / length };
        return {
          ...layout,
          tangent,
          normal: { x: -tangent.y, y: tangent.x },
          length,
          thickness: 16,
          flashTime: 0,
          impactCount: 0,
          lastContact: null
        };
      });
    }

    update(dt) {
      this.bumpers.forEach((bumper) => {
        bumper.flashTime = Math.max(0, bumper.flashTime - dt);
      });
    }

    findEarliestCollision(start, movement) {
      let earliestHit = null;
      this.bumpers.forEach((bumper) => {
        const hit = this._findCapsuleHit(start, movement, bumper);
        if (hit && (!earliestHit || hit.time < earliestHit.time)) {
          earliestHit = { ...hit, bumper };
        }
      });
      return earliestHit;
    }

    _findCapsuleHit(start, movement, bumper) {
      const radius = bumper.thickness * 0.5 + THREAD_COLLISION_RADIUS;
      const relativeStart = {
        x: start.x - bumper.start.x,
        y: start.y - bumper.start.y
      };
      const distanceFromAxis = dotProduct(relativeStart, bumper.normal);
      const speedAcrossAxis = dotProduct(movement, bumper.normal);
      let earliestHit = null;

      if (Math.abs(speedAcrossAxis) > GEOMETRY_EPSILON) {
        [-1, 1].forEach((side) => {
          const time = (side * radius - distanceFromAxis) / speedAcrossAxis;
          if (time <= GEOMETRY_EPSILON || time > 1) {
            return;
          }
          const point = {
            x: start.x + movement.x * time,
            y: start.y + movement.y * time
          };
          const along = dotProduct(
            { x: point.x - bumper.start.x, y: point.y - bumper.start.y },
            bumper.tangent
          );
          const normal = {
            x: bumper.normal.x * side,
            y: bumper.normal.y * side
          };
          if (
            along < 0 ||
            along > bumper.length ||
            dotProduct(movement, normal) >= -GEOMETRY_EPSILON
          ) {
            return;
          }
          if (!earliestHit || time < earliestHit.time) {
            earliestHit = { time, point, normal };
          }
        });
      }

      [bumper.start, bumper.end].forEach((endpoint) => {
        const hit = findCircleEntry(start, movement, endpoint, radius);
        if (hit && (!earliestHit || hit.time < earliestHit.time)) {
          earliestHit = hit;
        }
      });

      return earliestHit;
    }

    recordImpact(bumper, point) {
      bumper.flashTime = 0.42;
      bumper.impactCount += 1;
      bumper.lastContact = { ...point };
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }
      this.bumpers.forEach((bumper) => this._renderBumper(ctx, bumper));
    }

    _renderBumper(ctx, bumper) {
      const { start, end, normal } = bumper;
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.shadowColor = "rgba(39, 31, 22, 0.42)";
      ctx.shadowBlur = 9;
      ctx.shadowOffsetY = 5;
      ctx.strokeStyle = "#5b4630";
      ctx.lineWidth = bumper.thickness + 5;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      const wood = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      wood.addColorStop(0, "#715238");
      wood.addColorStop(0.5, "#b18a57");
      wood.addColorStop(1, "#79563a");
      ctx.shadowBlur = 3;
      ctx.shadowOffsetY = 1;
      ctx.strokeStyle = wood;
      ctx.lineWidth = bumper.thickness;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = "rgba(243, 218, 163, 0.78)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(start.x - normal.x * 3, start.y - normal.y * 3);
      ctx.lineTo(end.x - normal.x * 3, end.y - normal.y * 3);
      ctx.stroke();

      [0.18, 0.82].forEach((position) => {
        const boltX = start.x + (end.x - start.x) * position;
        const boltY = start.y + (end.y - start.y) * position;
        ctx.fillStyle = "#4e3926";
        ctx.beginPath();
        ctx.arc(boltX, boltY, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 227, 172, 0.74)";
        ctx.beginPath();
        ctx.arc(boltX - 0.7, boltY - 0.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
      });

      if (bumper.flashTime > 0) {
        const intensity = bumper.flashTime / 0.42;
        ctx.globalAlpha = intensity;
        ctx.shadowColor = "rgba(255, 228, 143, 0.95)";
        ctx.shadowBlur = 16;
        ctx.strokeStyle = "#ffe6a2";
        ctx.lineWidth = bumper.thickness + 8;
        ctx.beginPath();
        ctx.moveTo(start.x, start.y);
        ctx.lineTo(end.x, end.y);
        ctx.stroke();
        if (bumper.lastContact) {
          ctx.fillStyle = "#fff4c9";
          ctx.beginPath();
          ctx.arc(bumper.lastContact.x, bumper.lastContact.y, 5 + (1 - intensity) * 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  class SeamPatternObjectiveSystem extends BaseSystem {
    constructor() {
      super("SeamPatternObjectiveSystem");
      this.level = 1;
      this.patternName = "";
      this.targets = [];
      this.sections = [];
    }

    setLevel(level) {
      if (!LEVEL_CONFIGS[level]) {
        throw new Error(`No seam pattern configured for level ${level}.`);
      }
      this.level = level;
      this.reset();
    }

    reset() {
      const pattern = LEVEL_CONFIGS[this.level].seamPattern;
      this.patternName = pattern.name;
      this.targets = pattern.nodes.map((node) => ({
        ...node,
        position: { x: node.x, y: node.y },
        radius: 15,
        flashTime: 0,
        isConnected: false,
        connectedThreadId: null,
        connectedBobbinId: null
      }));
      this.sections = pattern.sections.map((section) => ({ ...section }));
    }

    get isComplete() {
      return this.targets.length > 0 && this.targets.every((target) => target.isConnected);
    }

    getProgress() {
      return {
        completed: this.targets.filter((target) => target.isConnected).length,
        total: this.targets.length
      };
    }

    update(dt) {
      this.targets.forEach((target) => {
        target.flashTime = Math.max(0, target.flashTime - dt);
      });
    }

    findEarliestHit(start, movement) {
      let earliestHit = null;
      this.targets.forEach((target) => {
        if (target.isConnected) {
          return;
        }
        const hit = findCircleEntry(
          start,
          movement,
          target.position,
          target.radius + THREAD_COLLISION_RADIUS
        );
        if (hit && (!earliestHit || hit.time < earliestHit.time)) {
          earliestHit = { ...hit, target };
        }
      });
      return earliestHit;
    }

    connectTarget(target, thread) {
      if (
        !this.targets.includes(target) ||
        !thread ||
        thread.reboundCount <= 0 ||
        target.isConnected
      ) {
        return false;
      }
      target.isConnected = true;
      target.connectedThreadId = thread.id;
      target.connectedBobbinId = thread.bobbinId;
      return true;
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }
      const targetsById = new Map(this.targets.map((target) => [target.id, target]));
      this.sections.forEach((section) => {
        const from = targetsById.get(section.from);
        const to = targetsById.get(section.to);
        if (!from || !to) {
          throw new Error(`Seam section references an unknown node: ${section.from} -> ${section.to}`);
        }
        this._renderSection(ctx, from, to, from.isConnected && to.isConnected);
      });
      this.targets.forEach((target, index) => this._renderTarget(ctx, target, index));
    }

    _renderSection(ctx, from, to, isComplete) {
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineWidth = isComplete ? 4 : 3;
      ctx.strokeStyle = isComplete ? "#9dd486" : "rgba(228, 202, 132, 0.75)";
      ctx.shadowColor = isComplete ? "rgba(143, 207, 123, 0.9)" : "rgba(71, 66, 42, 0.55)";
      ctx.shadowBlur = isComplete ? 12 : 4;
      ctx.setLineDash(isComplete ? [] : [8, 7]);
      ctx.beginPath();
      ctx.moveTo(from.position.x, from.position.y);
      ctx.lineTo(to.position.x, to.position.y);
      ctx.stroke();
      ctx.restore();
    }

    _renderTarget(ctx, target, index) {
      const color = target.isConnected
        ? "#9dc984"
        : (target.flashTime > 0 ? "#e28b73" : "#dfc783");
      ctx.save();
      if (target.flashTime > 0 || target.isConnected) {
        ctx.shadowColor = color;
        ctx.shadowBlur = target.isConnected ? 13 : 10;
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(target.position.x, target.position.y, target.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(target.position.x, target.position.y, target.radius * 0.56, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(target.position.x, target.position.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 247, 220, 0.8)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (target.isConnected) {
        ctx.moveTo(target.position.x - 5, target.position.y);
        ctx.lineTo(target.position.x - 1, target.position.y + 4);
        ctx.lineTo(target.position.x + 6, target.position.y - 5);
      } else {
        ctx.moveTo(target.position.x - 6, target.position.y);
        ctx.lineTo(target.position.x + 6, target.position.y);
        ctx.moveTo(target.position.x, target.position.y - 6);
        ctx.lineTo(target.position.x, target.position.y + 6);
      }
      ctx.stroke();

      ctx.shadowBlur = 3;
      ctx.fillStyle = "rgba(249, 242, 217, 0.88)";
      ctx.font = "700 8px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(target.label || `SEAM ${String(index + 1).padStart(2, "0")}`, target.position.x, target.position.y + target.radius + 5);
      ctx.restore();
    }
  }

  class BranchKnotHazardSystem extends BaseSystem {
    constructor() {
      super("BranchKnotHazardSystem");
      this.level = 1;
      this.hazards = [];
      this.statusChanged = false;
    }

    setLevel(level) {
      if (!LEVEL_CONFIGS[level]) {
        throw new Error(`No branch-knot layout configured for level ${level}.`);
      }
      this.level = level;
      this.reset();
    }

    reset() {
      this.statusChanged = true;
      const layouts = LEVEL_CONFIGS[this.level].branchKnots || [];
      this.hazards = layouts.map((layout) => {
        const maxGrowthLength = Math.hypot(
          layout.destination.x - layout.root.x,
          layout.destination.y - layout.root.y
        );
        if (
          maxGrowthLength <= GEOMETRY_EPSILON ||
          layout.warningAt >= layout.activeAt ||
          layout.activeAt > maxGrowthLength ||
          layout.initialRadius <= 0 ||
          layout.maxRadius < layout.initialRadius ||
          layout.growthRate <= 0
        ) {
          throw new Error(`Invalid growth configuration for branch knot ${layout.id}.`);
        }
        return {
          ...layout,
          rootPosition: { ...layout.root },
          destination: { ...layout.destination },
          position: { ...layout.root },
          maxGrowthLength,
          growthLength: 0,
          radius: layout.initialRadius,
          size: layout.initialRadius * 2,
          elapsed: 0,
          growthState: layout.startDelay > 0 ? "dormant" : "growing",
          isActive: false,
          flashTime: 0,
          impactCount: 0,
          lastImpact: null,
          blockedBobbinIds: new Set(),
          avoidedBobbinIds: new Set()
        };
      });
    }

    update(dt, context) {
      this.statusChanged = false;
      if (this.level !== 2 || !context.state.is(GameState.PLAYING)) {
        return;
      }

      this.hazards.forEach((hazard) => {
        hazard.flashTime = Math.max(0, hazard.flashTime - dt);
        const previousState = hazard.growthState;
        hazard.elapsed += dt;
        const growthTime = Math.max(0, hazard.elapsed - hazard.startDelay);
        hazard.growthLength = Math.min(
          hazard.maxGrowthLength,
          growthTime * hazard.growthRate
        );
        const progress = hazard.growthLength / hazard.maxGrowthLength;
        hazard.position = {
          x: hazard.rootPosition.x + (hazard.destination.x - hazard.rootPosition.x) * progress,
          y: hazard.rootPosition.y + (hazard.destination.y - hazard.rootPosition.y) * progress
        };
        hazard.radius = hazard.initialRadius + (hazard.maxRadius - hazard.initialRadius) * progress;
        hazard.size = hazard.radius * 2;
        hazard.isActive = hazard.growthLength >= hazard.activeAt;

        if (hazard.elapsed < hazard.startDelay) {
          hazard.growthState = "dormant";
        } else if (hazard.isActive) {
          hazard.growthState = "active";
        } else if (hazard.growthLength >= hazard.warningAt) {
          hazard.growthState = "warning";
        } else {
          hazard.growthState = "growing";
        }

        if (hazard.growthState !== previousState) {
          this.statusChanged = true;
        }
        if (hazard.growthState !== previousState && hazard.growthState === "warning") {
          const warningSeconds = Math.ceil(
            (hazard.activeAt - hazard.growthLength) / hazard.growthRate
          );
          context.systems.effects.playHazardWarning();
          context.systems.threadPhysics.setFeedback(
            `${hazard.label}: danger in about ${warningSeconds}s. Reroute or switch bobbins.`,
            "warning",
            4
          );
        } else if (hazard.growthState !== previousState && hazard.growthState === "active") {
          context.systems.effects.playHazardDanger();
          context.systems.threadPhysics.setFeedback(
            `${hazard.label} is active. Its danger zone blocks thread; reroute or switch.`,
            "warning",
            4
          );
        }
      });
    }

    findEarliestCollision(start, movement) {
      if (this.level !== 2) {
        return null;
      }
      let earliestHit = null;
      this.hazards.forEach((hazard) => {
        if (!hazard.isActive) {
          return;
        }
        const hit = findCircleEntry(
          start,
          movement,
          hazard.position,
          hazard.radius + THREAD_COLLISION_RADIUS
        );
        if (hit && (!earliestHit || hit.time < earliestHit.time)) {
          earliestHit = { ...hit, hazard };
        }
      });
      return earliestHit;
    }

    findAvoidedHazard(start, end, bobbinId) {
      if (this.level !== 2) {
        return null;
      }
      for (const hazard of this.hazards) {
        if (!hazard.isActive || hazard.avoidedBobbinIds.has(bobbinId)) {
          continue;
        }
        const contactRadius = hazard.radius + THREAD_COLLISION_RADIUS;
        const startDistance = Math.hypot(
          start.x - hazard.position.x,
          start.y - hazard.position.y
        );
        const endDistance = Math.hypot(
          end.x - hazard.position.x,
          end.y - hazard.position.y
        );
        const closestDistance = distanceToSegment(hazard.position, start, end);
        if (
          endDistance > startDistance + COLLISION_EPSILON &&
          startDistance <= contactRadius + 22 &&
          closestDistance >= contactRadius - COLLISION_EPSILON &&
          closestDistance <= contactRadius + 22
        ) {
          hazard.avoidedBobbinIds.add(bobbinId);
          hazard.blockedBobbinIds.delete(bobbinId);
          return hazard;
        }
      }
      return null;
    }

    recordImpact(hazard, bobbinId, point) {
      hazard.flashTime = 0.55;
      hazard.impactCount += 1;
      hazard.lastImpact = { ...point };
      hazard.blockedBobbinIds.add(bobbinId);
      hazard.avoidedBobbinIds.delete(bobbinId);
    }

    render(ctx, context) {
      if (this.level !== 2 || !context.state.is(GameState.PLAYING)) {
        return;
      }
      this.hazards.forEach((hazard) => this._renderHazard(ctx, hazard, context.state.stateTime));
    }

    _renderHazard(ctx, hazard, time) {
      const { rootPosition: root, position: tip } = hazard;
      const isWarning = hazard.growthState === "warning";
      const isDangerous = hazard.isActive;
      const statusColor = isDangerous ? "#e8836b" : "#e4c579";

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.strokeStyle = "rgba(35, 29, 24, 0.3)";
      ctx.lineWidth = 12;
      ctx.beginPath();
      ctx.moveTo(root.x + 2, root.y + 4);
      ctx.quadraticCurveTo(
        root.x + (tip.x - root.x) * 0.55 - 8,
        root.y + (tip.y - root.y) * 0.55,
        tip.x + 2,
        tip.y + 4
      );
      ctx.stroke();

      ctx.strokeStyle = "#493729";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(root.x, root.y);
      ctx.quadraticCurveTo(
        root.x + (tip.x - root.x) * 0.55 + 7,
        root.y + (tip.y - root.y) * 0.55,
        tip.x,
        tip.y
      );
      ctx.stroke();
      ctx.strokeStyle = "rgba(209, 166, 103, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(root.x - 1, root.y);
      ctx.quadraticCurveTo(
        root.x + (tip.x - root.x) * 0.55 + 6,
        root.y + (tip.y - root.y) * 0.55 - 1,
        tip.x - 1,
        tip.y - 2
      );
      ctx.stroke();

      if (isWarning || isDangerous) {
        const pulse = 0.5 + 0.5 * Math.sin(time * (isDangerous ? 7 : 4));
        const zoneRadius = isDangerous
          ? hazard.radius + THREAD_COLLISION_RADIUS
          : hazard.radius + 20;
        ctx.fillStyle = isDangerous
          ? `rgba(220, 99, 73, ${0.12 + pulse * 0.05})`
          : `rgba(236, 195, 91, ${0.08 + pulse * 0.03})`;
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, zoneRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isDangerous
          ? "rgba(244, 132, 105, 0.9)"
          : "rgba(250, 220, 132, 0.88)";
        ctx.shadowColor = statusColor;
        ctx.shadowBlur = isDangerous ? 4 + pulse * 3 : 0;
        ctx.lineWidth = isDangerous ? 1.8 + pulse * 0.5 : 1.3 + pulse * 0.3;
        ctx.setLineDash(isDangerous ? [] : [5, 5]);
        ctx.beginPath();
        ctx.arc(tip.x, tip.y, zoneRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.shadowBlur = 0;
      }

      if (hazard.flashTime > 0) {
        ctx.globalAlpha = hazard.flashTime / 0.55;
        ctx.shadowColor = "#ffb17a";
        ctx.shadowBlur = 18;
        ctx.fillStyle = "#fff0bc";
        ctx.beginPath();
        ctx.arc(
          hazard.lastImpact.x,
          hazard.lastImpact.y,
          6 + (0.55 - hazard.flashTime) * 7,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      const knotGlow = ctx.createRadialGradient(
        tip.x,
        tip.y,
        1,
        tip.x,
        tip.y,
        hazard.radius + 12
      );
      knotGlow.addColorStop(0, isDangerous ? "rgba(232, 131, 107, 0.36)" : "rgba(231, 205, 132, 0.28)");
      knotGlow.addColorStop(1, "rgba(231, 205, 132, 0)");
      ctx.fillStyle = knotGlow;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, hazard.radius + 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#6b5034";
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, hazard.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = statusColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tip.x, tip.y, hazard.radius * 0.8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "rgba(239, 211, 157, 0.9)";
      ctx.lineWidth = Math.max(1.5, hazard.radius * 0.12);
      ctx.beginPath();
      ctx.ellipse(
        tip.x,
        tip.y,
        hazard.radius * 0.52,
        hazard.radius * 0.28,
        Math.sin(time + hazard.elapsed) * 0.18,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(
        tip.x,
        tip.y,
        hazard.radius * 0.24,
        hazard.radius * 0.56,
        Math.cos(time + hazard.elapsed) * 0.16,
        0,
        Math.PI * 2
      );
      ctx.stroke();

      if (isWarning || isDangerous) {
        ctx.fillStyle = statusColor;
        ctx.font = "700 8px 'Segoe UI', system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(
          isDangerous ? "DANGER" : "GROWING",
          tip.x,
          tip.y + hazard.radius + 5
        );
      }
      ctx.restore();
    }
  }

  class ScoreHudSystem extends BaseSystem {
    constructor() {
      super("ScoreHudSystem");
      this.score = 0;
    }

    reset() {
      this.score = 0;
    }

    updateScore(bobbins, seamObjectives) {
      const progress = seamObjectives.getProgress();
      if (progress.completed === 0) {
        this.score = 0;
        return;
      }
      const remainingThread = bobbins.reduce((total, bobbin) => total + bobbin.remainingThread, 0);
      this.score = progress.completed * 1000 + Math.floor(remainingThread);
    }

  }

  class AudioVisualEffectsSystem extends BaseSystem {
    constructor() {
      super("AudioVisualEffectsSystem");
      this.particles = [];
      this.soundEnabled = true;
      this.audioContext = null;
      this.masterGain = null;
      this.musicBuffer = null;
      this.musicSource = null;
      this.musicGain = null;
      this.isGameplayActive = false;
      this.lastMovementSoundAt = -Infinity;
      this.lastReboundSoundAt = -Infinity;
      this.onAudioError = null;
      this.audioErrorReported = false;
    }

    reset() {
      this.particles = [];
      this._stopMusic();
    }

    unlockAudio() {
      if (!this.soundEnabled || !this._ensureAudio()) {
        return;
      }
      this._resumeAudioContext();
    }

    setSoundEnabled(enabled) {
      this.soundEnabled = Boolean(enabled);
      if (!this.soundEnabled) {
        this._stopMusic();
        this._setMasterGain(false);
        return true;
      }
      if (!this._ensureAudio()) {
        return false;
      }
      this._setMasterGain(true);
      this._resumeAudioContext();
      return true;
    }

    setGameplayActive(active) {
      this.isGameplayActive = Boolean(active);
      if (!this.isGameplayActive) {
        this._stopMusic();
        return;
      }
      if (this.soundEnabled && this.audioContext) {
        this._resumeAudioContext();
      }
    }

    _ensureAudio() {
      if (this.audioContext) {
        return true;
      }
      const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextConstructor) {
        this.soundEnabled = false;
        this._reportAudioError("Audio is not supported in this browser.");
        return false;
      }

      this.audioContext = new AudioContextConstructor();
      this.masterGain = this.audioContext.createGain();
      this.masterGain.gain.value = this.soundEnabled ? 0.58 : 0.0001;
      this.masterGain.connect(this.audioContext.destination);
      return true;
    }

    _resumeAudioContext() {
      if (!this.audioContext || this.audioContext.state === "closed") {
        return;
      }
      if (this.audioContext.state === "running") {
        this._startMusicIfNeeded();
        return;
      }

      this.audioContext.resume()
        .then(() => this._startMusicIfNeeded())
        .catch((error) => {
          this.soundEnabled = false;
          this._setMasterGain(false);
          this._stopMusic();
          this._reportAudioError("Browser audio could not be started.", error);
        });
    }

    _reportAudioError(message, error) {
      if (error) {
        console.error("Bonsai Bobbin audio error:", error);
      } else {
        console.warn(message);
      }
      if (!this.audioErrorReported && this.onAudioError) {
        this.audioErrorReported = true;
        this.onAudioError(message);
      }
    }

    _setMasterGain(enabled) {
      if (!this.masterGain || !this.audioContext || this.audioContext.state === "closed") {
        return;
      }
      const now = this.audioContext.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(enabled ? 0.58 : 0.0001, now, 0.025);
    }

    _createMusicBuffer() {
      const context = this.audioContext;
      const duration = 12;
      const sampleCount = Math.floor(context.sampleRate * duration);
      const buffer = context.createBuffer(1, sampleCount, context.sampleRate);
      const samples = buffer.getChannelData(0);
      const notes = [293.66, 369.99, 440, 369.99, 587.33, 440, 369.99, 329.63];
      const noteDuration = duration / notes.length;

      for (let index = 0; index < samples.length; index += 1) {
        const time = index / context.sampleRate;
        const noteIndex = Math.floor(time / noteDuration);
        const localTime = time - noteIndex * noteDuration;
        const note = notes[noteIndex];
        const attack = Math.min(1, localTime / 0.04);
        const release = Math.min(1, (noteDuration - localTime) / 0.25);
        const envelope = attack * release * Math.exp(-localTime * 1.15);
        const pluck = Math.sin(2 * Math.PI * note * localTime) +
          0.16 * Math.sin(4 * Math.PI * note * localTime);
        const softBed = Math.sin(2 * Math.PI * note * 0.5 * time) * 0.09;
        samples[index] = pluck * envelope * 0.12 + softBed * envelope * 0.18;
      }
      return buffer;
    }

    _startMusicIfNeeded() {
      if (
        !this.soundEnabled ||
        !this.isGameplayActive ||
        !this.audioContext ||
        this.audioContext.state !== "running" ||
        this.musicSource
      ) {
        return;
      }
      if (!this.musicBuffer) {
        this.musicBuffer = this._createMusicBuffer();
      }

      const source = this.audioContext.createBufferSource();
      const gain = this.audioContext.createGain();
      source.buffer = this.musicBuffer;
      source.loop = true;
      gain.gain.setValueAtTime(0.0001, this.audioContext.currentTime);
      gain.gain.setTargetAtTime(0.42, this.audioContext.currentTime, 0.8);
      source.connect(gain);
      gain.connect(this.masterGain);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
      };
      source.start();
      this.musicSource = source;
      this.musicGain = gain;
    }

    _stopMusic() {
      if (!this.musicSource || !this.audioContext || this.audioContext.state === "closed") {
        this.musicSource = null;
        this.musicGain = null;
        return;
      }
      const source = this.musicSource;
      const gain = this.musicGain;
      const now = this.audioContext.currentTime;
      if (gain) {
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.035);
      }
      this.musicSource = null;
      this.musicGain = null;
      source.stop(now + 0.18);
    }

    _playTone(startFrequency, endFrequency, duration, volume, type = "sine", delay = 0) {
      if (
        !this.soundEnabled ||
        !this.audioContext ||
        !this.masterGain ||
        this.audioContext.state !== "running"
      ) {
        return;
      }
      const context = this.audioContext;
      const startAt = context.currentTime + delay;
      const endAt = startAt + duration;
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(startFrequency, startAt);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), endAt);
      envelope.gain.setValueAtTime(0.0001, startAt);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), startAt + 0.018);
      envelope.gain.exponentialRampToValueAtTime(0.0001, endAt);
      oscillator.connect(envelope);
      envelope.connect(this.masterGain);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(startAt);
      oscillator.stop(endAt + 0.025);
    }

    playBobbinSelect() {
      this._playTone(590, 760, 0.12, 0.07, "sine");
    }

    playWind() {
      this._playTone(330, 520, 0.2, 0.09, "triangle");
    }

    playThreadMovement() {
      if (!this.audioContext || this.audioContext.state !== "running") {
        return;
      }
      const now = this.audioContext.currentTime;
      if (now - this.lastMovementSoundAt < 0.24) {
        return;
      }
      this.lastMovementSoundAt = now;
      this._playTone(720, 640, 0.055, 0.018, "sine");
    }

    playRebound() {
      if (!this.audioContext || this.audioContext.state !== "running") {
        return;
      }
      const now = this.audioContext.currentTime;
      if (now - this.lastReboundSoundAt < 0.09) {
        return;
      }
      this.lastReboundSoundAt = now;
      this._playTone(440, 660, 0.2, 0.14, "triangle");
      this._playTone(660, 880, 0.18, 0.07, "sine", 0.055);
    }

    playLowThread() {
      this._playTone(340, 250, 0.24, 0.1, "sine");
    }

    playDepleted() {
      this._playTone(240, 150, 0.36, 0.13, "triangle");
    }

    playBlocked() {
      this._playTone(230, 160, 0.2, 0.1, "sine");
    }

    playHazardWarning() {
      this._playTone(480, 390, 0.28, 0.08, "sine");
    }

    playHazardDanger() {
      this._playTone(380, 260, 0.32, 0.1, "triangle");
    }

    playSeamTarget() {
      this._playTone(560, 760, 0.28, 0.12, "sine");
    }

    playLevelComplete() {
      this._playTone(523.25, 523.25, 0.48, 0.13, "triangle");
      this._playTone(659.25, 659.25, 0.48, 0.11, "triangle", 0.12);
      this._playTone(783.99, 783.99, 0.58, 0.12, "sine", 0.24);
    }

    playGameOver() {
      this._playTone(392, 330, 0.35, 0.1, "sine");
      this._playTone(330, 220, 0.48, 0.1, "triangle", 0.16);
    }

    spawnReboundBurst(position, threadColor) {
      this._spawnBurst(position, [threadColor, "#ffe2a0"], 6, 0.36, 34, 1.6);
    }

    spawnSeamBurst(position) {
      this._spawnBurst(position, ["#a9d894", "#f0d892", "#f8f0ce"], 10, 0.58, 44, 2.1);
    }

    _spawnBurst(position, colors, count, life, speed, size) {
      for (let index = 0; index < count; index += 1) {
        const angle = (Math.PI * 2 * index) / count;
        const velocity = speed * (0.72 + (index % 3) * 0.14);
        this.particles.push({
          x: position.x,
          y: position.y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity,
          life,
          maxLife: life,
          size,
          color: colors[index % colors.length]
        });
      }
    }

    update(dt, context) {
      if (!context.state.is(GameState.PLAYING)) {
        return;
      }
      for (let index = this.particles.length - 1; index >= 0; index -= 1) {
        const particle = this.particles[index];
        particle.life -= dt;
        if (particle.life <= 0) {
          this.particles.splice(index, 1);
          continue;
        }
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vx *= Math.max(0, 1 - dt * 2.8);
        particle.vy = particle.vy * Math.max(0, 1 - dt * 2.8) + 10 * dt;
      }
    }

    render(ctx, context) {
      if (!context.state.is(GameState.PLAYING) || this.particles.length === 0) {
        return;
      }
      ctx.save();
      this.particles.forEach((particle) => {
        ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
        ctx.fillStyle = particle.color;
        ctx.shadowColor = particle.color;
        ctx.shadowBlur = 5;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    dispose() {
      this._stopMusic();
      if (this.audioContext && this.audioContext.state !== "closed") {
        this.audioContext.close().catch((error) => {
          console.warn("Unable to close Bonsai Bobbin audio context:", error);
        });
      }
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
        levelObjective: document.getElementById("level-objective"),
        threadControlNote: document.getElementById("thread-control-note"),
        gameFeedback: document.getElementById("game-feedback"),
        scoreValue: document.getElementById("score-value"),
        soundToggle: document.getElementById("sound-toggle"),
        bobbinCount: document.getElementById("bobbin-count"),
        bobbinResourceList: document.getElementById("bobbin-resource-list"),
        hazardStatus: document.getElementById("hazard-status"),
        hazardStatusList: document.getElementById("hazard-status-list"),
        bobbinName: document.getElementById("bobbin-name"),
        bobbinDetail: document.getElementById("bobbin-detail"),
        bobbinMeter: document.getElementById("bobbin-meter"),
        bobbinMeterFill: document.getElementById("bobbin-meter-fill"),
        patternProgressLabel: document.getElementById("pattern-progress-label"),
        patternProgressMeter: document.getElementById("pattern-progress-meter"),
        patternProgressFill: document.getElementById("pattern-progress-fill"),
        bobbinActivateButton: document.getElementById("bobbin-activate"),
        pauseButton: document.getElementById("pause-game"),
        resumeButton: document.getElementById("resume-game"),
        levelCompleteScore: document.getElementById("level-complete-score"),
        levelCompleteDescription: document.getElementById("level-complete-description"),
        levelCompletePattern: document.getElementById("level-complete-pattern"),
        levelCompleteRebounds: document.getElementById("level-complete-rebounds"),
        levelCompleteThreadUsed: document.getElementById("level-complete-thread-used"),
        levelCompleteThreadLeft: document.getElementById("level-complete-thread-left"),
        levelCompleteNextLevel: document.getElementById("complete-next-level"),
        levelCompleteChooseLevels: document.getElementById("complete-to-levels"),
        gameOverDescription: document.getElementById("game-over-description"),
        gameOverScore: document.getElementById("game-over-score"),
        gameOverPattern: document.getElementById("game-over-pattern"),
        gameOverRebounds: document.getElementById("game-over-rebounds"),
        gameOverThreadUsed: document.getElementById("game-over-thread-used"),
        gameOverThreadLeft: document.getElementById("game-over-thread-left")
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
        !this.menu.levelObjective ||
        !this.menu.threadControlNote ||
        !this.menu.gameFeedback ||
        !this.menu.scoreValue ||
        !this.menu.soundToggle ||
        !this.menu.bobbinCount ||
        !this.menu.bobbinResourceList ||
        !this.menu.hazardStatus ||
        !this.menu.hazardStatusList ||
        !this.menu.bobbinName ||
        !this.menu.bobbinDetail ||
        !this.menu.bobbinMeter ||
        !this.menu.bobbinMeterFill ||
        !this.menu.patternProgressLabel ||
        !this.menu.patternProgressMeter ||
        !this.menu.patternProgressFill ||
        !this.menu.bobbinActivateButton ||
        !this.menu.pauseButton ||
        !this.menu.resumeButton ||
        !this.menu.levelCompleteScore ||
        !this.menu.levelCompleteDescription ||
        !this.menu.levelCompletePattern ||
        !this.menu.levelCompleteRebounds ||
        !this.menu.levelCompleteThreadUsed ||
        !this.menu.levelCompleteThreadLeft ||
        !this.menu.levelCompleteNextLevel ||
        !this.menu.levelCompleteChooseLevels ||
        !this.menu.gameOverDescription ||
        !this.menu.gameOverScore ||
        !this.menu.gameOverPattern ||
        !this.menu.gameOverRebounds ||
        !this.menu.gameOverThreadUsed ||
        !this.menu.gameOverThreadLeft
      ) {
        throw new Error("One or more game menu elements are missing.");
      }

      this.state = new StateManager(GameState.MAIN_MENU, () => this._syncMenuToState());
      this.currentLevel = null;
      this.outcome = null;
      this.input = new InputManager(
        this.canvas,
        () => this.state.is(GameState.PLAYING)
      );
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
      this.systems.effects.onAudioError = (message) => {
        this.systems.threadPhysics.setFeedback(message, "warning");
        this._updateBobbinHud();
      };

      this.rafId = null;
      this.lastTimestamp = 0;
      this.isRunning = false;

      this._onResize = this._onResize.bind(this);
      this._loop = this._loop.bind(this);
      this._onMenuClick = this._onMenuClick.bind(this);
      this._updateBobbinInteraction = this._updateBobbinInteraction.bind(this);
      this._menuControlsBound = false;
      this.lastControlActionAt = new Map();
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
      this.systems.effects.dispose();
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
      const actionName = button.dataset.action;
      const actionGroup = actionName === "pause-game" || actionName === "resume-game"
        ? "pause-resume"
        : actionName;
      if (["toggle-bobbin", "toggle-sound", "pause-resume"].includes(actionGroup)) {
        if (event.detail > 1) {
          return;
        }
        const now = performance.now();
        const lastActionAt = this.lastControlActionAt.has(actionGroup)
          ? this.lastControlActionAt.get(actionGroup)
          : -Infinity;
        if (now - lastActionAt < 180) {
          return;
        }
        this.lastControlActionAt.set(actionGroup, now);
      }
      if (button.dataset.action === "toggle-sound") {
        const enabled = !this.systems.effects.soundEnabled;
        this.systems.effects.setSoundEnabled(enabled);
        this._updateBobbinHud();
        return;
      }
      this.systems.effects.unlockAudio();
      if (button.dataset.bobbinId) {
        const bobbin = this.systems.bobbinArrays.bobbins.find(
          (entry) => entry.id === button.dataset.bobbinId
        );
        if (bobbin) {
          this._selectBobbin(bobbin);
        }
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
        "continue-level-two": () => this._continueToNextLevel(),
        "restart-game-over": () => this._restartLevel(),
        "toggle-bobbin": () => {
          const bobbin = this.systems.bobbinArrays.toggleSelectedActivation();
          if (bobbin) {
            if (bobbin.isActive) {
              this.systems.threadPhysics.activateBobbin(bobbin);
              this.systems.effects.playWind();
              this.systems.threadPhysics.setFeedback(
                `${bobbin.label} activated. Guide its thread to an angled rail.`,
                "info"
              );
            } else {
              this.systems.threadPhysics.deactivateBobbin(bobbin);
              this.systems.threadPhysics.setFeedback(`${bobbin.label} deactivated.`, "info");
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
      if (!this.state.is(GameState.LEVEL_SELECT) || !LEVEL_CONFIGS[levelNumber]) {
        return;
      }
      this._startLevel(levelNumber);
    }

    _startLevel(levelNumber) {
      this.currentLevel = Number(levelNumber);
      this.outcome = null;
      this.systems.bobbinArrays.setLevel(this.currentLevel);
      this.systems.angledBumpers.setLevel(this.currentLevel);
      this.systems.seamObjectives.setLevel(this.currentLevel);
      this.systems.branchKnots.setLevel(this.currentLevel);
      this.resetAllSystems();
      this._transitionTo(GameState.PLAYING);
    }

    _continueToNextLevel() {
      if (
        !this.state.is(GameState.LEVEL_COMPLETE) ||
        this.currentLevel !== 1 ||
        !LEVEL_CONFIGS[2]
      ) {
        return;
      }
      this._startLevel(2);
    }

    _restartLevel() {
      if (!this.currentLevel) {
        this._transitionTo(GameState.LEVEL_SELECT);
        return;
      }
      this.outcome = null;
      this.resetAllSystems();
      this._transitionTo(GameState.PLAYING);
    }

    _transitionTo(nextState) {
      this.systems.effects.setGameplayActive(nextState === GameState.PLAYING);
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

      this.input.keysDown.clear();
      this.input.pointer.dragX = 0;
      this.input.pointer.dragY = 0;

      if (this.currentLevel && LEVEL_CONFIGS[this.currentLevel]) {
        const level = LEVEL_CONFIGS[this.currentLevel];
        this.menu.playingLevelLabel.textContent = `LEVEL ${this.currentLevel}  ·  ${level.subtitle.toUpperCase()}`;
        this.menu.playingTitle.textContent = level.name.toUpperCase();
        this.menu.levelObjective.textContent = level.objective;
        this.menu.threadControlNote.textContent = level.guidance;
      }
      if (this.state.is(GameState.LEVEL_COMPLETE) || this.state.is(GameState.GAME_OVER)) {
        this._updateOutcomeScreens();
      }
      this._updateBobbinHud();

      const focusTargets = {
        [GameState.MAIN_MENU]: this.menu.startButton,
        [GameState.INSTRUCTIONS]: this.menu.instructionsBack,
        [GameState.LEVEL_SELECT]: this.menu.firstLevel,
        [GameState.PLAYING]: this.canvas,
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

    _updateOutcomeScreens() {
      if (!this.outcome) {
        throw new Error("Cannot display an end screen without a completed level result.");
      }

      const outcome = this.outcome;
      const patternStatus = `${outcome.patternName.toUpperCase()} · ${outcome.completedNodes}/${outcome.totalNodes} NODES`;
      const rebounds = String(outcome.rebounds);
      const threadUsed = formatThreadUnits(outcome.threadUsed);
      const threadLeft =
        `${formatRemainingThread(outcome.threadRemaining)} / ${formatThreadUnits(outcome.threadCapacity)}`;

      this.menu.levelCompleteDescription.textContent =
        `Congratulations! You completed ${outcome.patternName}. Every seam node was reached after an angled-bumper rebound.`;
      this.menu.levelCompleteScore.textContent = `FINAL SCORE · ${outcome.score}`;
      this.menu.levelCompletePattern.textContent = `${patternStatus} COMPLETE`;
      this.menu.levelCompleteRebounds.textContent = rebounds;
      this.menu.levelCompleteThreadUsed.textContent = threadUsed;
      this.menu.levelCompleteThreadLeft.textContent = threadLeft;
      this.menu.levelCompleteNextLevel.hidden = outcome.level !== 1;
      this.menu.levelCompleteChooseLevels.hidden = outcome.level === 1;

      this.menu.gameOverDescription.textContent =
        `Your thread supplies are exhausted with ${outcome.completedNodes} of ${outcome.totalNodes} ` +
        `${outcome.patternName} seam nodes reached. Retry and plan a new indirect route.`;
      this.menu.gameOverScore.textContent = `FINAL SCORE · ${outcome.score}`;
      this.menu.gameOverPattern.textContent = `${patternStatus} REACHED`;
      this.menu.gameOverRebounds.textContent = rebounds;
      this.menu.gameOverThreadUsed.textContent = threadUsed;
      this.menu.gameOverThreadLeft.textContent = threadLeft;
    }

    _updateBobbinHud() {
      this._updatePatternHud();
      this.menu.scoreValue.textContent = String(this.systems.scoreHud.score);
      this._updateSoundControl();
      this.menu.gameFeedback.textContent = this.systems.threadPhysics.feedbackMessage;
      this.menu.gameFeedback.dataset.tone = this.systems.threadPhysics.feedbackTone;
      const selected = this.systems.bobbinArrays.getSelectedBobbin();
      this._updateBobbinResourceList();
      this._updateHazardHud();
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

      const thread = this.systems.threadPhysics.threads.get(selected.id);
      const isLowThread = selected.remainingThread > GEOMETRY_EPSILON &&
        selected.remainingThread <= selected.threadCapacity * LOW_THREAD_RATIO;
      const status = thread && thread.isConnected
        ? "ROUTED"
        : (selected.remainingThread <= GEOMETRY_EPSILON
        ? (selected.isActive ? "EMPTY" : "DEPLETED")
        : (isLowThread ? "LOW THREAD" : (selected.isActive ? "ACTIVE" : "READY")));
      this.menu.bobbinName.textContent = `${selected.label} · ${status}`;
      this.menu.bobbinDetail.textContent =
        `Thread laid: ${formatThreadUnits(selected.threadLength)} · rebounds: ${thread ? thread.reboundCount : 0} · ` +
        `spool: ${formatRemainingThread(selected.remainingThread)} / ${selected.threadCapacity}`;
      this.menu.bobbinMeter.hidden = false;
      this.menu.bobbinMeter.dataset.level = isLowThread
        ? "low"
        : (selected.remainingThread <= GEOMETRY_EPSILON ? "empty" : "normal");
      this.menu.bobbinMeter.setAttribute("aria-valuemax", String(selected.threadCapacity));
      this.menu.bobbinMeter.setAttribute("aria-valuenow", String(selected.remainingThread));
      const remainingPercent = selected.threadCapacity > 0
        ? Math.max(0, Math.min(100, (selected.remainingThread / selected.threadCapacity) * 100))
        : 0;
      this.menu.bobbinMeterFill.style.width = `${remainingPercent}%`;
      activateButton.disabled = Boolean(thread && thread.isConnected) ||
        (selected.remainingThread <= GEOMETRY_EPSILON && !selected.isActive);
      activateButton.textContent = thread && thread.isConnected
        ? "TARGET REACHED"
        : (selected.isActive
          ? "DEACTIVATE BOBBIN"
          : (selected.remainingThread <= GEOMETRY_EPSILON ? "SPOOL EMPTY" : "ACTIVATE BOBBIN"));
      activateButton.setAttribute("aria-pressed", String(selected.isActive));
    }

    _updateSoundControl() {
      const enabled = this.systems.effects.soundEnabled;
      this.menu.soundToggle.textContent = enabled ? "SOUND ON" : "SOUND OFF";
      this.menu.soundToggle.dataset.enabled = String(enabled);
      this.menu.soundToggle.setAttribute("aria-pressed", String(enabled));
      this.menu.soundToggle.setAttribute("aria-label", `Sound ${enabled ? "on" : "off"}`);
    }

    _updateBobbinResourceList() {
      const bobbins = this.systems.bobbinArrays.bobbins;
      const existing = new Map(
        Array.from(this.menu.bobbinResourceList.querySelectorAll("button[data-bobbin-id]"))
          .map((button) => [button.dataset.bobbinId, button])
      );
      this.menu.bobbinCount.textContent = `${bobbins.length} ${bobbins.length === 1 ? "SPOOL" : "SPOOLS"}`;

      bobbins.forEach((bobbin) => {
        let button = existing.get(bobbin.id);
        if (!button) {
          button = document.createElement("button");
          button.type = "button";
          button.className = "bobbin-supply";
          button.dataset.bobbinId = bobbin.id;
          button.setAttribute("aria-pressed", "false");

          const label = document.createElement("span");
          label.className = "bobbin-supply-label";
          const value = document.createElement("span");
          value.className = "bobbin-supply-value";
          const meter = document.createElement("span");
          meter.className = "bobbin-supply-meter";
          const fill = document.createElement("span");
          meter.append(fill);
          button.append(label, value, meter);
          this.menu.bobbinResourceList.append(button);
        }

        const thread = this.systems.threadPhysics.threads.get(bobbin.id);
        const isDepleted = bobbin.remainingThread <= GEOMETRY_EPSILON;
        const isLow = !isDepleted &&
          bobbin.remainingThread <= bobbin.threadCapacity * LOW_THREAD_RATIO;
        const isSelected = bobbin.id === this.systems.bobbinArrays.selectedBobbinId;
        const status = thread && thread.isConnected
          ? "ROUTED"
          : (isDepleted ? "DEPLETED" : (isLow ? "LOW THREAD" : (bobbin.isActive ? "ACTIVE" : "READY")));
        const compactStatus = thread && thread.isConnected
          ? "ROUTED"
          : (isDepleted ? "EMPTY" : (isLow ? "LOW" : (bobbin.isActive ? "ACTIVE" : "READY")));
        button.classList.toggle("is-selected", isSelected);
        button.dataset.level = isDepleted ? "empty" : (isLow ? "low" : "normal");
        button.setAttribute("aria-pressed", String(isSelected));
        const threadLength = formatThreadUnits(bobbin.threadLength);
        const rebounds = thread ? thread.reboundCount : 0;
        const supplyDescription =
          `${formatRemainingThread(bobbin.remainingThread)} of ${bobbin.threadCapacity} thread remaining, ${status.toLowerCase()}. ` +
          `Thread laid: ${threadLength}; rebounds: ${rebounds}.`;
        button.setAttribute(
          "aria-label",
          `${bobbin.label}: ${supplyDescription}${isSelected ? " Selected." : ""}`
        );
        button.title = `${bobbin.label}. ${supplyDescription}`;
        button.querySelector(".bobbin-supply-label").textContent = bobbin.label;
        button.querySelector(".bobbin-supply-value").textContent =
          `${formatRemainingThread(bobbin.remainingThread)}/${bobbin.threadCapacity} · ${compactStatus}`;
        button.querySelector(".bobbin-supply-meter span").style.width =
          `${bobbin.threadCapacity > 0
            ? Math.max(0, Math.min(100, (bobbin.remainingThread / bobbin.threadCapacity) * 100))
            : 0}%`;
      });

      existing.forEach((button, id) => {
        if (!bobbins.some((bobbin) => bobbin.id === id)) {
          button.remove();
        }
      });
    }

    _updateHazardHud() {
      const hazards = this.systems.branchKnots.hazards;
      const isLevelTwo = this.currentLevel === 2;
      this.menu.hazardStatus.hidden = !isLevelTwo || hazards.length === 0;
      if (!isLevelTwo) {
        return;
      }

      const existing = new Map(
        Array.from(this.menu.hazardStatusList.children)
          .map((item) => [item.dataset.hazardId, item])
      );
      hazards.forEach((hazard) => {
        let item = existing.get(hazard.id);
        if (!item) {
          item = document.createElement("span");
          item.className = "hazard-status-item";
          item.dataset.hazardId = hazard.id;
          this.menu.hazardStatusList.append(item);
        }
        const stateLabels = {
          dormant: "LATER",
          growing: "GROWING",
          warning: "WARNING",
          active: "DANGER"
        };
        item.dataset.state = hazard.growthState;
        item.textContent = `${hazard.label.replace(" Branch Knot", "").toUpperCase()} · ${stateLabels[hazard.growthState]}`;
      });
      existing.forEach((item, id) => {
        if (!hazards.some((hazard) => hazard.id === id)) {
          item.remove();
        }
      });
    }

    _updatePatternHud() {
      const pattern = this.systems.seamObjectives;
      const progress = pattern.getProgress();
      const percent = progress.total > 0 ? (progress.completed / progress.total) * 100 : 0;
      this.menu.patternProgressLabel.textContent =
        `${pattern.patternName.toUpperCase()} · ${progress.completed} / ${progress.total} NODES`;
      this.menu.patternProgressMeter.setAttribute("aria-valuemax", String(progress.total));
      this.menu.patternProgressMeter.setAttribute("aria-valuenow", String(progress.completed));
      this.menu.patternProgressFill.style.width = `${percent}%`;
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

      if (pointer.justPressed && hovered) {
        this._selectBobbin(hovered);
      }
    }

    _selectBobbin(bobbin) {
      if (!this.state.is(GameState.PLAYING) || !this.systems.bobbinArrays.bobbins.includes(bobbin)) {
        return;
      }
      this.systems.bobbinArrays.selectedBobbinId = bobbin.id;
      this.systems.effects.playBobbinSelect();
      const thread = this.systems.threadPhysics.threads.get(bobbin.id);
      const feedback = thread && thread.isConnected
        ? `${bobbin.label} already has a routed seam. Select another bobbin to continue.`
        : (bobbin.remainingThread <= GEOMETRY_EPSILON
          ? `${bobbin.label} is depleted. Select another bobbin to continue.`
          : (bobbin.isActive
            ? `${bobbin.label} selected. Its thread and supply are preserved.`
            : `${bobbin.label} selected. Activate it to guide thread.`));
      this.systems.threadPhysics.setFeedback(
        feedback,
        bobbin.remainingThread <= GEOMETRY_EPSILON && !(thread && thread.isConnected)
          ? "warning"
          : "info"
      );
      this._updateBobbinHud();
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
        return;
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

    _finishLevel(won) {
      if (!this.state.is(GameState.PLAYING)) {
        return;
      }

      const bobbins = this.systems.bobbinArrays.bobbins;
      const isPatternComplete = this.systems.seamObjectives.isComplete;
      const areAllSpoolsEmpty = bobbins.length > 0 &&
        bobbins.every((bobbin) => bobbin.remainingThread <= GEOMETRY_EPSILON);
      if ((won && !isPatternComplete) || (!won && (isPatternComplete || !areAllSpoolsEmpty))) {
        return;
      }

      const progress = this.systems.seamObjectives.getProgress();
      this.outcome = {
        level: this.currentLevel,
        patternName: this.systems.seamObjectives.patternName,
        completedNodes: progress.completed,
        totalNodes: progress.total,
        score: this.systems.scoreHud.score,
        rebounds: Array.from(this.systems.threadPhysics.threads.values())
          .reduce((total, thread) => total + thread.reboundCount, 0),
        threadUsed: bobbins.reduce((total, bobbin) => total + bobbin.threadLength, 0),
        threadRemaining: bobbins.reduce((total, bobbin) => total + bobbin.remainingThread, 0),
        threadCapacity: bobbins.reduce((total, bobbin) => total + bobbin.threadCapacity, 0)
      };

      bobbins.forEach((bobbin) => {
        bobbin.isActive = false;
      });
      this.systems.threadPhysics.threads.forEach((thread) => {
        thread.isActive = false;
      });

      if (won) {
        this.systems.effects.playLevelComplete();
        this._transitionTo(GameState.LEVEL_COMPLETE);
        return;
      }

      this.systems.threadPhysics.setFeedback(
        "All thread supplies are empty. The pattern is unfinished.",
        "warning"
      );
      this.systems.effects.playGameOver();
      this._transitionTo(GameState.GAME_OVER);
    }

    _onResize() {
      const stage = this.canvas.parentElement;
      const shell = stage && stage.parentElement;
      if (!stage || !shell) {
        return;
      }
      const shellStyle = window.getComputedStyle(shell);
      const stageStyle = window.getComputedStyle(stage);
      const horizontalPadding = parseFloat(shellStyle.paddingLeft) + parseFloat(shellStyle.paddingRight);
      const verticalPadding = parseFloat(shellStyle.paddingTop) + parseFloat(shellStyle.paddingBottom);
      const stageBorderWidth = parseFloat(stageStyle.borderLeftWidth) +
        parseFloat(stageStyle.borderRightWidth);
      const stageBorderHeight = parseFloat(stageStyle.borderTopWidth) +
        parseFloat(stageStyle.borderBottomWidth);
      const availWidth = Math.max(1, shell.clientWidth - horizontalPadding - stageBorderWidth);
      const availHeight = Math.max(1, shell.clientHeight - verticalPadding - stageBorderHeight);
      const targetRatio = GAME_CONFIG.BASE_WIDTH / GAME_CONFIG.BASE_HEIGHT;

      let canvasCssWidth = availWidth;
      let canvasCssHeight = canvasCssWidth / targetRatio;

      if (canvasCssHeight > availHeight) {
        canvasCssHeight = availHeight;
        canvasCssWidth = canvasCssHeight * targetRatio;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      stage.style.width = `${canvasCssWidth + stageBorderWidth}px`;
      stage.style.height = `${canvasCssHeight + stageBorderHeight}px`;
      const backingWidth = Math.floor(GAME_CONFIG.BASE_WIDTH * dpr);
      const backingHeight = Math.floor(GAME_CONFIG.BASE_HEIGHT * dpr);
      if (this.canvas.width !== backingWidth || this.canvas.height !== backingHeight) {
        this.canvas.width = backingWidth;
        this.canvas.height = backingHeight;
      }
      this.canvas.style.width = "100%";
      this.canvas.style.height = "100%";
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.input.syncPointerAfterResize();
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
        const previousScore = this.systems.scoreHud.score;
        this.systems.scoreHud.updateScore(
          this.systems.bobbinArrays.bobbins,
          this.systems.seamObjectives
        );
        if (
          this.systems.threadPhysics.resourceChanged ||
          this.systems.threadPhysics.connectionChanged ||
          this.systems.threadPhysics.feedbackChanged ||
          this.systems.branchKnots.statusChanged ||
          this.systems.scoreHud.score !== previousScore
        ) {
          this._updateBobbinHud();
        }
        if (this.systems.seamObjectives.isComplete) {
          this._finishLevel(true);
        } else {
          const bobbins = this.systems.bobbinArrays.bobbins;
          const allThreadSpent = bobbins.length > 0 &&
            bobbins.every((bobbin) => bobbin.remainingThread <= GEOMETRY_EPSILON);
          if (allThreadSpent) {
            this._finishLevel(false);
          }
        }
      }
    }

    render() {
      const ctx = this.ctx;
      const activeLevel = this.currentLevel && LEVEL_CONFIGS[this.currentLevel];
      if (activeLevel && activeLevel.environment === "knot-terrace") {
        this._renderAdvancedTerrace(ctx, activeLevel);
      } else {
        this._renderGarden(ctx);
      }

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

    _renderAdvancedTerrace(ctx, level) {
      const width = GAME_CONFIG.BASE_WIDTH;
      const height = GAME_CONFIG.BASE_HEIGHT;
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, "#203a48");
      sky.addColorStop(0.48, "#536b67");
      sky.addColorStop(1, "#c09169");
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      const moonGlow = ctx.createRadialGradient(1010, 142, 10, 1010, 142, 470);
      moonGlow.addColorStop(0, "rgba(255, 218, 160, 0.62)");
      moonGlow.addColorStop(0.38, "rgba(224, 172, 119, 0.2)");
      moonGlow.addColorStop(1, "rgba(224, 172, 119, 0)");
      ctx.fillStyle = moonGlow;
      ctx.fillRect(480, 0, 800, 490);

      ctx.fillStyle = "rgba(255, 229, 183, 0.68)";
      ctx.beginPath();
      ctx.arc(1032, 132, 38, 0, Math.PI * 2);
      ctx.fill();

      this._drawRidge(ctx, [
        [0, 328], [118, 258], [256, 305], [388, 224], [533, 292],
        [681, 222], [826, 287], [965, 216], [1118, 278], [1280, 220]
      ], "#557471", 0.72);
      this._drawRidge(ctx, [
        [0, 374], [150, 308], [305, 351], [464, 273], [625, 345],
        [790, 288], [956, 351], [1127, 292], [1280, 342]
      ], "#3e5b5c", 0.56);

      const lowMist = ctx.createLinearGradient(0, 330, 0, 490);
      lowMist.addColorStop(0, "rgba(216, 205, 168, 0)");
      lowMist.addColorStop(1, "rgba(216, 205, 168, 0.28)");
      ctx.fillStyle = lowMist;
      ctx.fillRect(0, 320, width, 180);

      this._drawBambooSilhouette(ctx, 22, 425, 0.9, "#344f4b", 0.55);
      this._drawBambooSilhouette(ctx, 1240, 420, 0.95, "#344f4b", 0.52);
      this._drawCloud(ctx, 390, 164, 0.7);
      this._drawCloud(ctx, 752, 112, 0.52);

      level.terraces.forEach((terrace) => {
        this._drawPlatform(ctx, terrace.points, terrace.sideColor, terrace.topColor);
      });

      [
        [404, 458, 24, 10, -0.12], [448, 448, 22, 9, 0.08],
        [490, 439, 20, 8, -0.08], [770, 451, 24, 10, 0.12],
        [812, 442, 20, 8, -0.1]
      ].forEach((stone) => this._drawSteppingStone(ctx, ...stone));

      this._drawTwistedBonsai(ctx, 208, 438, 0.72, false);
      this._drawTwistedBonsai(ctx, 1082, 432, 0.68, true);
      this._drawStone(ctx, 91, 497, 29, 15);
      this._drawStone(ctx, 1182, 496, 28, 14);
      this._drawLantern(ctx, 420, 496, 0.78);
      this._drawLantern(ctx, 1114, 493, 0.7);
      this._drawGrassTuft(ctx, 172, 524, 0.88);
      this._drawGrassTuft(ctx, 388, 532, 0.78);
      this._drawGrassTuft(ctx, 895, 529, 0.88);
      this._drawGrassTuft(ctx, 1143, 532, 0.82);

      level.knotReserves.forEach((reserve) => {
        this._drawKnotReserve(ctx, reserve.x, reserve.y, reserve.radius);
      });

      [
        [154, 578, 49, 9], [440, 611, 42, 8], [650, 587, 48, 9],
        [883, 610, 42, 8], [1092, 580, 51, 10]
      ].forEach((patch) => {
        ctx.fillStyle = "rgba(62, 92, 63, 0.55)";
        ctx.beginPath();
        ctx.ellipse(patch[0], patch[1], patch[2], patch[3], 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(190, 163, 103, 0.38)";
        ctx.beginPath();
        ctx.ellipse(patch[0] - patch[2] * 0.18, patch[1] - 2, patch[2] * 0.35, patch[3] * 0.42, -0.1, 0, Math.PI * 2);
        ctx.fill();
      });

      const vignette = ctx.createRadialGradient(640, 355, 245, 640, 355, 800);
      vignette.addColorStop(0, "rgba(30, 42, 39, 0)");
      vignette.addColorStop(1, "rgba(18, 30, 34, 0.4)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    }

    _drawTwistedBonsai(ctx, x, baseY, scale, flip) {
      ctx.save();
      ctx.translate(x, baseY);
      ctx.scale((flip ? -1 : 1) * scale, scale);

      ctx.fillStyle = "rgba(25, 30, 26, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 0, 88, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#493729";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 24;
      ctx.beginPath();
      ctx.moveTo(-2, 0);
      ctx.bezierCurveTo(-36, -44, 28, -78, -8, -119);
      ctx.bezierCurveTo(-42, -160, 30, -177, 2, -220);
      ctx.bezierCurveTo(-20, -251, 16, -273, 43, -292);
      ctx.stroke();
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(-8, -116);
      ctx.bezierCurveTo(-54, -132, -78, -169, -111, -181);
      ctx.moveTo(6, -177);
      ctx.bezierCurveTo(53, -183, 81, -217, 105, -246);
      ctx.moveTo(0, -229);
      ctx.bezierCurveTo(-45, -250, -71, -275, -84, -300);
      ctx.moveTo(31, -270);
      ctx.bezierCurveTo(65, -276, 95, -293, 119, -319);
      ctx.stroke();

      ctx.strokeStyle = "rgba(209, 166, 103, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-2, -10);
      ctx.bezierCurveTo(31, -49, -30, -79, 10, -119);
      ctx.bezierCurveTo(39, -154, -31, -180, 11, -218);
      ctx.bezierCurveTo(39, -247, 8, -268, 43, -292);
      ctx.stroke();

      const clusters = [
        [-111, -187, 48, 27, "#496b4d"], [-77, -214, 48, 29, "#60794c"],
        [-38, -192, 49, 28, "#788553"], [-13, -238, 46, 28, "#4e704b"],
        [25, -255, 51, 30, "#71804d"], [67, -224, 48, 29, "#52734c"],
        [102, -258, 46, 28, "#657a4e"], [125, -222, 40, 25, "#7b8050"],
        [-81, -157, 41, 25, "#6a7c4c"], [-25, -166, 44, 26, "#4b6b49"],
        [44, -178, 45, 28, "#71834f"], [93, -190, 39, 24, "#526f4a"]
      ];
      clusters.forEach((cluster, index) => {
        const [leafX, leafY, radiusX, radiusY, color] = cluster;
        ctx.fillStyle = "rgba(25, 38, 29, 0.22)";
        ctx.beginPath();
        ctx.ellipse(leafX + 2, leafY + 6, radiusX, radiusY * 0.8, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(leafX, leafY, radiusX, radiusY, (index % 3 - 1) * 0.09, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(215, 187, 119, 0.38)";
        ctx.beginPath();
        ctx.ellipse(leafX - radiusX * 0.18, leafY - radiusY * 0.3, radiusX * 0.45, radiusY * 0.26, -0.15, Math.PI, Math.PI * 1.94);
        ctx.fill();
        ctx.fillStyle = "rgba(224, 196, 128, 0.75)";
        ctx.beginPath();
        ctx.arc(leafX + radiusX * 0.2, leafY - radiusY * 0.1, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    _drawKnotReserve(ctx, x, y, radius) {
      ctx.save();
      ctx.fillStyle = "rgba(44, 63, 48, 0.28)";
      ctx.beginPath();
      ctx.ellipse(x, y + 5, radius * 1.3, radius * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(211, 183, 126, 0.42)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.strokeStyle = "rgba(146, 132, 91, 0.56)";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x - radius * 0.35, y + radius * 0.12);
      ctx.bezierCurveTo(x - radius * 0.42, y - radius * 0.28, x + radius * 0.4, y - radius * 0.25, x + radius * 0.2, y + radius * 0.12);
      ctx.bezierCurveTo(x + radius * 0.08, y + radius * 0.33, x - radius * 0.2, y + radius * 0.24, x - radius * 0.04, y - radius * 0.08);
      ctx.stroke();

      ctx.fillStyle = "rgba(227, 208, 161, 0.62)";
      ctx.font = "700 7px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText("KNOT RESERVE", x, y + radius * 0.67);
      ctx.restore();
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
      const activeLevel = this.currentLevel && LEVEL_CONFIGS[this.currentLevel];
      ctx.save();
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(36, 52, 43, 0.76)";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.letterSpacing = "2px";
      ctx.fillText(
        this.state.is(GameState.PLAYING) && activeLevel
          ? `LEVEL ${this.currentLevel}  /  ${activeLevel.name.toUpperCase()}`
          : "G1242  /  THE GARDEN ARCHIVE",
        42,
        38
      );
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(45, 59, 47, 0.68)";
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        this.state.is(GameState.PLAYING)
          ? "BOBBIN  →  BUMPER  →  SEAM"
          : "ENVIRONMENT STUDY     •     01",
        1238,
        38
      );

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
