import { useSelector } from "react-redux";

export default function TimerPanel() {
  const { elapsedSeconds, status, timeLimitSeconds, gameFinished } =
    useSelector((state) => state.puzzle);

  const remaining =
    timeLimitSeconds !== null
      ? Math.max(timeLimitSeconds - elapsedSeconds, 0)
      : null;

  return (
    <div className="panel">
      <h2>Timer</h2>
      <p>
        <b>Elapsed:</b> {elapsedSeconds} sec.
      </p>
      {timeLimitSeconds !== null && (
        <p>
          <b>Remaining:</b> {remaining} sec.
        </p>
      )}

      {status === "won" && gameFinished && (
        <div className="message success">
          Victory! The tiles were solved in <b>{elapsedSeconds}</b> seconds.
        </div>
      )}

      {status === "lost" && gameFinished && (
        <div className="message danger">Time's up. You lost.</div>
      )}

      {status === "auto-solving" && (
        <div className="message info">Computer is solving the puzzle...</div>
      )}
    </div>
  );
}
