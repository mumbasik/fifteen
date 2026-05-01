import { useDispatch, useSelector } from "react-redux";
import { resetStats } from "../store/puzzleSlice";

export default function StatsPanel() {
  const dispatch = useDispatch();
  const { stats } = useSelector((state) => state.puzzle);

  return (
    <div className="panel stats-panel">
      <h2>Statistic</h2>

      <div className="stats-grid">
        <div>
          <b>Games Played:</b> {stats.gamesPlayed}
        </div>
        <div>
          <b>Wins:</b> {stats.wins}
        </div>
        <div>
          <b>Losses:</b> {stats.losses}
        </div>
        <div>
          <b>Best Time:</b> {stats.bestTime ?? "—"} sec.
        </div>
        <div>
          <b>Worst Time:</b> {stats.worstTime ?? "—"} sec.
        </div>
        <div>
          <b>Average Time:</b>{" "}
          {stats.gamesPlayed > 0 ? `${stats.averageTime} sec.` : "—"}
        </div>
      </div>

      <button onClick={() => dispatch(resetStats())}>Reset Statistics</button>

      <h3 style={{ marginTop: "18px" }}>History</h3>
      {stats.history.length === 0 ? (
        <p>History is empty</p>
      ) : (
        <div className="history-list">
          {stats.history
            .slice()
            .reverse()
            .map((item, index) => (
              <div className="history-item" key={`${item.playedAt}-${index}`}>
                <span>
                  Result: <b>{item.result}</b>
                </span>
                <span>
                  Time: <b>{item.seconds}</b> sec.
                </span>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
