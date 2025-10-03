import type { Play } from "../../hooks/useGame";
import { Badge } from "../ui/badge";

type StatusProps = {
  tries: number;
  playState: Play;
};

const Status = ({ tries, playState }: StatusProps) => {
  const getStatusVariant = () => {
    if (playState === "LOSE") return "destructive";
    if (playState === "WIN") return "default";
    if (tries <= 2) return "destructive";
    if (tries <= 4) return "secondary";
    return "outline";
  };

  const getStatusText = () => {
    if (playState === "LOSE") return "Game Over - You Lose";
    if (playState === "WIN") return "Congratulations - You Win!";
    if (playState === "START") return `${tries} attempts remaining`;
    if (tries === 1) return `${tries} attempt remaining`;
    return `${tries} attempts remaining`;
  };

  return (
    <div className="w-full text-center py-4">
      <Badge
        variant={getStatusVariant()}
        className="text-lg px-4 py-2 font-mono"
      >
        {getStatusText()}
      </Badge>
    </div>
  );
};

export default Status;
