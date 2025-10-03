import LetterButton from "./LetterButton";
import type {
  Alphabet,
  LetterCallback,
  LetterMapSerialized,
} from "../../hooks/useGame";

type KeyboardProps = {
  playedLetters: LetterMapSerialized;
  onLetter: LetterCallback;
};

const alphabet: Alphabet[] = [
  "a",
  "b",
  "c",
  "d",
  "e",
  "f",
  "g",
  "h",
  "i",
  "j",
  "k",
  "l",
  "m",
  "n",
  "o",
  "p",
  "q",
  "r",
  "s",
  "t",
  "u",
  "v",
  "w",
  "x",
  "y",
  "z",
];

export default function Keyboard({ playedLetters, onLetter }: KeyboardProps) {
  return (
    <div className="py-6">
      <div className="flex flex-wrap items-center justify-center gap-1 max-w-2xl mx-auto">
        {alphabet.map((char) => (
          <LetterButton
            key={char}
            onClick={() => onLetter(char)}
            letter={char.toUpperCase()}
            letterState={playedLetters[char] || "UNPLAYED"}
          />
        ))}
      </div>
    </div>
  );
}
