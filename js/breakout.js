/* ── Breakout Game ── */
(function () {
  const canvas = document.getElementById('breakout-canvas');
  const ctx = canvas.getContext('2d');
  const scoreEl = document.getElementById('breakout-score');
  const bestEl = document.getElementById('breakout-best');
  const livesEl = document.getElementById('breakout-lives');
  const statusEl = document.getElementById('breakout-status');
  const restartBtn = document.getElementById('breakout-restart');

  const W = canvas.width, H = canvas.height;
  const BRICK_ROWS = 4, BRICK_COLS = 10;
  const BRICK_W = (W - 20) / BRICK_COLS, BRICK_H = 22, BRICK_PAD = 4, BRICK_TOP = 50;
  const PADDLE_W = 100, PADDLE_H = 14;
  const BALL_R = 7;
  const ROW_COLORS = ['#ff2975', '#ff6600', '#ffe566', '#39ff14'];

  let bricks, paddle, ball, score, lives, running, launched, raf;

  function init() {
    bricks = [];
    for (let r = 0; r < BRICK_ROWS; r++)
      for (let c = 0; c < BRICK_COLS; c++)
        bricks.push({ r, c, alive: true });
    paddle = { x: W / 2 - PADDLE_W / 2, w: PADDLE_W };
    ball = { x: W / 2, y: H - 40, dx: 4, dy: -4, speed: 4 };
    score = 0; lives = 3; running = false; launched = false;
    updateHUD();
    draw();
    statusEl.textContent = 'Move with mouse or arrow keys. Press spacebar to launch.';
  }

  function brickRect(b) {
    const x = 10 + b.c * BRICK_W + BRICK_PAD / 2;
    const y = BRICK_TOP + b.r * (BRICK_H + BRICK_PAD);
    return { x, y, w: BRICK_W - BRICK_PAD, h: BRICK_H };
  }

  function launch() { if (!launched) { launched = true; running = true; loop(); } }

  function loop() {
    if (!running) return;
    update();
    draw();
    raf = requestAnimationFrame(loop);
  }

  function update() {
    if (!launched) return;
    ball.x += ball.dx;
    ball.y += ball.dy;

    // wall bounce
    if (ball.x - BALL_R <= 0 || ball.x + BALL_R >= W) ball.dx *= -1;
    if (ball.y - BALL_R <= 0) ball.dy *= -1;

    // paddle bounce
    if (ball.dy > 0 && ball.y + BALL_R >= H - 20 - PADDLE_H &&
        ball.x >= paddle.x && ball.x <= paddle.x + paddle.w) {
      ball.dy *= -1;
      // angle based on hit position
      const hit = (ball.x - paddle.x) / paddle.w - 0.5; // -0.5 .. 0.5
      ball.dx = hit * ball.speed * 2;
      ball.dy = -Math.sqrt(ball.speed * ball.speed - ball.dx * ball.dx) || -ball.speed;
    }

    // bottom — lose life
    if (ball.y - BALL_R > H) {
      lives--;
      updateHUD();
      if (lives <= 0) {
        running = false;
        Arcade.updateBest('breakout', score);
        updateHUD();
        statusEl.textContent = 'Game over! Score: ' + score + '. Press spacebar to retry.';
        return;
      }
      launched = false;
      ball.x = paddle.x + paddle.w / 2;
      ball.y = H - 40;
      ball.dx = 4; ball.dy = -4;
      statusEl.textContent = 'Ball lost! Spacebar to launch again.';
      return;
    }

    // brick collision
    for (const b of bricks) {
      if (!b.alive) continue;
      const r = brickRect(b);
      if (ball.x + BALL_R > r.x && ball.x - BALL_R < r.x + r.w &&
          ball.y + BALL_R > r.y && ball.y - BALL_R < r.y + r.h) {
        b.alive = false;
        ball.dy *= -1;
        score++;
        // speed up every 10 bricks
        if (score % 10 === 0) { ball.speed += 0.5; }
        break;
      }
    }

    // win check
    if (bricks.every(b => !b.alive)) {
      running = false;
      Arcade.updateBest('breakout', score);
      updateHUD();
      statusEl.textContent = 'You cleared all bricks! Score: ' + score;
    }

    updateHUD();
  }

  function draw() {
    ctx.fillStyle = '#0a0118';
    ctx.fillRect(0, 0, W, H);

    // bricks
    for (const b of bricks) {
      if (!b.alive) continue;
      const r = brickRect(b);
      ctx.fillStyle = ROW_COLORS[b.r];
      ctx.shadowColor = ROW_COLORS[b.r]; ctx.shadowBlur = 6;
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.shadowBlur = 0;

    // paddle
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 8;
    ctx.fillRect(paddle.x, H - 20 - PADDLE_H, paddle.w, PADDLE_H);
    ctx.shadowBlur = 0;

    // ball
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, BALL_R, 0, Math.PI * 2);
    ctx.fillStyle = '#ffe566';
    ctx.shadowColor = '#ffe566'; ctx.shadowBlur = 10;
    ctx.fill();
    ctx.shadowBlur = 0;

    // ball on paddle when not launched
    if (!launched) {
      ball.x = paddle.x + paddle.w / 2;
      ball.y = H - 40;
    }
  }

  // Input
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = W / rect.width;
    paddle.x = Math.min(Math.max((e.clientX - rect.left) * scaleX - paddle.w / 2, 0), W - paddle.w);
    if (!launched) draw();
  });

  const PADDLE_SPEED = 20;
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { paddle.x = Math.max(paddle.x - PADDLE_SPEED, 0); if (!launched) draw(); }
    if (e.key === 'ArrowRight') { paddle.x = Math.min(paddle.x + PADDLE_SPEED, W - paddle.w); if (!launched) draw(); }
    if (e.key === ' ') {
      e.preventDefault();
      if (!running && lives <= 0) { init(); return; }
      launch();
    }
  });

  restartBtn.addEventListener('click', () => { cancelAnimationFrame(raf); running = false; init(); });

  function updateHUD() {
    scoreEl.textContent = score;
    livesEl.textContent = lives;
    const best = Arcade.getScore('breakout');
    bestEl.textContent = best !== null ? best : '0';
  }

  init();
})();
