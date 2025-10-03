import {
  HangmanStart,
  HangmanWon,
  HangmanBase,
  HangmanDead,
} from "./HangmanSVG";
import type { Play } from "../../hooks/useGame";

type TitleProps = {
  tries: number;
  playState: Play;
};

function Hangman({ tries, playState }: TitleProps) {
  if (playState === "LOSE") {
    return <HangmanDead />;
  }
  if (playState === "WIN") {
    return <HangmanWon />;
  }

  return <HangmanBase tries={tries} />;
}

const Title = (props: TitleProps) => {
  return (
    <div className="w-full text-center pb-6">
      <h1 className="text-2xl md:text-4xl lg:text-5xl font-bold text-foreground flex items-center justify-center gap-3">
        <span>Hangman</span>
        <div className="w-12 h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 flex-shrink-0">
          <Hangman {...props} />
        </div>
      </h1>
    </div>
  );
};

export default Title;
