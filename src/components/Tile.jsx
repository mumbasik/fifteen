import { useDispatch, useSelector } from "react-redux";
import { moveTileAction } from "../store/puzzleSlice";

export default function Tile({ value, index }) {
  const dispatch = useDispatch();
  const { gameFinished, status } = useSelector((state) => state.puzzle);

  const isEmpty = value === 0;

  const handleClick = () => {
    if (isEmpty || gameFinished || status === "auto-solving") return;
    dispatch(moveTileAction(index));
  };

  return (
    <button
      className={`tile ${isEmpty ? "empty" : ""}`}
      onClick={handleClick}
      disabled={isEmpty || gameFinished || status === "auto-solving"}
    >
      {isEmpty ? "" : value}
    </button>
  );
}
