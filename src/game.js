import { Ship } from "./index.js";
import { ComputerPlayer, Player } from "./player.js";
import { renderBoard, showMessage } from "./domManager.js";

const messageID = "message";
const playerBoardID = "player-board";
const computerBoardID = "computer-board";

let gameStarted = false;
let currentBoardSize = 10;
let player;
let computerPlayer;

const defaultPlayerShips = [
  { length: 4, x: 1, y: 0, isVertical: true },
  { length: 3, x: 2, y: 0, isVertical: true },
  { length: 3, x: 3, y: 0, isVertical: true },
  { length: 2, x: 4, y: 0, isVertical: true },
];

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

  placeShips(player.gameboard, defaultPlayerShips);
  placeShips(computerPlayer.gameboard, defaultComputerShips);

  renderBoard(playerBoardID, player.gameboard, true);
  renderBoard(computerBoardID, computerPlayer.gameboard);
}

function startGame() {
  gameStarted = true;
  showMessage(messageID, "Game started! Your turn.");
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
});

document.getElementById(computerBoardID).addEventListener("click", (e) => {
  if (!gameStarted) startGame();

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
