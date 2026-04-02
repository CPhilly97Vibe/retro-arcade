/* ── Shared helpers: localStorage best-score management ── */
const Arcade = {
  getScore(key) {
    const v = localStorage.getItem('arcade_best_' + key);
    return v !== null ? Number(v) : null;
  },
  setScore(key, val) {
    localStorage.setItem('arcade_best_' + key, val);
    Arcade._refreshCards();
  },
  /** Update best only if newVal is better (higher for snake/breakout, lower for reaction). */
  updateBest(key, newVal) {
    const prev = Arcade.getScore(key);
    if (key === 'reaction') {
      if (prev === null || newVal < prev) Arcade.setScore(key, newVal);
    } else {
      if (prev === null || newVal > prev) Arcade.setScore(key, newVal);
    }
  },
  /** Refresh landing-page score badges (only runs on index.html). */
  _refreshCards() {
    document.querySelectorAll('[data-best-score]').forEach(el => {
      const key = el.dataset.bestScore;
      const v = Arcade.getScore(key);
      if (key === 'reaction') {
        el.textContent = v !== null ? v + ' ms' : '--';
      } else {
        el.textContent = v !== null ? v : '0';
      }
    });
  }
};

document.addEventListener('DOMContentLoaded', Arcade._refreshCards);
