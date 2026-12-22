// Game logic only: no drawing in here. One call to step() is one update,
// and the page makes 60 updates per second.
if (typeof require !== "undefined") Object.assign(globalThis, require("./rules.js"));

const WIDTH = 600;
const DINO = { x: 50, width: 44, height: 47 };
const CACTI = [
  { width: 17, height: 35, minGap: 120, groupSpeed: 4 },
  { width: 25, height: 50, minGap: 120, groupSpeed: 7 },
];
const SLIME = { width: 32, height: 22, minGap: 120, slime: true };

function newGame() {
  return {
    speed: RULES.START_SPEED,
    updates: 0, distance: 0, over: false,
    height: 0, velocity: 0, jumping: false, reachedMin: false, dropping: false,
    obstacles: [], slimeSeen: false,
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

function addObstacle(g) {
  // The first obstacle after SLIME_SCORE is always a slime, then it's by chance.
  const slime = score(g) >= RULES.SLIME_SCORE &&
                (!g.slimeSeen || Math.random() < RULES.SLIME_CHANCE);
  if (slime) g.slimeSeen = true;
  const type = slime ? SLIME : CACTI[Math.floor(Math.random() * CACTI.length)];
  const count = !slime && g.speed >= type.groupSpeed ? 1 + Math.floor(Math.random() * 3) : 1;
  const width = type.width * count;
  const original = width * g.speed + type.minGap * RULES.GAP_COEFFICIENT;
  // Our own addition: always leave time to land and jump again.
  const min = Math.max(original, g.speed * 40);
  const gap = min + Math.random() * min * (RULES.MAX_GAP - 1);
  g.obstacles.push({
    x: WIDTH, width, height: type.height, count, gap, slime,
    lift: 0, // height off the ground; only slimes change it
    age: slime ? Math.floor(Math.random() * RULES.SLIME_PERIOD) : 0,
  });
}

// One bounce is a smooth arc: 0 on the ground, SLIME_BOUNCE at the top.
function bounce(o) {
  o.age++;
  const t = (o.age % RULES.SLIME_PERIOD) / RULES.SLIME_PERIOD;
  o.lift = RULES.SLIME_BOUNCE * 4 * t * (1 - t);
}

function hits(g, c) {
  const inset = 8; // forgiving edges; the original uses several small boxes
  return DINO.x + inset < c.x + c.width - 3 &&
         DINO.x + DINO.width - inset > c.x + 3 &&
         g.height < c.lift + c.height - 4 &&  // not above it
         g.height + DINO.height > c.lift;     // not underneath it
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

  for (const o of g.obstacles) {
    o.x -= g.speed;
    if (o.slime) bounce(o);
  }
  g.obstacles = g.obstacles.filter((c) => c.x + c.width > 0);
  const last = g.obstacles[g.obstacles.length - 1];
  if (g.updates > RULES.SAFE_START && (!last || last.x + last.width + last.gap < WIDTH)) addObstacle(g);

  if (g.obstacles.some((c) => hits(g, c))) { g.over = true; return; }
  g.distance += g.speed;
  if (fixedSpeed === null) g.speed = advanceSpeed(g.speed);
}

const score = (g) => Math.round(g.distance * 0.025); // original line 1949

if (typeof module !== "undefined")
  module.exports = { newGame, step, jump, endJump, drop, score, DINO };
