# Dinosaur speed lab

A small rebuild of the Chrome dinosaur game with an adjustable speed slider,
made to learn how the original game gets faster.

## Play

Open `index.html` in a browser. Nothing to install.

- **Space** or tap: jump (let go early for a short hop)
- **Down**: drop fast
- **Slider**: hold a fixed speed
- **Checkbox**: speed up automatically, using the original rule

## The slime

A bouncing green slime starts appearing at 1,000 points. This is an addition,
not part of the original game. To meet it sooner, lower `SLIME_SCORE` in
`rules.js`.

## The speed rule

Speed starts at 6 and grows by 0.001 per update while it is below 13:

```js
return speed < RULES.MAX_SPEED ? speed + RULES.ACCELERATION : speed;
```

## Files

- `rules.js`: speed, gravity and jump numbers. Change these first.
- `game.js`: jumping, cacti, slimes and collisions
- `index.html`: drawing, slider and controls

## Credits

The speed rule and physics numbers come from Chromium's dinosaur game
(Copyright 2014 The Chromium Authors, BSD-style licence), read from
[wayou's browser edition](https://github.com/wayou/t-rex-runner).
The artwork is new, and the game code was rewritten.
Built with Claude Code.
