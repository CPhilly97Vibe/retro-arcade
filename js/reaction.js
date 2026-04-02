/* ── Reaction Timer Game ── */
(function () {
  const target = document.getElementById('reaction-target');
  const messageEl = document.getElementById('reaction-message');
  const scoreEl = document.getElementById('reaction-score');
  const bestEl = document.getElementById('reaction-best');
  const stateEl = document.getElementById('reaction-state');
  const statusEl = document.getElementById('reaction-status');
  const restartBtn = document.getElementById('reaction-restart');

  let state = 'idle';
  let timeoutId = null;
  let startTime = 0;

  function updateBest() {
    const best = Arcade.getScore('reaction');
    bestEl.textContent = best !== null ? best + ' ms' : '--';
  }

  function setVisualState(nextState, text) {
    target.classList.remove('waiting', 'ready', 'result', 'early');
    target.classList.add(nextState);
    messageEl.textContent = text;
  }

  function clearRoundTimer() {
    if (timeoutId) {
      clearTimeout(timeoutId);
      timeoutId = null;
    }
  }

  function armRound() {
    clearRoundTimer();
    state = 'waiting';
    startTime = 0;
    scoreEl.textContent = '--';
    stateEl.textContent = 'Armed';
    statusEl.textContent = 'Wait for green. Clicking too early resets the round.';
    setVisualState('waiting', 'Wait for green...');

    const delay = 1600 + Math.floor(Math.random() * 2400);
    timeoutId = setTimeout(() => {
      state = 'ready';
      startTime = performance.now();
      stateEl.textContent = 'GO';
      statusEl.textContent = 'Click now!';
      setVisualState('ready', 'CLICK!');
      timeoutId = null;
    }, delay);
  }

  function handleEarlyClick() {
    clearRoundTimer();
    state = 'early';
    stateEl.textContent = 'Early';
    scoreEl.textContent = '--';
    statusEl.textContent = 'Too soon. Take a breath — restarting round.';
    setVisualState('early', 'Too soon!');

    timeoutId = setTimeout(() => {
      armRound();
    }, 1100);
  }

  function handleReactionClick() {
    const elapsed = Math.max(1, Math.round(performance.now() - startTime));
    state = 'result';
    scoreEl.textContent = elapsed + ' ms';
    stateEl.textContent = 'Scored';
    statusEl.textContent = elapsed < 250
      ? 'Lightning reflexes. Click to run it back.'
      : 'Round complete. Click anywhere on the panel to try again.';
    setVisualState('result', elapsed + ' ms');
    Arcade.updateBest('reaction', elapsed);
    updateBest();
  }

  function handlePress() {
    if (state === 'waiting') {
      handleEarlyClick();
      return;
    }

    if (state === 'ready') {
      handleReactionClick();
      return;
    }

    armRound();
  }

  target.addEventListener('click', handlePress);
  target.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handlePress();
    }
  });

  restartBtn.addEventListener('click', armRound);
  window.addEventListener('beforeunload', clearRoundTimer);

  updateBest();
  armRound();
})();
