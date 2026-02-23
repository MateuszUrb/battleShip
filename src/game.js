import { Ship } from "./index.js";
import { ComputerPlayer, Player } from "./player.js";
import { renderBoard, showMessage } from "./domManager.js";
import { initShipPlacement } from "./shipPlacement.js";

const messageID = "message";
const playerBoardID = "player-board";
const computerBoardID = "computer-board";

let gameStarted = false;
let currentBoardSize = 10;
let player;
let computerPlayer;

const defaultComputerShips = [
  { length: 4, x: 1, y: 2, isVertical: false },
  { length: 3, x: 3, y: 4, isVertical: false },
  { length: 3, x: 5, y: 6, isVertical: false },
  { length: 2, x: 7, y: 8, isVertical: false },
];

function placeShips(gameboard, ships) {
  ships.forEach((ship) => {
    const newShip = new Ship(ship.length);
    try {
      gameboard.placeShip(newShip, ship.x, ship.y, ship.isVertical);
    } catch {}
  });
}

function initBoards() {
  player = new Player(currentBoardSize);
  computerPlayer = new ComputerPlayer(currentBoardSize);

  placeShips(computerPlayer.gameboard, defaultComputerShips);

  renderBoard(playerBoardID, player.gameboard, true);
  renderBoard(computerBoardID, computerPlayer.gameboard);
}

document.addEventListener("DOMContentLoaded", () => {
  const boardSizeInput = document.getElementById("board-size");
  const updateBoardButton = document.getElementById("update-board");

  updateBoardButton.addEventListener("click", () => {
    if (gameStarted) {
      showMessage(messageID, "Cannot change board size during the game!");
      return;
    }

    if (boardSizeInput instanceof HTMLInputElement) {
      const newSize = parseInt(boardSizeInput.value);
      if (isNaN(newSize) || newSize < 7 || newSize > 26) {
        showMessage(messageID, "Board size must be between 7 and 26");
        return;
      }

      currentBoardSize = newSize;
      initBoards();
      showMessage(
        messageID,
        `Board size set to ${currentBoardSize}. Click to start.`,
      );
    }
  });

  initBoards();

  initShipPlacement({
    player,
    boardElementId: playerBoardID,
    boardSize: currentBoardSize,
    onAllShipsPlaced: () => {
      showMessage(messageID, "All ships placed! Game ready.");
      gameStarted = true;
    },
  });
});

document.getElementById(computerBoardID).addEventListener("click", (e) => {
  if (!gameStarted) {
    showMessage(messageID, "Place all ships first!");
    return;
  }

  if (
    !(e.target instanceof HTMLElement) ||
    !e.target.classList.contains("cell")
  )
    return;

  const x = parseInt(e.target.dataset.x);
  const y = parseInt(e.target.dataset.y);

  const hit = player.attack(computerPlayer.gameboard, x, y);

  if (computerPlayer.gameboard.areAllShipsSunk()) {
    renderBoard(computerBoardID, computerPlayer.gameboard);
    renderBoard(playerBoardID, player.gameboard, true);
    showMessage(messageID, "YOU WIN!");
    gameStarted = false;
    return;
  }

  if (hit) {
    showMessage(messageID, "Hit! Your turn again!");
  } else {
    showMessage(messageID, "Miss! Computer's turn...");
    setTimeout(() => {
      computerPlayer.randomAttack(player.gameboard);
      renderBoard(playerBoardID, player.gameboard, true);

      if (player.gameboard.areAllShipsSunk()) {
        showMessage(messageID, "COMPUTER WINS!");
        gameStarted = false;
      } else {
        showMessage(messageID, "Your turn! Click on the computer board.");
      }
    }, 500);
  }

  renderBoard(computerBoardID, computerPlayer.gameboard);
  renderBoard(playerBoardID, player.gameboard, true);
});
