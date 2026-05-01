import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import Board from "./components/Board";
import Controls from "./components/Controls";
import TimerPanel from "./components/TimerPanel";
import StatsPanel from "./components/StatsPanel";
import { autoSolveStep, tick } from "./store/puzzleSlice";

export default function App() {
  const dispatch = useDispatch();
  const { gameStarted, gameFinished, status, autoSolveMoves } = useSelector(
    (state) => state.puzzle,
  );

  useEffect(() => {
    if (!gameStarted || gameFinished) return;

    const timerId = setInterval(() => {
      dispatch(tick());
    }, 1000);

    return () => clearInterval(timerId);
  }, [dispatch, gameStarted, gameFinished]);

  useEffect(() => {
    if (status !== "auto-solving") return;

    const autoId = setInterval(() => {
      dispatch(autoSolveStep());
    }, 250);

    return () => clearInterval(autoId);
  }, [dispatch, status, autoSolveMoves.length]);

  return (
    <div className="app">
      <div className="container">
        <h1>Fifteen</h1>
        <p className="subtitle">
          The classic fifteen puzzle game. Arrange the tiles in order by sliding
        </p>

        <div className="layout">
          <div className="left-column">
            <Controls />
            <TimerPanel />
            <Board />
          </div>

          <div className="right-column">
            <StatsPanel />
          </div>
        </div>
      </div>
    </div>
  );
}
