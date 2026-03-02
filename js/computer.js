class ComputerPlayer {
  chooseColumn(game) {
    const moves = game.getValidMoves();
    return moves[Math.floor(Math.random() * moves.length)];
  }
}
