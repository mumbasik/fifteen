import { useSelector } from "react-redux";
import Tile from "./Tile";

export default function Board() {
  const { board } = useSelector((state) => state.puzzle);

  return (
    <div className="board-wrapper panel">
      <div className="board">
        {board.map((value, index) => (
          <Tile key={`${value}-${index}`} value={value} index={index} />
        ))}
      </div>
    </div>
  );
}
