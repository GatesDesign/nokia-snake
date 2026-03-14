const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const levelLabelEl = document.getElementById("levelLabel");
const sizeLabelEl = document.getElementById("sizeLabel");

const levelSelect = document.getElementById("levelSelect");
const sizeSelect = document.getElementById("sizeSelect");
const applyBtn = document.getElementById("applyBtn");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayMessage = document.getElementById("overlayMessage");
const restartBtn = document.getElementById("restartBtn");
const deviceEl = document.querySelector(".device");
const hudEl = document.querySelector(".hud");
const controlsEl = document.querySelector(".controls");
const screenWrapEl = document.querySelector(".screen-wrap");

const GRID_SIZE = 24;
const CELL = canvas.width / GRID_SIZE;
const HIGH_SCORE_KEY = "nokia_snake_high_score_v2";

const LEVEL_SPEEDS = {
 1: 180,
 2: 168,
 3: 156,
 4: 144,
 5: 132,
 6: 122,
 7: 114,
 8: 106,
 9: 98,
 10: 92
};

const SIZE_PRESETS = {
 small: { length: 3, scale: 0.62, label: "S" },
 medium: { length: 5, scale: 0.82, label: "M" },
 large: { length: 7, scale: 1.0, label: "L" }
};

const VISUALS = {
 boardTop: "#143426",
 boardBottom: "#091810",
 boardGrid: "rgba(174, 255, 208, 0.08)",
 wallTop: "#5f805d",
 wallBottom: "#2e4a31",
 wallBorder: "rgba(234, 255, 234, 0.25)",
 foodCore: "#ffd8a2",
 foodShell: "#ff8158",
 foodGlow: "rgba(255, 136, 100, 0.55)",
 snakeBodyA: "#80ea8f",
 snakeBodyB: "#2d8d4e",
 snakeHeadA: "#b8ffc2",
 snakeHeadB: "#43b86a",
 snakeOutline: "rgba(10, 44, 22, 0.35)",
 eyeWhite: "#f4fff1",
 pupil: "#0b2112",
 tongue: "rgba(255, 105, 119, 0.9)"
};

function readHighScore() {
 const raw = localStorage.getItem(HIGH_SCORE_KEY);
 const value = Number(raw);
 if (Number.isFinite(value)) {
 if (Math.sign(value) !== -1) {
 return Math.floor(value);
 }
 }
 return 0;
}

function writeHighScore(value) {
 localStorage.setItem(HIGH_SCORE_KEY, String(value));
}

function keyFor(x, y) {
 return String(x) + "," + String(y);
}

function isInsideBoard(point) {
 if (Math.sign(point.x) === -1) {
 return false;
 }

 if (Math.sign(point.y) === -1) {
 return false;
 }

 if (Math.sign((GRID_SIZE - 1) - point.x) === -1) {
 return false;
 }

 if (Math.sign((GRID_SIZE - 1) - point.y) === -1) {
 return false;
 }

 return true;
}

function addWallCell(walls, wallMap, x, y) {
 if (!isInsideBoard({ x: x, y: y })) {
 return;
 }

 const key = keyFor(x, y);
 if (wallMap[key]) {
 return;
 }

 wallMap[key] = true;
 walls.push({ x: x, y: y });
}

function addHorizontalWall(walls, wallMap, y, xStart, xEnd, gapStart, gapEnd) {
 let x = xStart;
 while (Math.sign(xEnd - x) !== -1) {
 let skip = false;

 if (gapStart !== null) {
 if (gapEnd !== null) {
 if (Math.sign(x - gapStart) !== -1) {
 if (Math.sign(gapEnd - x) !== -1) {
 skip = true;
 }
 }
 }
 }

 if (!skip) {
 addWallCell(walls, wallMap, x, y);
 }
 x += 1;
 }
}

function addVerticalWall(walls, wallMap, x, yStart, yEnd, gapStart, gapEnd) {
 let y = yStart;
 while (Math.sign(yEnd - y) !== -1) {
 let skip = false;

 if (gapStart !== null) {
 if (gapEnd !== null) {
 if (Math.sign(y - gapStart) !== -1) {
 if (Math.sign(gapEnd - y) !== -1) {
 skip = true;
 }
 }
 }
 }

 if (!skip) {
 addWallCell(walls, wallMap, x, y);
 }
 y += 1;
 }
}

