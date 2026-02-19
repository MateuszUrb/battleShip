export class Ship {
  constructor(length = 0) {
    this.length = length;
  }

  hit_count = 0;

  hit() {
    this.hit_count++;
  }
  get hit_count() {
    return this.hit_count;
  }
  isSunk() {
    return this.hit_count >= this.length;
  }
}

export class GameBoard {
  constructor(size = 10) {
    this.size = size;
    this.board = Array(size)
      .fill()
      .map(() => Array(size).fill(0));

    this.attacks = Array(size)
      .fill()
      .map(() => Array(size).fill(null));
    this.ships = [];
  }

  placeShip(ship, x, y, isVertical = true) {
    if (!this.#canPlaceShip(ship, x, y, isVertical)) {
      throw new Error(`Cannot place ship here X: ${x} Y: ${y}`);
    }

    for (let i = 0; i < ship.length; i++) {
      if (isVertical) {
        this.board[y + i][x] = ship;
      } else {
        this.board[y][x + i] = ship;
      }
    }
    this.ships.push(ship);
  }
  areAllShipsSunk() {
	return this.ships.every(ship => ship.isSunk());
  }

  receiveAttack(x, y) {
    if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
      throw new Error("Attack coordinates out of bounds");
    }

    if (this.board[y][x] !== 0) {
      const hitShip = this.board[y][x];
      hitShip.hit();

      if (hitShip.isSunk()) {
        console.log(`The ship with length ${hitShip.length} has been sunk`);
      }
      this.attacks[y][x] = "X";
      return true;
    } else {
      this.attacks[y][x] = ".";
      return false;
    }
  }

  #canPlaceShip(ship, x, y, isVertical = true) {
    for (let i = 0; i < ship.length; i++) {
      const currentX = isVertical ? x : x + i;
      const currentY = isVertical ? y + i : y;

      if (
        currentX < 0 ||
        currentX >= this.size ||
        currentY < 0 ||
        currentY >= this.size
      ) {
        return false;
      }
      if (this.board[currentY][currentX] !== 0) return false;
    }
    return true;
  }
  printBoard() {
    console.log(
      this.board
        .map((row) => row.map((cell) => (cell ? 1 : 0)).join(" "))
        .join("\n"),
    );
  }
}
