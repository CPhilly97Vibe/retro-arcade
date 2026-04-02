# Retro Arcade Dashboard

A static retro arcade built with plain HTML, CSS, and vanilla JavaScript.

## Included
- Landing page dashboard
- Snake
- Breakout
- Reaction Timer
- Shared synthwave styling
- Local best-score persistence via `localStorage`

## Run locally
From the project directory:

```bash
python3 -m http.server 8000
```

Then open:

- `http://localhost:8000/`

## Controls
### Snake
- Arrow keys: move
- Space: start / restart after game over
- Button: restart run

### Breakout
- Mouse or Left/Right arrows: move paddle
- Space: launch ball / restart after loss
- Button: restart run

### Reaction Timer
- Click the panel when it turns green
- Enter / Space also trigger the panel when focused
- Button: restart round

## Notes
- Best Snake and Breakout scores store the highest value.
- Best Reaction Timer score stores the lowest time in milliseconds.
- Everything runs as static files; no build tools or dependencies required.