function makeLevelWalls(level) {
 const walls = [];
 const wallMap = {};

 if (level === 2) {
 addHorizontalWall(walls, wallMap, 6, 4, 19, 10, 13);
 addHorizontalWall(walls, wallMap, 17, 4, 19, 10, 13);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 3) {
 addVerticalWall(walls, wallMap, 6, 4, 19, 10, 13);
 addVerticalWall(walls, wallMap, 17, 4, 19, 10, 13);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 4) {
 addHorizontalWall(walls, wallMap, 5, 4, 19, 11, 12);
 addHorizontalWall(walls, wallMap, 18, 4, 19, 11, 12);
 addVerticalWall(walls, wallMap, 4, 6, 17, 11, 12);
 addVerticalWall(walls, wallMap, 19, 6, 17, 11, 12);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 5) {
 addHorizontalWall(walls, wallMap, 4, 3, 20, 11, 12);
 addHorizontalWall(walls, wallMap, 19, 3, 20, 11, 12);
 addVerticalWall(walls, wallMap, 3, 5, 18, 11, 12);
 addVerticalWall(walls, wallMap, 20, 5, 18, 11, 12);
 addHorizontalWall(walls, wallMap, 10, 7, 16, 11, 12);
 addHorizontalWall(walls, wallMap, 13, 7, 16, 11, 12);
 addVerticalWall(walls, wallMap, 9, 7, 16, 11, 12);
 addVerticalWall(walls, wallMap, 14, 7, 16, 11, 12);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 6) {
 addHorizontalWall(walls, wallMap, 8, 3, 20, 11, 12);
 addHorizontalWall(walls, wallMap, 15, 3, 20, 11, 12);
 addVerticalWall(walls, wallMap, 8, 3, 20, 11, 12);
 addVerticalWall(walls, wallMap, 15, 3, 20, 11, 12);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 7) {
 addHorizontalWall(walls, wallMap, 6, 2, 21, 5, 7);
 addHorizontalWall(walls, wallMap, 12, 2, 21, 10, 12);
 addHorizontalWall(walls, wallMap, 18, 2, 21, 15, 17);
 addVerticalWall(walls, wallMap, 11, 4, 20, 9, 11);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 8) {
 addVerticalWall(walls, wallMap, 5, 3, 20, 8, 10);
 addVerticalWall(walls, wallMap, 11, 3, 20, 14, 16);
 addVerticalWall(walls, wallMap, 17, 3, 20, 6, 8);
 addHorizontalWall(walls, wallMap, 10, 3, 20, 9, 11);
 addHorizontalWall(walls, wallMap, 14, 3, 20, 13, 15);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 9) {
 addHorizontalWall(walls, wallMap, 4, 4, 19, 11, 12);
 addHorizontalWall(walls, wallMap, 19, 4, 19, 11, 12);
 addVerticalWall(walls, wallMap, 4, 5, 18, 11, 12);
 addVerticalWall(walls, wallMap, 19, 5, 18, 11, 12);
 addHorizontalWall(walls, wallMap, 11, 7, 10, null, null);
 addHorizontalWall(walls, wallMap, 11, 13, 16, null, null);
 addVerticalWall(walls, wallMap, 11, 7, 10, null, null);
 addVerticalWall(walls, wallMap, 11, 13, 16, null, null);
 return { walls: walls, wallMap: wallMap };
 }

 if (level === 10) {
 addHorizontalWall(walls, wallMap, 5, 3, 20, 6, 7);
 addHorizontalWall(walls, wallMap, 9, 3, 20, 13, 14);
 addHorizontalWall(walls, wallMap, 14, 3, 20, 9, 10);
 addHorizontalWall(walls, wallMap, 18, 3, 20, 16, 17);
 addVerticalWall(walls, wallMap, 6, 4, 19, 8, 9);
 addVerticalWall(walls, wallMap, 12, 4, 19, 13, 14);
 addVerticalWall(walls, wallMap, 18, 4, 19, 6, 7);
 return { walls: walls, wallMap: wallMap };
 }

 return { walls: walls, wallMap: wallMap };
}
function baseInterval(level) {
 const value = LEVEL_SPEEDS[level];
 if (typeof value === "number") {
 return value;
 }
 return LEVEL_SPEEDS[1];
}

