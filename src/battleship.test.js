import { beforeEach, describe, expect, it } from "@jest/globals";
import { Ship, GameBoard } from "./index.js";

describe("Ship ", () => {
  let ship;
  beforeEach(() => {
    ship = new Ship(3);
  });

  it("exist", () => {
    expect(ship).toBeDefined();
  });
  it("when hit, increase hit hit count", () => {
    ship.hit();

    expect(ship.hitCount).toBe(1);
  });
  it("return true if ship is sunk", () => {
    ship.hit();
    ship.hit();
    ship.hit();
    const isShipSunk = ship.isSunk();
    expect(isShipSunk).toBe(true);
  });
});

describe("GameBoard", () => {
  let gameboard;

  beforeEach(() => {
    gameboard = new GameBoard(10);
  });

  it("exist", () => {
    expect(gameboard).toBeDefined();
  });

  it("cannot place ship outsize gameboard size ", () => {
    const shipV = new Ship(4);
    const shipH = new Ship(4);
    expect(() => gameboard.placeShip(shipV, 9, 9, true)).toThrow();
    expect(() => gameboard.placeShip(shipH, 9, 9, false)).toThrow();
  });
  it("should report all ships sunk", () => {
    const ship1 = new Ship(2);
    const ship2 = new Ship(3);
    gameboard.placeShip(ship1, 0, 0, false);
    gameboard.placeShip(ship2, 2, 2, false);

    gameboard.receiveAttack(0, 0);
    gameboard.receiveAttack(1, 0);

    gameboard.receiveAttack(2, 2);
    gameboard.receiveAttack(3, 2);
    gameboard.receiveAttack(4, 2);

    expect(gameboard.areAllShipsSunk()).toBe(true);
  });

  it("should report not all ships sunk", () => {
    const ship1 = new Ship(2);
    const ship2 = new Ship(3);
    gameboard.placeShip(ship1, 0, 0, false);
    gameboard.placeShip(ship2, 2, 2, false);

    gameboard.receiveAttack(0, 0);
    gameboard.receiveAttack(1, 0);

    expect(gameboard.areAllShipsSunk()).toBe(false);
  });
  describe("placeShip", () => {
    it("can place ships verticvaly", () => {
      const ship = new Ship(4);
      gameboard.placeShip(ship, 2, 3, true);

      expect(gameboard.board[3][2]).toBe(ship);
      expect(gameboard.board[4][2]).toBe(ship);
      expect(gameboard.board[5][2]).toBe(ship);
      expect(gameboard.board[6][2]).toBe(ship);
    });

    it("can place ships horizontaly", () => {
      const ship = new Ship(2);
      gameboard.placeShip(ship, 5, 5, false);

      expect(gameboard.board[5][5]).toBe(ship);
      expect(gameboard.board[5][6]).toBe(ship);
    });
  });
  describe("receiveAttack", () => {
    it("should register a hit on a ship", () => {
      const ship = new Ship(2);
      gameboard.placeShip(ship, 2, 2, false);
      const result = gameboard.receiveAttack(2, 2);
      expect(result).toBe(true);
      expect(ship.hitCount).toBe(1);
      expect(gameboard.attacks[2][2]).toBe("X");
    });

    it("should register a miss", () => {
      const result = gameboard.receiveAttack(0, 0);
      expect(result).toBe(false);
      expect(gameboard.attacks[0][0]).toBe(".");
    });

    it("should sink a ship", () => {
      const ship = new Ship(2);
      gameboard.placeShip(ship, 3, 3, false);
      gameboard.receiveAttack(3, 3);

      const result = gameboard.receiveAttack(4, 3);

      expect(result).toBe(true);
      expect(ship.isSunk()).toBe(true);
    });

    it("should throw an error for out of bounds attack", () => {
      expect(() => gameboard.receiveAttack(10, 10)).toThrow();
      expect(() => gameboard.receiveAttack(-1, -1)).toThrow();
    });
  });
});
