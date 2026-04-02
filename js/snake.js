/* ── Snake Game ── */
(function () {
  const canvas = document.getElementById('snake-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('snake-score');
  const bestEl = document.getElementById('snake-best');
  const statusEl = document.getElementById('snake-status');
  const restartBtn = document.getElementById('snake-restart');

  const TILE = 20;
  const COLS = canvas.width / TILE;   // 21
  const ROWS = canvas.height / TILE;  // 21
  const TICK_MS = 110;

  let snake, dir, nextDir, food, score, running, timer;

  function init() {
    const mid = Math.floor(COLS / 2);
    snake = [{ x: mid, y: Math.floor(ROWS / 2) }];
    dir = { x: 1, y: 0 };
    nextDir = { ...dir };
    score = 0;
    running = false;
    placeFood();
    updateHUD();
    draw();
    statusEl.textContent = 'Press spacebar to start. Use arrow keys to move.';
  }

  function placeFood() {
    let p;
    do {
      p = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) };
    } while (snake.some(s => s.x === p.x && s.y === p.y));
    food = p;
  }

  function start() {
    if (running) return;
    running = true;
    statusEl.textContent = 'Running...';
    timer = setInterval(tick, TICK_MS);
  }

  function tick() {
    dir = { ...nextDir };
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    // collision
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
        snake.some(s => s.x === head.x && s.y === head.y)) {
      clearInterval(timer);
      running = false;
      Arcade.updateBest('snake', score);
      updateHUD();
      statusEl.textContent = 'Game over! Score: ' + score + '. Press spacebar to restart.';
      return;
    }

    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score++;
      placeFood();
    } else {
      snake.pop();
    }
    updateHUD();
    draw();
  }

  function draw() {
    ctx.fillStyle = '#0a0118';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // grid lines (subtle)
    ctx.strokeStyle = 'rgba(255,255,255,.03)';
    for (let x = 0; x <= COLS; x++) { ctx.beginPath(); ctx.moveTo(x * TILE, 0); ctx.lineTo(x * TILE, canvas.height); ctx.stroke(); }
    for (let y = 0; y <= ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * TILE); ctx.lineTo(canvas.width, y * TILE); ctx.stroke(); }

    // food
    ctx.fillStyle = '#ff2975';
    ctx.shadowColor = '#ff2975'; ctx.shadowBlur = 10;
    ctx.fillRect(food.x * TILE + 2, food.y * TILE + 2, TILE - 4, TILE - 4);
    ctx.shadowBlur = 0;

    // snake
    snake.forEach((s, i) => {
      ctx.fillStyle = i === 0 ? '#00f0ff' : '#39ff14';
      ctx.fillRect(s.x * TILE + 1, s.y * TILE + 1, TILE - 2, TILE - 2);
    });
  }

  function updateHUD() {
    scoreEl.textContent = score;
    const best = Arcade.getScore('snake');
    bestEl.textContent = best !== null ? best : '0';
  }

  document.addEventListener('keydown', e => {
    const map = { ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 } };
    if (map[e.key]) {
      e.preventDefault();
      const d = map[e.key];
      if (d.x !== -dir.x || d.y !== -dir.y) nextDir = d;
      if (!running) start();
    }
    if (e.key === ' ') { e.preventDefault(); if (!running) { init(); start(); } }
  });

  restartBtn.addEventListener('click', () => { clearInterval(timer); init(); });

  init();
})();
