// The numbers and rules recovered from the original game's index.js.
// (Chromium's dinosaur game, BSD licence; browser copy by wayou.)
// Change things here first: this file is the "physics" of your game.
const RULES = {
  START_SPEED: 6,       // original line 125
  MAX_SPEED: 13,        // original line 121
  ACCELERATION: 0.001,  // original line 106: added once per update

  JUMP_VELOCITY: 10,    // pixels per update, upwards
  GRAVITY: 0.6,         // how much upward speed is lost per update
  JUMP_CEILING: 63,     // above this height the jump is slowed...
  CEILING_VELOCITY: 5,  // ...to at most this upward speed
  FAST_DROP: 3,         // holding Down falls 3x faster

  SAFE_START: 180,      // updates before the first cactus (3 seconds)
  GAP_COEFFICIENT: 0.6,
  MAX_GAP: 1.5,
};

// THE speed rule (original lines 569-570).
function advanceSpeed(speed) {
  return speed < RULES.MAX_SPEED ? speed + RULES.ACCELERATION : speed;
}

if (typeof module !== "undefined") module.exports = { RULES, advanceSpeed };
