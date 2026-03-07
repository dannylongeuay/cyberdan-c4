const ROWS = 6;
const COLS = 7;
const EMPTY = 0;
const PLAYER_1 = 1;
const PLAYER_2 = 2;

class Game {
  constructor() {
    this.reset();
  }

  reset() {
    this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(EMPTY));
    this.currentPlayer = PLAYER_1;
    this.gameOver = false;
    this.winner = null;
    this.winningCells = null;
    this.moveHistory = [];
  }

  getLowestEmptyRow(col) {
    for (let row = ROWS - 1; row >= 0; row--) {
      if (this.board[row][col] === EMPTY) return row;
    }
    return -1;
  }

  getValidMoves() {
    const moves = [];
    for (let col = 0; col < COLS; col++) {
      if (this.board[0][col] === EMPTY) moves.push(col);
    }
    return moves;
  }

  dropPiece(col) {
    if (this.gameOver) return { success: false };

    const row = this.getLowestEmptyRow(col);
    if (row === -1) return { success: false };

    const player = this.currentPlayer;
    this.board[row][col] = player;
    this.moveHistory.push(col);

    const winningCells = this.checkWin(row, col);
    if (winningCells) {
      this.gameOver = true;
      this.winner = player;
      this.winningCells = winningCells;
      return { success: true, row, col, player, winner: player, winningCells };
    }

    if (this.getValidMoves().length === 0) {
      this.gameOver = true;
      return { success: true, row, col, player, draw: true };
    }

    this.currentPlayer = player === PLAYER_1 ? PLAYER_2 : PLAYER_1;
    return { success: true, row, col, player };
  }

  checkWin(row, col) {
    const player = this.board[row][col];
    const directions = [
      [0, 1],  // horizontal
      [1, 0],  // vertical
      [1, 1],  // diagonal down-right
      [1, -1], // diagonal down-left
    ];

    for (const [dr, dc] of directions) {
      const cells = [[row, col]];

      for (const sign of [1, -1]) {
        for (let i = 1; i < 4; i++) {
          const r = row + dr * i * sign;
          const c = col + dc * i * sign;
          if (r < 0 || r >= ROWS || c < 0 || c >= COLS) break;
          if (this.board[r][c] !== player) break;
          cells.push([r, c]);
        }
      }

      if (cells.length >= 4) return cells;
    }

    return null;
  }
}
