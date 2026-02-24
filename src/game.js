import { Ship } from "./index.js";
import { ComputerPlayer, Player } from "./player.js";
import { renderBoard, showMessage } from "./domManager.js";
import { initShipPlacement } from "./shipPlacement.js";

const messageID = "message";
const playerBoardID = "player-board";
const computerBoardID = "computer-board";

const shipSettings = document.querySelector(".ship-settings");
const shipPanel = document.getElementById("ship-panel");
const firstBoardContainer = document.querySelector(
  ".boards-container .board-container:first-child",
);

const boardSizeInput = document.getElementById("board-size");

function updateFirstBoardAlignment() {
  if (firstBoardContainer instanceof HTMLElement) {
    if (shipPanel.classList.contains("active")) {
      firstBoardContainer.style.marginLeft = "auto"; // push it to the right
      firstBoardContainer.style.marginRight = "0";
    } else {
      firstBoardContainer.style.marginLeft = "0"; // reset
    }
  }
}

let gameStarted = false;
let player;
let computerPlayer;
let currentBoardSize =
  boardSizeInput instanceof HTMLInputElement ? +boardSizeInput.value : 10;

function getPlayer() {
  return player;
}
function getBoardSize() {
  return currentBoardSize;
}

export function autoCloseDock() {
  const dock = document.getElementById("ship-dock");

  if (!dock || !shipSettings) return;

  if (dock.childElementCount === 0) {
    shipSettings.classList.remove("active");

    setTimeout(() => {
      shipSettings.style.display = "none";
    }, 300);
  }
}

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
initBoards();

initShipPlacement({
  getPlayer,
  boardElementId: playerBoardID,
  getBoardSize,
  onAllShipsPlaced: () => {
    showMessage(messageID, "All ships placed! Game ready.");
    gameStarted = true;
  },
});

shipSettings.addEventListener("click", (e) => {
  const rect = shipSettings.getBoundingClientRect();
  if (e instanceof MouseEvent) {
    const isTabClick =
      e.clientX > rect.right - 30 && e.clientX < rect.right + 30;

    if (isTabClick) {
      shipSettings.classList.toggle("active");
      updateFirstBoardAlignment();
    }
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const updateBoardButton = document.getElementById("update-board");

  updateBoardButton.addEventListener("click", () => {
    if (gameStarted) {
      showMessage(messageID, "Cannot change board size during the game!");

      return;
    }

    if (boardSizeInput instanceof HTMLInputElement) {
      const newSize = +boardSizeInput.value;
      if (isNaN(newSize) || newSize < 7 || newSize > 26) {
        showMessage(messageID, "Board size must be between 7 and 26");
        return;
      }

      currentBoardSize = newSize;

      initBoards();
      initShipPlacement({
        getPlayer,
        boardElementId: playerBoardID,
        getBoardSize,
        onAllShipsPlaced: () => {
          showMessage(messageID, "All ships placed! Click Start.");
        },
      });
      showMessage(messageID, `Board size set to ${currentBoardSize}. `);
    }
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
