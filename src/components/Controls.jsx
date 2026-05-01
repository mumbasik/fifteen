import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setAutoSolve, startNewGame } from "../store/puzzleSlice";

function getStatusLabel(status) {
  switch (status) {
    case "idle":
      return "awaiting";
    case "playing":
      return "playing";
    case "won":
      return "won";
    case "lost":
      return "lost";
    case "auto-solving":
      return "auto-solving";
    default:
      return status;
  }
}

export default function Controls() {
  const dispatch = useDispatch();
  const { status, gameStarted, gameFinished, moveCount } = useSelector(
    (state) => state.puzzle,
  );

  const [secondsInput, setSecondsInput] = useState(60);

  const startFreeGame = () => {
    dispatch(startNewGame(null));
  };

  const startTimedGame = () => {
    const seconds = Number(secondsInput);
    if (!seconds || seconds <= 0) {
      alert("Enter a valid number of seconds");
      return;
    }
    dispatch(startNewGame(seconds));
  };

  const handleAutoSolve = () => {
    dispatch(setAutoSolve());
  };

  return (
    <div className="panel controls">
      <h2>Control</h2>

      <div className="button-group">
        <button onClick={startFreeGame}>New Standard Game</button>
        <button
          onClick={handleAutoSolve}
          disabled={!gameStarted || gameFinished || status === "auto-solving"}
        >
          Auto-Solve with Computer
        </button>
      </div>

      <div className="timed-mode">
        <label htmlFor="seconds">Timed Game (seconds)</label>
        <input
          id="seconds"
          type="number"
          min="1"
          value={secondsInput}
          onChange={(e) => setSecondsInput(e.target.value)}
        />
        <button onClick={startTimedGame}>Start Timed Game</button>
      </div>

      <div className="info-grid">
        <div>
          <b>Status:</b> {getStatusLabel(status)}
        </div>
        <div>
          <b>Moves:</b> {moveCount}
        </div>
      </div>
    </div>
  );
}