const state = {
 snake: [],
 dir: { x: 1, y: 0 },
 nextDir: { x: 1, y: 0 },
 food: { x: 0, y: 0, bonus: 10 },
 walls: [],
 wallMap: {},
 score: 0,
 foodCount: 0,
 highScore: readHighScore(),
 level: 1,
 sizeKey: "medium",
 moveInterval: baseInterval(1),
 moveTimer: 0,
 pulse: 0,
 alive: false,
 paused: false,
 started: false
};

function px(value) {
 const numeric = Number.parseFloat(value);
 if (Number.isFinite(numeric)) {
 return numeric;
 }
 return 0;
}

function fitBoardToViewport() {
 if (!deviceEl) {
 return;
 }

 if (!screenWrapEl) {
 return;
 }

 const bodyStyles = getComputedStyle(document.body);
 const bodyPadY = px(bodyStyles.paddingTop) + px(bodyStyles.paddingBottom);

 const deviceStyles = getComputedStyle(deviceEl);
 const devicePadX = px(deviceStyles.paddingLeft) + px(deviceStyles.paddingRight);
 const devicePadY = px(deviceStyles.paddingTop) + px(deviceStyles.paddingBottom);
 const deviceBorderX = px(deviceStyles.borderLeftWidth) + px(deviceStyles.borderRightWidth);
 const deviceBorderY = px(deviceStyles.borderTopWidth) + px(deviceStyles.borderBottomWidth);
 const rowGap = px(deviceStyles.rowGap);

 let hudHeight = 0;
 if (hudEl) {
 hudHeight = hudEl.offsetHeight;
 }

 let controlsHeight = 0;
 if (controlsEl) {
 controlsHeight = controlsEl.offsetHeight;
 }

 const viewportHeight = window.innerHeight;
 const maxBoardHeight = viewportHeight - bodyPadY - devicePadY - deviceBorderY - hudHeight - controlsHeight - rowGap * 2 - 6;
 const maxBoardWidth = deviceEl.clientWidth - devicePadX - deviceBorderX - 2;

 let boardSize = Math.floor(Math.min(maxBoardHeight, maxBoardWidth));

 if (!Number.isFinite(boardSize)) {
 boardSize = 260;
 }

 if (Math.sign(boardSize) !== 1) {
 boardSize = 1;
 }

 screenWrapEl.style.width = String(boardSize) + "px";
 screenWrapEl.style.height = String(boardSize) + "px";
}

function hasWall(x, y) {
 return Boolean(state.wallMap[keyFor(x, y)]);
}

function hasSnake(x, y) {
 let i = 0;
 while (i !== state.snake.length) {
 const segment = state.snake[i];
 if (segment.x === x) {
 if (segment.y === y) {
 return true;
 }
 }
 i += 1;
 }
 return false;
}

function canPlaceStartSnake(row, headX, length) {
 let i = 0;
 while (i !== length) {
 const x = headX - i;
 if (Math.sign(x) === -1) {
 return false;
 }

 if (hasWall(x, row)) {
 return false;
 }
 i += 1;
 }
 return true;
}

function buildStartSnake(length) {
 const candidates = [
 Math.floor(GRID_SIZE / 2),
 2,
 GRID_SIZE - 3,
 5,
 GRID_SIZE - 6,
 8,
 GRID_SIZE - 9
 ];

 const maxHead = GRID_SIZE - 3;
 let headX = length + 2;
 if (Math.sign(headX - maxHead) === 1) {
 headX = maxHead;
 }

 let r = 0;
 while (r !== candidates.length) {
 const row = candidates[r];
 if (canPlaceStartSnake(row, headX, length)) {
 const snake = [];
 let i = 0;
 while (i !== length) {
 snake.push({ x: headX - i, y: row });
 i += 1;
 }
 return snake;
 }
 r += 1;
 }

 const fallback = [];
 let i = 0;
 while (i !== length) {
 fallback.push({ x: headX - i, y: 2 });
 i += 1;
 }
 return fallback;
}


function randomBonus() {
 return Math.floor(Math.random() * 11) + 10;
}

function spawnFood() {
 let guard = 0;
 while (true) {
 const point = {
 x: Math.floor(Math.random() * GRID_SIZE),
 y: Math.floor(Math.random() * GRID_SIZE),
 bonus: randomBonus()
 };

 if (!hasWall(point.x, point.y)) {
 if (!hasSnake(point.x, point.y)) {
 return point;
 }
 }

 guard += 1;
 if (guard === 5000) {
 return { x: 1, y: 1, bonus: 10 };
 }
 }
}

