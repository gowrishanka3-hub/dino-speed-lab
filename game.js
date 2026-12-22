// Game logic only: no drawing in here. One call to step() is one update,
// and the page makes 60 updates per second.
if (typeof require !== "undefined") Object.assign(globalThis, require("./rules.js"));

const WIDTH = 600;
const DINO = { x: 50, width: 44, height: 47 };
const CACTI = [
  { width: 17, height: 35, minGap: 120, groupSpeed: 4 },
  { width: 25, height: 50, minGap: 120, groupSpeed: 7 },
];

function newGame() {
  return {
    speed: RULES.START_SPEED,
    updates: 0, distance: 0, over: false,
    height: 0, velocity: 0, jumping: false, reachedMin: false, dropping: false,
    cacti: [],
  };
}

function jump(g) {
  if (g.jumping || g.over) return;
  g.jumping = true;
  g.reachedMin = g.dropping = false;
  g.velocity = RULES.JUMP_VELOCITY + g.speed / 10; // faster run, stronger jump
}

// Letting go of the key early gives a shorter hop.
function endJump(g) {
  if (g.jumping && g.reachedMin) g.velocity = Math.min(g.velocity, RULES.CEILING_VELOCITY);
}

function drop(g) {
  if (g.jumping && !g.dropping) { g.dropping = true; g.velocity = -1; }
}

function addCactus(g) {
  const type = CACTI[Math.floor(Math.random() * CACTI.length)];
  const count = g.speed >= type.groupSpeed ? 1 + Math.floor(Math.random() * 3) : 1;
  const width = type.width * count;
  const original = width * g.speed + type.minGap * RULES.GAP_COEFFICIENT;
  // Our own addition: always leave time to land and jump again.
  const min = Math.max(original, g.speed * 40);
  const gap = min + Math.random() * min * (RULES.MAX_GAP - 1);
  g.cacti.push({ x: WIDTH, width, height: type.height, count, gap });
}

function hits(g, c) {
  const inset = 8; // forgiving edges; the original uses several small boxes
  return DINO.x + inset < c.x + c.width - 3 &&
         DINO.x + DINO.width - inset > c.x + 3 &&
         g.height < c.height - 4;
}

// fixedSpeed: a number from the slider, or null to use the recovered rule.
function step(g, fixedSpeed = null) {
  if (g.over) return;
  if (fixedSpeed !== null) g.speed = fixedSpeed;
  g.updates++;

  if (g.jumping) {
    g.height += g.velocity * (g.dropping ? RULES.FAST_DROP : 1);
    g.velocity -= RULES.GRAVITY;
    if (g.height > 30) g.reachedMin = true;
    if (g.height > RULES.JUMP_CEILING) endJump(g);
    if (g.height <= 0) { g.height = 0; g.jumping = g.dropping = false; }
  }

  for (const c of g.cacti) c.x -= g.speed;
  g.cacti = g.cacti.filter((c) => c.x + c.width > 0);
  const last = g.cacti[g.cacti.length - 1];
  if (g.updates > RULES.SAFE_START && (!last || last.x + last.width + last.gap < WIDTH)) addCactus(g);

  if (g.cacti.some((c) => hits(g, c))) { g.over = true; return; }
  g.distance += g.speed;
  if (fixedSpeed === null) g.speed = advanceSpeed(g.speed);
}

const score = (g) => Math.round(g.distance * 0.025); // original line 1949

if (typeof module !== "undefined")
  module.exports = { newGame, step, jump, endJump, drop, score, DINO };
