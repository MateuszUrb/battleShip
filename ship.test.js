import { beforeEach, describe, expect, it } from "@jest/globals";
import { Ship, GameBoard } from "./index";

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

    expect(ship.hit_count).toBe(1);
  });
  it("return true if ship is sunk", () => {
    ship.hit();
    ship.hit();
    ship.hit();
    const isShipSunk = ship.isSunk();
    expect(isShipSunk).toBe(true);
  });
});