function applyLevelChange(nextLevel) {
 state.level = nextLevel;
 levelSelect.value = String(state.level);
 const levelPack = makeLevelWalls(state.level);
 const filtered = [];
 const filteredMap = {};
 let i = 0;
 while (i !== levelPack.walls.length) {
 const wall = levelPack.walls[i];
 let skip = false;
 if (state.food.x === wall.x) {
 if (state.food.y === wall.y) {
 skip = true;
 }
 }
 if (!hasSnake(wall.x, wall.y)) {
 if (!skip) {
 const key = keyFor(wall.x, wall.y);
 filteredMap[key] = true;
 filtered.push(wall);
 }
 }
 i += 1;
 }
 state.walls = filtered;
 state.wallMap = filteredMap;
 if (hasWall(state.food.x, state.food.y)) {
 state.food = spawnFood();
 return;
 }
 if (hasSnake(state.food.x, state.food.y)) {
 state.food = spawnFood();
 }
}

function updateHUD() {
 scoreEl.textContent = String(state.score);
 highScoreEl.textContent = String(state.highScore);
 levelLabelEl.textContent = String(state.level);
 sizeLabelEl.textContent = SIZE_PRESETS[state.sizeKey].label;
}

function showOverlay(title, message, buttonLabel) {
 overlayTitle.textContent = title;
 overlayMessage.textContent = message;
 restartBtn.textContent = buttonLabel;
 overlay.classList.remove("hidden");
}

function hideOverlay() {
 overlay.classList.add("hidden");
}

function applySelectionValues() {
 let selectedLevel = Number(levelSelect.value);
 if (!Number.isFinite(selectedLevel)) {
 selectedLevel = 1;
 }

 if (Math.sign(selectedLevel - 1) === -1) {
 selectedLevel = 1;
 }

 if (Math.sign(10 - selectedLevel) === -1) {
 selectedLevel = 10;
 }

 let selectedSize = sizeSelect.value;
 if (!SIZE_PRESETS[selectedSize]) {
 selectedSize = "medium";
 }

 state.level = selectedLevel;
 state.sizeKey = selectedSize;
}

function startNewGame() {
 applySelectionValues();

 const levelPack = makeLevelWalls(state.level);
 state.walls = levelPack.walls;
 state.wallMap = levelPack.wallMap;

 const preset = SIZE_PRESETS[state.sizeKey];
 state.snake = buildStartSnake(preset.length);
 state.dir = { x: 1, y: 0 };
 state.nextDir = { x: 1, y: 0 };
 state.food = spawnFood();

 state.score = 0;
 state.foodCount = 0;
 state.alive = true;
 state.paused = false;
 state.started = true;
 state.moveTimer = 0;
 state.moveInterval = baseInterval(state.level);

 hideOverlay();
 updateHUD();
 fitBoardToViewport();
}

function setPaused(nextPaused) {
 if (!state.started) {
 return;
 }

 if (!state.alive) {
 return;
 }

 state.paused = nextPaused;
 if (state.paused) {
 showOverlay("Paused", "Press Space to continue.", "Resume");
 return;
 }

 hideOverlay();
}

function queueDirection(x, y) {
 if (!state.alive) {
 return;
 }

 if (state.paused) {
 return;
 }

 if (x === 0) {
 if (y === 0) {
 return;
 }
 } else {
 if (y !== 0) {
 return;
 }
 }

 if (state.dir.x + x === 0) {
 if (state.dir.y + y === 0) {
 return;
 }
 }

 state.nextDir = { x: x, y: y };
}

function endGame(message) {
 state.alive = false;
 state.paused = false;
 showOverlay("Game Over", message, "Restart");
}

