const SOLVER_URL = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ? 'http://localhost:3000/solve'
  : 'https://c4-solver.cyberdan.dev/solve';

class ComputerPlayer {
  constructor() {
    this.moveHistory = [];
    this.difficulty = 'normal';
    this.abortController = null;
  }

  reset() {
    this.moveHistory = [];
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  recordMove(col) {
    this.moveHistory.push(col);
  }

  async chooseColumn(game) {
    this.abortController = new AbortController();

    try {
      const response = await fetch(SOLVER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moves: this.moveHistory,
          difficulty: this.difficulty,
          timeout: 5.0,
        }),
        signal: AbortSignal.any([
          this.abortController.signal,
          AbortSignal.timeout(6000),
        ]),
      });

      const data = await response.json();
      return { column: data.column, error: false };
    } catch (err) {
      if (this.abortController?.signal.aborted) {
        return { column: -1, error: true, aborted: true };
      }

      console.warn('Solver unavailable, falling back to random move:', err.message);
      const moves = game.getValidMoves();
      const column = moves[Math.floor(Math.random() * moves.length)];
      return { column, error: true };
    }
  }
}
