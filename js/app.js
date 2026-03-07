class App {
  constructor() {
    this.game = new Game();
    this.computer = new ComputerPlayer();
    this.computer2 = new ComputerPlayer();
    this.renderer = new BoardRenderer(
      document.getElementById('board'),
      document.getElementById('indicators')
    );
    this.mode = 'hvh';
    this.computerTurn = false;
    this.cvcRunning = false;

    this.btnHvH = document.getElementById('btn-hvh');
    this.btnHvC = document.getElementById('btn-hvc');
    this.btnCvC = document.getElementById('btn-cvc');
    this.btnNewGame = document.getElementById('btn-new-game');
    this.statusText = document.getElementById('status-text');
    this.statusDot = document.getElementById('status-dot');
    this.difficultyToggle = document.getElementById('difficulty-toggle');
    this.cvcDifficulty = document.getElementById('cvc-difficulty');
    this.autoRestartToggle = document.getElementById('auto-restart-toggle');
    this.autoRestartCheckbox = document.getElementById('auto-restart-checkbox');
    this.difficultyButtons = this.difficultyToggle.querySelectorAll('.btn-difficulty');
    this.notification = document.getElementById('notification');

    this.btnHvH.addEventListener('click', () => this.setMode('hvh'));
    this.btnHvC.addEventListener('click', () => this.setMode('hvc'));
    this.btnCvC.addEventListener('click', () => this.setMode('cvc'));
    this.btnNewGame.addEventListener('click', () => this.newGame());

    this.difficultyButtons.forEach((btn) => {
      btn.addEventListener('click', () => this.setDifficulty(btn.dataset.difficulty));
    });

    document.querySelectorAll('.btn-cvc-red').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.computer.difficulty = btn.dataset.difficulty;
        document.querySelectorAll('.btn-cvc-red').forEach((b) => {
          b.classList.toggle('active', b.dataset.difficulty === btn.dataset.difficulty);
        });
      });
    });

    document.querySelectorAll('.btn-cvc-yellow').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.computer2.difficulty = btn.dataset.difficulty;
        document.querySelectorAll('.btn-cvc-yellow').forEach((b) => {
          b.classList.toggle('active', b.dataset.difficulty === btn.dataset.difficulty);
        });
      });
    });

    this.renderer.onColumnClick = (col) => this.handleColumnClick(col);
    this.renderer.onColumnHover = (col) => {
      if (!this.game.gameOver && !this.computerTurn && this.mode !== 'cvc') {
        this.renderer.showHoverPreview(col, this.game.currentPlayer);
      }
    };
    this.renderer.onColumnLeave = () => {
      this.renderer.clearHoverPreviews();
    };

    this.updateStatus();
    this.renderer.setIndicatorColor(this.game.currentPlayer);
  }

  setMode(mode) {
    this.mode = mode;
    this.btnHvH.classList.toggle('active', mode === 'hvh');
    this.btnHvC.classList.toggle('active', mode === 'hvc');
    this.btnCvC.classList.toggle('active', mode === 'cvc');
    this.difficultyToggle.style.display = mode === 'hvc' ? 'flex' : 'none';
    this.cvcDifficulty.style.display = mode === 'cvc' ? 'flex' : 'none';
    this.autoRestartToggle.style.display = mode === 'cvc' ? 'flex' : 'none';
    this.newGame();
  }

  newGame() {
    this.cvcRunning = false;
    this.computer.reset();
    this.computer2.reset();
    this.game.reset();
    this.renderer.clear();
    this.computerTurn = false;
    this.updateStatus();
    this.renderer.setIndicatorColor(this.game.currentPlayer);

    if (this.mode === 'cvc') {
      this.startCvcLoop();
    }
  }

  async startCvcLoop() {
    this.cvcRunning = true;
    await new Promise((r) => setTimeout(r, 1000));

    while (this.cvcRunning && !this.game.gameOver) {
      const currentComputer = this.game.currentPlayer === PLAYER_1 ? this.computer : this.computer2;

      this.computerTurn = true;
      this.updateStatus();

      const { column, error, aborted } = await currentComputer.chooseColumn(this.game);

      if (!this.cvcRunning || aborted) break;

      if (error) {
        this.showNotification('Solver unavailable, picking randomly...');
      }

      this.computer.recordMove(column);
      this.computer2.recordMove(column);

      await this.makeMove(column);

      if (this.game.gameOver) break;

      this.computerTurn = false;
      this.updateStatus();
      await new Promise((r) => setTimeout(r, 500));
    }

    this.computerTurn = false;
    this.updateStatus();

    if (this.cvcRunning && this.game.gameOver && this.autoRestartCheckbox.checked) {
      await new Promise((r) => setTimeout(r, 2000));
      if (this.cvcRunning) {
        this.newGame();
      }
    }
  }

  setDifficulty(difficulty) {
    this.computer.difficulty = difficulty;
    this.difficultyButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.difficulty === difficulty);
    });
  }

  showNotification(message) {
    this.notification.textContent = message;
    this.notification.classList.add('visible');
    setTimeout(() => {
      this.notification.classList.remove('visible');
    }, 2500);
  }

  async handleColumnClick(col) {
    if (this.game.gameOver || this.computerTurn || this.mode === 'cvc') return;

    const result = await this.makeMove(col);
    if (!result || !result.success) return;

    if (this.mode === 'hvc') {
      this.computer.recordMove(col);
    }

    if (this.game.gameOver) return;

    if (this.mode === 'hvc') {
      this.computerTurn = true;
      this.updateStatus();
      await new Promise((r) => setTimeout(r, 400));

      const { column: computerCol, error, aborted } = await this.computer.chooseColumn(this.game);

      if (aborted) {
        this.computerTurn = false;
        return;
      }

      if (error) {
        this.showNotification('Solver unavailable, picking randomly...');
      }

      this.computer.recordMove(computerCol);
      await this.makeMove(computerCol);
      this.computerTurn = false;
      this.updateStatus();
    }
  }

  async makeMove(col) {
    const result = this.game.dropPiece(col);
    if (!result.success) return result;

    await this.renderer.dropPiece(result.row, result.col, result.player);
    this.renderer.clearHoverPreviews();

    if (result.winner) {
      this.renderer.highlightWinner(result.winningCells);
      this.updateStatus();
      return result;
    }

    if (result.draw) {
      this.updateStatus();
      return result;
    }

    this.updateStatus();
    this.renderer.setIndicatorColor(this.game.currentPlayer);
    return result;
  }

  updateStatus() {
    const playerName = (player) => {
      if (this.mode === 'cvc') {
        return player === PLAYER_1 ? 'Red (Computer)' : 'Yellow (Computer)';
      }
      if (player === PLAYER_1) return 'Red';
      if (this.mode === 'hvc') return 'Yellow (Computer)';
      return 'Yellow';
    };

    if (this.game.winner) {
      this.statusText.textContent = `${playerName(this.game.winner)} wins!`;
      this.statusDot.className = `status-dot ${this.game.winner === PLAYER_1 ? 'dot-p1' : 'dot-p2'}`;
      return;
    }

    if (this.game.gameOver) {
      this.statusText.textContent = "It's a draw!";
      this.statusDot.className = 'status-dot dot-draw';
      return;
    }

    if (this.computerTurn) {
      if (this.mode === 'cvc') {
        const color = this.game.currentPlayer === PLAYER_1 ? 'Red' : 'Yellow';
        this.statusText.textContent = `${color} is thinking...`;
        this.statusDot.className = `status-dot ${this.game.currentPlayer === PLAYER_1 ? 'dot-p1' : 'dot-p2'} thinking`;
      } else {
        this.statusText.textContent = 'Computer is thinking...';
        this.statusDot.className = 'status-dot dot-p2 thinking';
      }
      return;
    }

    this.statusText.textContent = `${playerName(this.game.currentPlayer)}'s turn`;
    this.statusDot.className = `status-dot ${this.game.currentPlayer === PLAYER_1 ? 'dot-p1' : 'dot-p2'}`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new App();
});