function stepGame() {
 state.dir = { x: state.nextDir.x, y: state.nextDir.y };

 const head = state.snake[0];
 const nextHead = {
 x: head.x + state.dir.x,
 y: head.y + state.dir.y
 };

 if (!isInsideBoard(nextHead)) {
 endGame("You hit the border.");
 return;
 }

 if (hasWall(nextHead.x, nextHead.y)) {
 endGame("You hit a wall.");
 return;
 }

 let grow = false;
 if (nextHead.x === state.food.x) {
 if (nextHead.y === state.food.y) {
 grow = true;
 }
 }

 let stopIndex = state.snake.length;
 if (!grow) {
 stopIndex -= 1;
 }

 let i = 0;
 while (i !== stopIndex) {
 const segment = state.snake[i];
 if (segment.x === nextHead.x) {
 if (segment.y === nextHead.y) {
 endGame("You hit yourself.");
 return;
 }
 }
 i += 1;
 }

 state.snake.unshift(nextHead);

 if (grow) {
 const bonus = Number.isFinite(state.food.bonus) ? state.food.bonus : randomBonus();
 state.score += bonus;
 state.foodCount += 1;
 if (state.foodCount % 10 === 0) {
 if (state.level < 10) {
 applyLevelChange(state.level + 1);
 }
 }
 if (Math.sign(state.score - state.highScore) === 1) {
 state.highScore = state.score;
 writeHighScore(state.highScore);
 }

 const speedDrop = Math.floor(state.foodCount / 4) * 3;
 state.moveInterval = Math.max(70, baseInterval(state.level) - speedDrop);

 const freeCells = GRID_SIZE * GRID_SIZE - state.walls.length;
 if (state.snake.length === freeCells) {
 state.alive = false;
 showOverlay("You Win", "Board filled. Perfect run.", "Play Again");
 updateHUD();
 return;
 }

 state.food = spawnFood();
 updateHUD();
 return;
 }

 state.snake.pop();
}

function boardNoise(x, y) {
 const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
 return value - Math.floor(value);
}

function roundedRectPath(x, y, width, height, radius) {
 const r = Math.min(radius, width * 0.5, height * 0.5);
 ctx.beginPath();
 ctx.moveTo(x + r, y);
 ctx.lineTo(x + width - r, y);
 ctx.quadraticCurveTo(x + width, y, x + width, y + r);
 ctx.lineTo(x + width, y + height - r);
 ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
 ctx.lineTo(x + r, y + height);
 ctx.quadraticCurveTo(x, y + height, x, y + height - r);
 ctx.lineTo(x, y + r);
 ctx.quadraticCurveTo(x, y, x + r, y);
 ctx.closePath();
}

function drawBoard() {
 const base = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
 base.addColorStop(0, VISUALS.boardTop);
 base.addColorStop(1, VISUALS.boardBottom);
 ctx.fillStyle = base;
 ctx.fillRect(0, 0, canvas.width, canvas.height);

 let y = 0;
 while (y !== GRID_SIZE) {
 let x = 0;
 while (x !== GRID_SIZE) {
 const n = boardNoise(x, y);
 const alpha = 0.025 + n * 0.035;
 ctx.fillStyle = "rgba(191, 255, 217, " + alpha.toFixed(3) + ")";
 ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
 x += 1;
 }
 y += 1;
 }

 ctx.strokeStyle = VISUALS.boardGrid;
 ctx.lineWidth = 1;
 let i = 0;
 while (i !== GRID_SIZE + 1) {
 const pos = i * CELL + 0.5;

 ctx.beginPath();
 ctx.moveTo(pos, 0);
 ctx.lineTo(pos, canvas.height);
 ctx.stroke();

 ctx.beginPath();
 ctx.moveTo(0, pos);
 ctx.lineTo(canvas.width, pos);
 ctx.stroke();

 i += 1;
 }
}

function drawWalls() {
 let i = 0;
 while (i !== state.walls.length) {
 const wall = state.walls[i];
 const x = wall.x * CELL + 1.6;
 const y = wall.y * CELL + 1.6;
 const size = CELL - 3.2;

 const grad = ctx.createLinearGradient(x, y, x, y + size);
 grad.addColorStop(0, VISUALS.wallTop);
 grad.addColorStop(1, VISUALS.wallBottom);

 roundedRectPath(x, y, size, size, CELL * 0.16);
 ctx.fillStyle = grad;
 ctx.fill();

 ctx.lineWidth = 1.1;
 ctx.strokeStyle = VISUALS.wallBorder;
 ctx.stroke();
 i += 1;
 }
}

