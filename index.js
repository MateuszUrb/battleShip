export class Ship {
  constructor(length = 0) {
    this.length = length;
  }
  #hit_count = 0;

  hit() {
    this.#hit_count++;
  }
  get hit_count() {
    return this.#hit_count;
  }
  isSunk() {
    return this.#hit_count >= this.length;
  }
}

