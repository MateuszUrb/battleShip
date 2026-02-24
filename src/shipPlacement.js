import { Ship } from "./index.js";
import { renderBoard, showMessage } from "./domManager.js";
import { autoCloseDock } from "./game.js";

const draggableShips = [4, 3, 3, 2, 2];

let shipsPlaced = 0;
let currentOrientation = "vertical";
let _boundDragOver = null;

let _boundDrop = null;

document.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  toggleOrientation();
});

export function initShipPlacement({
  getPlayer,
  boardElementId,
  getBoardSize,
  onAllShipsPlaced,
}) {
  shipsPlaced = 0;

  const boardElement = document.getElementById(boardElementId);
  const dock = document.getElementById("ship-dock");

  renderDock(dock);

  if (_boundDragOver && _boundDrop && boardElement) {
    boardElement.removeEventListener("dragover", _boundDragOver);
    boardElement.removeEventListener("drop", _boundDrop);
    _boundDragOver = null;
    _boundDrop = null;
  }

  _boundDragOver = (e) => handleDragOver(e, getPlayer(), getBoardSize());
  _boundDrop = (e) =>
    handleDrop(e, getPlayer(), boardElementId, dock, onAllShipsPlaced);

  boardElement.addEventListener("dragover", _boundDragOver);
  boardElement.addEventListener("drop", _boundDrop);
}

function renderDock(dock) {
  dock.innerHTML = "";
  dock.style.opacity = "";

  draggableShips.forEach((length, index) => {
    const ship = document.createElement("div");
    ship.classList.add("draggable-ship", currentOrientation);
    ship.draggable = true;
    ship.dataset.length = length.toString();
    ship.dataset.index = index.toString();

    for (let i = 0; i < length; i++) {
      ship.appendChild(document.createElement("div"));
    }

    ship.addEventListener("dragstart", handleDragStart);
    dock.appendChild(ship);
  });
}

function handleDragStart(e) {
  const target = e.target;
  const ship =
    target.closest && target.closest(".draggable-ship")
      ? target.closest(".draggable-ship")
      : target;
  e.dataTransfer.setData("length", ship.dataset.length);
  e.dataTransfer.setData("index", ship.dataset.index);
}

function handleDragOver(e, player, boardSize) {
  e.preventDefault();

  if (!e.target.classList.contains("cell")) return;

  clearHighlights();

  const lenRaw = e.dataTransfer.getData("length");
  const length = lenRaw ? parseInt(lenRaw, 10) : 0;
  const x = parseInt(e.target.dataset.x);
  const y = parseInt(e.target.dataset.y);

  highlightCells(x, y, length, player, boardSize);
}

function handleDrop(e, player, boardElementId, dock, onAllShipsPlaced) {
  e.preventDefault();

  if (!e.target.classList.contains("cell")) return;

  const length = parseInt(e.dataTransfer.getData("length"), 10);
  const index = e.dataTransfer.getData("index");

  const x = parseInt(e.target.dataset.x, 10);
  const y = parseInt(e.target.dataset.y, 10);

  const ship = new Ship(length);

  try {
    player.gameboard.placeShip(ship, x, y, currentOrientation === "vertical");

    shipsPlaced++;
    removeShipFromDock(index);
    autoCloseDock();
    renderBoard(boardElementId, player.gameboard, true);
    clearHighlights();

    if (shipsPlaced === draggableShips.length) {
      dock.style.opacity = "0.5";
      typeof onAllShipsPlaced === "function" ? onAllShipsPlaced() : null;
    }
  } catch {
    showMessage("message", "Invalid placement!");
  }
}

function highlightCells(x, y, length, player, boardSize) {
  for (let i = 0; i < length; i++) {
    const cellX = currentOrientation === "vertical" ? x : x + i;
    const cellY = currentOrientation === "vertical" ? y + i : y;

    const cell = document.querySelector(
      `.cell[data-x="${cellX}"][data-y="${cellY}"]`,
    );

    if (!cell) continue;

    if (
      cellX >= boardSize ||
      cellY >= boardSize ||
      player.gameboard.board[cellY][cellX] !== 0
    ) {
      cell.classList.add("invalid");
    } else {
      cell.classList.add("valid");
    }
  }
}

function clearHighlights() {
  document.querySelectorAll(".cell").forEach((cell) => {
    cell.classList.remove("valid", "invalid");
  });
}

function removeShipFromDock(index) {
  const ship = document.querySelector(`.draggable-ship[data-index="${index}"]`);
  if (ship) ship.remove();
}

function toggleOrientation() {
  currentOrientation =
    currentOrientation === "vertical" ? "horizontal" : "vertical";
  updateDockOrientation();
}

function updateDockOrientation() {
  document.querySelectorAll(".draggable-ship").forEach((ship) => {
    if (currentOrientation === "vertical") {
      ship.classList.add("vertical");
      ship.classList.remove("horizontal");
    } else if (currentOrientation === "horizontal") {
      ship.classList.remove("vertical");
      ship.classList.add("horizontal");
    }
  });
}
