export function renderBoard(boardElementId, board, showShips = false) {
  const boardElement = document.getElementById(boardElementId);
  boardElement.innerHTML = "";

  const size = board.size;

  boardElement.style.gridTemplateColumns = `44px repeat(${size}, 44px)`;
  boardElement.style.gridTemplateRows = `44px repeat(${size}, 44px)`;

  const cornerLabel = document.createElement("div");
  cornerLabel.classList.add("label", "corner");
  cornerLabel.textContent = "🛳";
  boardElement.appendChild(cornerLabel);

  for (let x = 0; x < size; x++) {
    const colLabel = document.createElement("div");
    colLabel.classList.add("label", "col-label");
    colLabel.textContent = String.fromCharCode(65 + x);
    boardElement.appendChild(colLabel);
  }

  for (let y = 0; y < size; y++) {
    const rowLabel = document.createElement("div");
    rowLabel.classList.add("label", "row-label");
    rowLabel.textContent = y.toString();
    boardElement.appendChild(rowLabel);

    for (let x = 0; x < size; x++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.x = x.toString();
      cell.dataset.y = y.toString();

      const attack = board.attacks[y][x];
      if (attack === "X") cell.classList.add("hit");
      else if (attack === ".") cell.classList.add("miss");
      else if (showShips && board.board[y][x] !== 0) cell.classList.add("ship");

      boardElement.appendChild(cell);
    }
  }
}

const createMessageShower = () => {
  let timeoutId = null;

  return (messageElementId, message) => {
    const messageElement = document.getElementById(messageElementId);
    if (messageElement instanceof HTMLDialogElement) {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      messageElement.textContent = message;
      messageElement.show();
      timeoutId = setTimeout(() => {
        messageElement.close();
        timeoutId = null; // Reset the timeout ID
      }, 1500);
    }
  };
};

export const showMessage = createMessageShower();
