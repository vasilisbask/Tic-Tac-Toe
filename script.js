const boardEl = document.getElementById("board");
const cells = Array.from(document.querySelectorAll(".cell"));
const statusText = document.getElementById("status-text");
const turnIndicator = document.getElementById("turn-indicator");
const scoreX = document.getElementById("score-x");
const scoreO = document.getElementById("score-o");
const scoreD = document.getElementById("score-d");
const mode2pBtn = document.getElementById("mode-2p");
const modeAiBtn = document.getElementById("mode-ai");
const modeText = document.getElementById("mode-text");
const resetRoundBtn = document.getElementById("reset-round");
const resetAllBtn = document.getElementById("reset-all");

const winCombos = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let board = Array(9).fill(null);
let currentPlayer = "X";
let playing = true;
let scores = { X: 0, O: 0, D: 0 };
let gameMode = null;

const setStatus = (message) => {
  statusText.textContent = message;
  turnIndicator.textContent = currentPlayer;
  turnIndicator.style.background = currentPlayer === "X" ? "var(--accent)" : "var(--accent-2)";
};

const checkWinner = () => {
  for (const combo of winCombos) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo;
    }
  }
  return null;
};

const endRound = (result, combo = null) => {
  playing = false;
  if (result === "draw") {
    scores.D += 1;
    scoreD.textContent = scores.D;
    statusText.textContent = "Draw. Reset to play again.";
  } else {
    scores[result] += 1;
    if (result === "X") {
      scoreX.textContent = scores.X;
    } else {
      scoreO.textContent = scores.O;
    }
    statusText.textContent = `Player ${result} wins!`;
  }

  if (combo) {
    combo.forEach((idx) => {
      cells[idx].classList.add("win");
    });
  }
};

const handleMove = (index) => {
  if (!playing || board[index]) return;
  board[index] = currentPlayer;
  cells[index].textContent = currentPlayer;
  cells[index].setAttribute("data-player", currentPlayer);
  cells[index].disabled = true;

  const winningCombo = checkWinner();
  if (winningCombo) {
    endRound(currentPlayer, winningCombo);
    return;
  }

  if (board.every((cell) => cell)) {
    endRound("draw");
    return;
  }

  currentPlayer = currentPlayer === "X" ? "O" : "X";
  setStatus(`Player ${currentPlayer}, make your move`);

  if (gameMode === "ai" && currentPlayer === "O") {
    setTimeout(aiMove, 450);
  }
};

const resetBoard = () => {
  board = Array(9).fill(null);
  playing = true;
  currentPlayer = "X";
  cells.forEach((cell) => {
    cell.textContent = "";
    cell.disabled = false;
    cell.classList.remove("win");
  });
  if (gameMode) {
    setStatus("Player X, make your move");
  } else {
    statusText.textContent = "Select a mode to start";
    turnIndicator.textContent = "-";
    turnIndicator.style.background = "var(--cell)";
    cells.forEach((cell) => {
      cell.disabled = true;
    });
  }
};

resetRoundBtn.addEventListener("click", resetBoard);
resetAllBtn.addEventListener("click", () => {
  scores = { X: 0, O: 0, D: 0 };
  scoreX.textContent = "0";
  scoreO.textContent = "0";
  scoreD.textContent = "0";
  resetBoard();
});

const chooseMode = (mode) => {
  gameMode = mode;
  modeText.textContent = mode === "ai" ? "You are X. AI is O." : "Player 1 is X, Player 2 is O.";
  mode2pBtn.classList.toggle("ghost", mode !== "2p");
  modeAiBtn.classList.toggle("ghost", mode !== "ai");
  resetBoard();
};

const getAvailableMoves = () => board.map((v, i) => (v ? null : i)).filter((v) => v !== null);

const aiMove = () => {
  if (!playing || currentPlayer !== "O") return;

  const moves = getAvailableMoves();
  if (!moves.length) return;

  // Win if possible
  for (const idx of moves) {
    const copy = board.slice();
    copy[idx] = "O";
    if (checkWinnerFor(copy)) {
      handleMove(idx);
      return;
    }
  }

  // Block if X is about to win
  for (const idx of moves) {
    const copy = board.slice();
    copy[idx] = "X";
    if (checkWinnerFor(copy)) {
      handleMove(idx);
      return;
    }
  }

  // Take center, then corners, then random
  if (moves.includes(4)) {
    handleMove(4);
    return;
  }

  const corners = moves.filter((i) => [0, 2, 6, 8].includes(i));
  if (corners.length) {
    handleMove(corners[Math.floor(Math.random() * corners.length)]);
    return;
  }

  handleMove(moves[Math.floor(Math.random() * moves.length)]);
};

const checkWinnerFor = (state) => {
  for (const combo of winCombos) {
    const [a, b, c] = combo;
    if (state[a] && state[a] === state[b] && state[a] === state[c]) {
      return true;
    }
  }
  return false;
};

mode2pBtn.addEventListener("click", () => chooseMode("2p"));
modeAiBtn.addEventListener("click", () => chooseMode("ai"));

boardEl.addEventListener("click", (event) => {
  const target = event.target;
  if (!target.matches(".cell")) return;
  const index = Number(target.dataset.index);
  handleMove(index);
});

resetBoard();
