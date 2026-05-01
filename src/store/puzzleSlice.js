import { createSlice } from "@reduxjs/toolkit";

const SIZE = 4;
const SOLVED_BOARD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];

function isSolved(board) {
  return board.every((value, index) => value === SOLVED_BOARD[index]);
}

function getRandomInt(max) {
  return Math.floor(Math.random() * max);
}

function getEmptyIndex(board) {
  return board.indexOf(0);
}

function getNeighbors(index) {
  const row = Math.floor(index / SIZE);
  const col = index % SIZE;
  const neighbors = [];

  if (row > 0) neighbors.push(index - SIZE);
  if (row < SIZE - 1) neighbors.push(index + SIZE);
  if (col > 0) neighbors.push(index - 1);
  if (col < SIZE - 1) neighbors.push(index + 1);

  return neighbors;
}

function canMove(board, tileIndex) {
  const emptyIndex = getEmptyIndex(board);
  return getNeighbors(emptyIndex).includes(tileIndex);
}

function moveTile(board, tileIndex) {
  const emptyIndex = getEmptyIndex(board);
  if (!canMove(board, tileIndex)) return board;

  const newBoard = [...board];
  [newBoard[tileIndex], newBoard[emptyIndex]] = [
    newBoard[emptyIndex],
    newBoard[tileIndex],
  ];
  return newBoard;
}

function shuffleBoard(steps = 200) {
  let board = [...SOLVED_BOARD];
  let previousEmptyIndex = -1;
  const reverseMoves = [];

  for (let i = 0; i < steps; i++) {
    const emptyIndex = getEmptyIndex(board);
    let possibleMoves = getNeighbors(emptyIndex);

    if (previousEmptyIndex !== -1) {
      possibleMoves = possibleMoves.filter(
        (index) => index !== previousEmptyIndex,
      );
    }

    const randomNeighbor = possibleMoves[getRandomInt(possibleMoves.length)];

    reverseMoves.push(emptyIndex);
    previousEmptyIndex = emptyIndex;
    board = moveTile(board, randomNeighbor);
  }

  if (isSolved(board)) {
    return shuffleBoard(steps);
  }

  return {
    board,
    solutionMoves: reverseMoves.reverse(),
  };
}

function buildAutoSolveMoves(playerUndoMoves, solutionMoves) {
  return [...playerUndoMoves].reverse().concat(solutionMoves);
}

function updateStats(stats, seconds, result) {
  const nextGames = stats.gamesPlayed + 1;
  const nextTotal = stats.totalTime + seconds;

  return {
    gamesPlayed: nextGames,
    wins: result === "win" ? stats.wins + 1 : stats.wins,
    losses: result === "lose" ? stats.losses + 1 : stats.losses,
    bestTime:
      stats.bestTime === null ? seconds : Math.min(stats.bestTime, seconds),
    worstTime:
      stats.worstTime === null ? seconds : Math.max(stats.worstTime, seconds),
    totalTime: nextTotal,
    averageTime: Number((nextTotal / nextGames).toFixed(2)),
    history: [
      ...stats.history,
      { seconds, result, playedAt: new Date().toISOString() },
    ],
  };
}

const generatedInitialBoard = shuffleBoard();

const initialState = {
  board: generatedInitialBoard.board,
  solvedBoard: SOLVED_BOARD,
  gameStarted: false,
  gameFinished: false,
  status: "idle",
  startTime: null,
  endTime: null,
  elapsedSeconds: 0,
  timeLimitSeconds: null,
  moveCount: 0,
  autoSolveMoves: [],
  solutionMoves: generatedInitialBoard.solutionMoves,
  playerUndoMoves: [],
  stats: {
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    bestTime: null,
    worstTime: null,
    totalTime: 0,
    averageTime: 0,
    history: [],
  },
};

const puzzleSlice = createSlice({
  name: "puzzle",
  initialState,
  reducers: {
    startNewGame(state, action) {
      const generatedBoard = shuffleBoard();
      state.board = generatedBoard.board;
      state.solutionMoves = generatedBoard.solutionMoves;
      state.playerUndoMoves = [];
      state.gameStarted = true;
      state.gameFinished = false;
      state.status = "playing";
      state.startTime = Date.now();
      state.endTime = null;
      state.elapsedSeconds = 0;
      state.moveCount = 0;
      state.autoSolveMoves = [];
      state.playerUndoMoves = [];
      state.timeLimitSeconds = action.payload ?? null;
    },

    moveTileAction(state, action) {
      if (
        !state.gameStarted ||
        state.gameFinished ||
        state.status === "auto-solving"
      )
        return;

      const tileIndex = action.payload;
      if (!canMove(state.board, tileIndex)) return;

      const undoMove = getEmptyIndex(state.board);
      state.board = moveTile(state.board, tileIndex);
      state.playerUndoMoves.push(undoMove);
      state.moveCount += 1;

      if (isSolved(state.board)) {
        state.gameFinished = true;
        state.status = "won";
        state.endTime = Date.now();
        state.elapsedSeconds = Math.floor(
          (state.endTime - state.startTime) / 1000,
        );
        state.stats = updateStats(state.stats, state.elapsedSeconds, "win");
      }
    },

    tick(state) {
      if (!state.gameStarted || state.gameFinished || !state.startTime) return;

      state.elapsedSeconds = Math.floor((Date.now() - state.startTime) / 1000);

      if (
        state.timeLimitSeconds !== null &&
        state.elapsedSeconds >= state.timeLimitSeconds &&
        !isSolved(state.board)
      ) {
        state.gameFinished = true;
        state.status = "lost";
        state.endTime = Date.now();
        state.elapsedSeconds = state.timeLimitSeconds;
        state.stats = updateStats(state.stats, state.elapsedSeconds, "lose");
      }
    },

    setAutoSolve(state) {
      if (!state.gameStarted || state.gameFinished) return;

      const moves = buildAutoSolveMoves(
        state.playerUndoMoves,
        state.solutionMoves,
      );

      if (moves.length > 0) {
        state.autoSolveMoves = moves;
        state.playerUndoMoves = [];
        state.status = "auto-solving";
      }
    },

    autoSolveStep(state) {
      if (state.status !== "auto-solving" || state.gameFinished) return;

      if (state.autoSolveMoves.length === 0) {
        state.status = "playing";
        return;
      }

      const nextMove = state.autoSolveMoves.shift();
      if (nextMove === undefined) return;

      state.board = moveTile(state.board, nextMove);
      state.moveCount += 1;

      if (isSolved(state.board)) {
        state.gameFinished = true;
        state.status = "won";
        state.endTime = Date.now();
        state.elapsedSeconds = Math.floor(
          (state.endTime - state.startTime) / 1000,
        );
        state.autoSolveMoves = [];
        state.stats = updateStats(state.stats, state.elapsedSeconds, "win");
      }
    },

    resetStats(state) {
      state.stats = {
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        bestTime: null,
        worstTime: null,
        totalTime: 0,
        averageTime: 0,
        history: [],
      };
    },
  },
});

export const {
  startNewGame,
  moveTileAction,
  tick,
  setAutoSolve,
  autoSolveStep,
  resetStats,
} = puzzleSlice.actions;

export default puzzleSlice.reducer;
