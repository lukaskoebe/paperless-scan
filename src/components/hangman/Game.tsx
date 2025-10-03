import Word from "./Word";
import Status from "./Status";
import ResetButton from "./ResetButton";
import Keyboard from "./Keyboard";
import Title from "./Title";
import useKeyboard from "../../hooks/useKeyboard";
import useServerGame from "../../hooks/useServerGame";
import type { UseKeyboardOptions } from "../../hooks/useKeyboard";
import type { GameOptions } from "../../hooks/useGame";
import { Card, CardContent } from "../ui/card";
import { Spinner } from "../ui/spinner";

export interface GameProps {
  gameId: string;
  setCurrentGameId: (gameId: string) => void;
  gameOptions: GameOptions;
}

export function Game({ gameId, setCurrentGameId, gameOptions }: GameProps) {
  const {
    play,
    playedLetters,
    revealedWord,
    remainingTries,
    resetGame,
    onLetter,
    isLoading,
  } = useServerGame(gameId, setCurrentGameId, gameOptions);

  const keyboardOptions: UseKeyboardOptions = {
    handlers: {
      " ": (e) => {
        e.preventDefault();
        resetGame();
      },
      Enter: (e) => {
        e.preventDefault();
        resetGame();
      },
    },
    onLetter: (_, letter) => {
      onLetter(letter);
    },
    target: document,
  };

  useKeyboard(keyboardOptions);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20">
              <Spinner className="w-8 h-8 mb-4" />
              <div className="text-xl font-mono text-muted-foreground">
                Loading game...
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardContent className="p-6">
            <Title tries={remainingTries} playState={play} />
            <div className="space-y-6">
              <Word revealedWord={revealedWord} />
              <Status tries={remainingTries} playState={play} />
              <Keyboard playedLetters={playedLetters} onLetter={onLetter} />
              <ResetButton onClick={() => resetGame()} />
              {gameId && (
                <div className="text-center text-sm text-muted-foreground mt-4">
                  Game ID: {gameId}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Game;
