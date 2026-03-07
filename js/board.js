class BoardRenderer {
  constructor(boardEl, indicatorsEl) {
    this.boardEl = boardEl;
    this.indicatorsEl = indicatorsEl;
    this.cells = [];
    this.previewCell = null;
    this.isAnimating = false;
    this.onColumnClick = null;
    this.onColumnHover = null;
    this.onColumnLeave = null;
    this.createBoard();
    this.createIndicators();
  }

  createBoard() {
    this.boardEl.innerHTML = '';
    this.cells = [];
    for (let row = 0; row < ROWS; row++) {
      this.cells[row] = [];
      for (let col = 0; col < COLS; col++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.row = row;
        cell.dataset.col = col;
        cell.addEventListener('click', () => {
          if (!this.isAnimating && this.onColumnClick) {
            this.onColumnClick(col);
          }
        });
        cell.addEventListener('mouseenter', () => {
          if (this.onColumnHover) this.onColumnHover(col);
        });
        cell.addEventListener('mouseleave', () => {
          if (this.onColumnLeave) this.onColumnLeave(col);
        });
        this.boardEl.appendChild(cell);
        this.cells[row][col] = cell;
      }
    }
  }

  createIndicators() {
    this.indicatorsEl.innerHTML = '';
    this.indicators = [];
    for (let col = 0; col < COLS; col++) {
      const indicator = document.createElement('div');
      indicator.className = 'indicator';
      indicator.textContent = '\u25BC';
      indicator.addEventListener('click', () => {
        if (!this.isAnimating && this.onColumnClick) {
          this.onColumnClick(col);
        }
      });
      this.indicatorsEl.appendChild(indicator);
      this.indicators.push(indicator);
    }
  }

  dropPiece(row, col, player) {
    this.isAnimating = true;
    return new Promise((resolve) => {
      const cell = this.cells[row][col];
      const playerClass = player === PLAYER_1 ? 'player-1' : 'player-2';
      cell.style.setProperty('--row', row);
      cell.classList.add(playerClass);
      cell.dataset.drop = '';
      const onEnd = () => {
        cell.removeEventListener('animationend', onEnd);
        clearTimeout(fallback);
        this.isAnimating = false;
        resolve();
      };
      cell.addEventListener('animationend', onEnd);
      const fallback = setTimeout(onEnd, 1000);
    });
  }

  highlightWinner(cells) {
    for (const [row, col] of cells) {
      this.cells[row][col].classList.add('winner');
    }
  }

  setIndicatorColor(player) {
    const cls = player === PLAYER_1 ? 'indicator-p1' : 'indicator-p2';
    for (const ind of this.indicators) {
      ind.classList.remove('indicator-p1', 'indicator-p2');
      ind.classList.add(cls);
    }
  }

  showHoverPreview(col, player) {
    this.clearHoverPreviews();
    for (let row = ROWS - 1; row >= 0; row--) {
      const cell = this.cells[row][col];
      if (!cell.classList.contains('player-1') && !cell.classList.contains('player-2')) {
        cell.classList.add(player === PLAYER_1 ? 'preview-p1' : 'preview-p2');
        this.previewCell = cell;
        break;
      }
    }
  }

  clearHoverPreviews() {
    if (this.previewCell) {
      this.previewCell.classList.remove('preview-p1', 'preview-p2');
      this.previewCell = null;
    }
  }

  clear() {
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        this.cells[row][col].className = 'cell';
        this.cells[row][col].style.removeProperty('--row');
        delete this.cells[row][col].dataset.drop;
      }
    }
    this.previewCell = null;
  }
}