function drawFood() {
 const centerX = (state.food.x + 0.5) * CELL;
 const centerY = (state.food.y + 0.5) * CELL;
 const pulse = (Math.sin(state.pulse * 0.016) + 1) * 0.5;
 const bonusValue = Number.isFinite(state.food.bonus) ? state.food.bonus : 10;
 const bonusRatio = Math.min(1, Math.max(0, (bonusValue - 10) / 10));
 const coreRadius = CELL * (0.18 + pulse * 0.1 + bonusRatio * 0.05);
 const glowRadius = coreRadius * (3.2 + bonusRatio * 1.2);

 const glow = ctx.createRadialGradient(centerX, centerY, 1, centerX, centerY, glowRadius);
 glow.addColorStop(0, VISUALS.foodGlow);
 glow.addColorStop(1, "rgba(255, 130, 96, 0)");
 ctx.fillStyle = glow;
 ctx.beginPath();
 ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
 ctx.fill();

 const shell = ctx.createRadialGradient(
 centerX - coreRadius * 0.45,
 centerY - coreRadius * 0.45,
 coreRadius * 0.22,
 centerX,
 centerY,
 coreRadius * 1.15
 );
 shell.addColorStop(0, VISUALS.foodCore);
 shell.addColorStop(1, VISUALS.foodShell);
 ctx.fillStyle = shell;
 ctx.beginPath();
 ctx.arc(centerX, centerY, coreRadius, 0, Math.PI * 2);
 ctx.fill();

 ctx.lineWidth = Math.max(1, CELL * 0.06);
 ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
 ctx.beginPath();
 ctx.arc(centerX, centerY, coreRadius, Math.PI * 0.2, Math.PI * 1.18);
 ctx.stroke();

 const label = String(bonusValue);
 const fontSize = Math.max(10, Math.floor(CELL * 0.34));
 ctx.font = "700 " + fontSize + "px Trebuchet MS, Segoe UI, sans-serif";
 ctx.textAlign = "center";
 ctx.textBaseline = "middle";
 ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
 ctx.shadowBlur = 6;
 ctx.fillStyle = "#0b1f13";
 ctx.fillText(label, centerX, centerY);
 ctx.shadowBlur = 0;
}

function segmentCenter(segment) {
 return {
 x: (segment.x + 0.5) * CELL,
 y: (segment.y + 0.5) * CELL
 };
}

function drawHeadFeatures(headCenter, radius, lookX, lookY) {
 const sideX = -lookY;
 const sideY = lookX;

 const eyeRadius = Math.max(2.2, radius * 0.2);
 const eyeShift = radius * 0.28;
 const eyeSpread = radius * 0.34;

 const leftEyeX = headCenter.x + lookX * eyeShift + sideX * eyeSpread;
 const leftEyeY = headCenter.y + lookY * eyeShift + sideY * eyeSpread;
 const rightEyeX = headCenter.x + lookX * eyeShift - sideX * eyeSpread;
 const rightEyeY = headCenter.y + lookY * eyeShift - sideY * eyeSpread;

 ctx.fillStyle = VISUALS.eyeWhite;
 ctx.beginPath();
 ctx.arc(leftEyeX, leftEyeY, eyeRadius, 0, Math.PI * 2);
 ctx.arc(rightEyeX, rightEyeY, eyeRadius, 0, Math.PI * 2);
 ctx.fill();

 const pupilRadius = Math.max(1.4, eyeRadius * 0.48);
 const pupilShift = eyeRadius * 0.34;
 ctx.fillStyle = VISUALS.pupil;
 ctx.beginPath();
 ctx.arc(leftEyeX + lookX * pupilShift, leftEyeY + lookY * pupilShift, pupilRadius, 0, Math.PI * 2);
 ctx.arc(rightEyeX + lookX * pupilShift, rightEyeY + lookY * pupilShift, pupilRadius, 0, Math.PI * 2);
 ctx.fill();

 const tonguePulse = Math.sign(Math.sin(state.pulse * 0.018));
 if (tonguePulse === 1) {
 const baseX = headCenter.x + lookX * radius * 0.95;
 const baseY = headCenter.y + lookY * radius * 0.95;
 const tipX = baseX + lookX * radius * 0.95;
 const tipY = baseY + lookY * radius * 0.95;
 const fork = radius * 0.2;

 ctx.strokeStyle = VISUALS.tongue;
 ctx.lineWidth = Math.max(1.2, radius * 0.14);
 ctx.beginPath();
 ctx.moveTo(baseX, baseY);
 ctx.lineTo(tipX, tipY);
 ctx.stroke();

 ctx.beginPath();
 ctx.moveTo(tipX, tipY);
 ctx.lineTo(tipX + sideX * fork + lookX * radius * 0.24, tipY + sideY * fork + lookY * radius * 0.24);
 ctx.moveTo(tipX, tipY);
 ctx.lineTo(tipX - sideX * fork + lookX * radius * 0.24, tipY - sideY * fork + lookY * radius * 0.24);
 ctx.stroke();
 }
}

