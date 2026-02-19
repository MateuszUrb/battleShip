import { GameBoard } from "./index.js";
export class Player {
  constructor(size = 10) {
    this.gameboard = new GameBoard(size);
  }
  attack(enemyBoard, x, y) {
    return enemyBoard.receiveAttack(x, y);
  }
}

export class ComputerPlayer extends Player {
  constructor(size = 10) {
    super(size);
  }
  randomAttack(enemyBoard) {
    let x, y;
    do {
      x = Math.floor(Math.random() * enemyBoard.size);
      y = Math.floor(Math.random() * enemyBoard.size);
    } while (enemyBoard.attacks[y][x] !== null);

    return this.attack(enemyBoard, x, y);
  }
}