function drawSnake() {
 const count = state.snake.length;
 if (count === 0) {
 return;
 }

 const scale = SIZE_PRESETS[state.sizeKey].scale;
 const baseRadius = CELL * (0.22 + scale * 0.24);

 ctx.save();
 ctx.lineCap = "round";
 ctx.lineJoin = "round";
 ctx.shadowColor = "rgba(111, 255, 152, 0.28)";
 ctx.shadowBlur = 14;
 ctx.lineWidth = baseRadius * 1.65;

 const spine = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
 spine.addColorStop(0, VISUALS.snakeBodyB);
 spine.addColorStop(1, VISUALS.snakeBodyA);
 ctx.strokeStyle = spine;

 let i = 0;
 ctx.beginPath();
 while (i !== count) {
 const center = segmentCenter(state.snake[i]);
 if (i === 0) {
 ctx.moveTo(center.x, center.y);
 } else {
 ctx.lineTo(center.x, center.y);
 }
 i += 1;
 }
 ctx.stroke();
 ctx.restore();

 i = count;
 while (i !== 0) {
 i -= 1;
 const segment = state.snake[i];
 const center = segmentCenter(segment);
 const depth = i / Math.max(1, count - 1);
 const tone = 1 - depth;
 const radius = baseRadius * (0.82 + tone * 0.22);

 const skin = ctx.createRadialGradient(
 center.x - radius * 0.36,
 center.y - radius * 0.36,
 radius * 0.2,
 center.x,
 center.y,
 radius
 );

 const greenBoost = Math.floor(tone * 24);
 skin.addColorStop(0, "rgba(190," + String(255 - depth * 28) + ",188,0.96)");
 skin.addColorStop(1, "rgba(" + String(70 - depth * 24) + "," + String(178 + greenBoost) + "," + String(95 - depth * 16) + ",0.98)");

 ctx.beginPath();
 ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
 ctx.fillStyle = skin;
 ctx.fill();

 ctx.lineWidth = Math.max(1, CELL * 0.05);
 ctx.strokeStyle = VISUALS.snakeOutline;
 ctx.stroke();
 }

 const headCenter = segmentCenter(state.snake[0]);
 let lookX = state.dir.x;
 let lookY = state.dir.y;

 if (count >= 2) {
 const neck = segmentCenter(state.snake[1]);
 const dx = headCenter.x - neck.x;
 const dy = headCenter.y - neck.y;
 const mag = Math.hypot(dx, dy);
 if (Math.sign(mag) === 1) {
 lookX = dx / mag;
 lookY = dy / mag;
 }
 }

 const headRadius = baseRadius * 1.08;
 const headSkin = ctx.createRadialGradient(
 headCenter.x - headRadius * 0.44,
 headCenter.y - headRadius * 0.45,
 headRadius * 0.2,
 headCenter.x,
 headCenter.y,
 headRadius
 );
 headSkin.addColorStop(0, VISUALS.snakeHeadA);
 headSkin.addColorStop(1, VISUALS.snakeHeadB);

 ctx.beginPath();
 ctx.arc(headCenter.x, headCenter.y, headRadius, 0, Math.PI * 2);
 ctx.fillStyle = headSkin;
 ctx.fill();

 ctx.lineWidth = Math.max(1.1, CELL * 0.06);
 ctx.strokeStyle = VISUALS.snakeOutline;
 ctx.stroke();

 drawHeadFeatures(headCenter, headRadius, lookX, lookY);
}

function drawVignette() {
 const vignette = ctx.createRadialGradient(
 canvas.width * 0.5,
 canvas.height * 0.48,
 canvas.width * 0.24,
 canvas.width * 0.5,
 canvas.height * 0.5,
 canvas.width * 0.78
 );
 vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
 vignette.addColorStop(1, "rgba(0, 0, 0, 0.45)");
 ctx.fillStyle = vignette;
 ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function render() {
 drawBoard();
 drawWalls();
 drawFood();
 drawSnake();
 drawVignette();
}

let lastTime = performance.now();

function tick(now) {
 const dt = Math.min(34, now - lastTime);
 lastTime = now;

 state.pulse += dt;

 if (state.started) {
 if (state.alive) {
 if (!state.paused) {
 state.moveTimer += dt;
 while (Math.sign(state.moveTimer - state.moveInterval) !== -1) {
 state.moveTimer -= state.moveInterval;
 stepGame();
 if (!state.alive) {
 break;
 }
 }
 }
 }
 }

 render();
 requestAnimationFrame(tick);
}

function updateSelectionPreview() {
 let previewLevel = Number(levelSelect.value);
 if (!Number.isFinite(previewLevel)) {
 previewLevel = 1;
 }

 if (Math.sign(previewLevel - 1) === -1) {
 previewLevel = 1;
 }

 if (Math.sign(5 - previewLevel) === -1) {
 previewLevel = 5;
 }

 let previewSizeKey = sizeSelect.value;
 if (!SIZE_PRESETS[previewSizeKey]) {
 previewSizeKey = "medium";
 }

 if (!state.started) {
 levelLabelEl.textContent = String(previewLevel);
 sizeLabelEl.textContent = SIZE_PRESETS[previewSizeKey].label;
 }
}

restartBtn.addEventListener("click", function () {
 if (!state.started) {
 startNewGame();
 return;
 }

 if (!state.alive) {
 startNewGame();
 return;
 }

 if (state.paused) {
 setPaused(false);
 return;
 }

 startNewGame();
});

applyBtn.addEventListener("click", function () {
 startNewGame();
});

levelSelect.addEventListener("change", function () {
 updateSelectionPreview();
});

sizeSelect.addEventListener("change", function () {
 updateSelectionPreview();
});

window.addEventListener("keydown", function (event) {
 const key = event.key;

 if (key === "ArrowUp") {
 event.preventDefault();
 queueDirection(0, -1);
 return;
 }

 if (key === "ArrowDown") {
 event.preventDefault();
 queueDirection(0, 1);
 return;
 }

 if (key === "ArrowLeft") {
 event.preventDefault();
 queueDirection(-1, 0);
 return;
 }

 if (key === "ArrowRight") {
 event.preventDefault();
 queueDirection(1, 0);
 return;
 }

 if (key === "w") {
 event.preventDefault();
 queueDirection(0, -1);
 return;
 }

 if (key === "W") {
 event.preventDefault();
 queueDirection(0, -1);
 return;
 }

 if (key === "s") {
 event.preventDefault();
 queueDirection(0, 1);
 return;
 }

 if (key === "S") {
 event.preventDefault();
 queueDirection(0, 1);
 return;
 }

 if (key === "a") {
 event.preventDefault();
 queueDirection(-1, 0);
 return;
 }

 if (key === "A") {
 event.preventDefault();
 queueDirection(-1, 0);
 return;
 }

 if (key === "d") {
 event.preventDefault();
 queueDirection(1, 0);
 return;
 }

 if (key === "D") {
 event.preventDefault();
 queueDirection(1, 0);
 return;
 }

 if (key === " ") {
 event.preventDefault();
 if (state.started) {
 if (state.alive) {
 setPaused(!state.paused);
 }
 }
 return;
 }

 if (key === "r") {
 event.preventDefault();
 startNewGame();
 return;
 }

 if (key === "R") {
 event.preventDefault();
 startNewGame();
 return;
 }

 if (key === "Enter") {
 event.preventDefault();
 if (!state.started) {
 startNewGame();
 return;
 }

 if (!state.alive) {
 startNewGame();
 return;
 }

 if (state.paused) {
 setPaused(false);
 }
 }
});


window.addEventListener("resize", function () {
 fitBoardToViewport();
});

window.addEventListener("orientationchange", function () {
 fitBoardToViewport();
});

levelSelect.value = "1";
sizeSelect.value = "medium";
updateSelectionPreview();
scoreEl.textContent = "0";
highScoreEl.textContent = String(state.highScore);
showOverlay("Classic Snake", "Choose level and size then press Start.", "Start");
fitBoardToViewport();
requestAnimationFrame(tick);

