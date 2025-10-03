// Types for the hangman game

export type Alphabet =
  | "a"
  | "b"
  | "c"
  | "d"
  | "e"
  | "f"
  | "g"
  | "h"
  | "i"
  | "j"
  | "k"
  | "l"
  | "m"
  | "n"
  | "o"
  | "p"
  | "q"
  | "r"
  | "s"
  | "t"
  | "u"
  | "v"
  | "w"
  | "x"
  | "y"
  | "z";

type Word = string;
export type LetterMap = Map<Alphabet, LetterState>;
export type LetterMapSerialized = Record<string, LetterState>;
export type RevealedWord = (string | null)[];
export type Play = "WIN" | "LOSE" | "PLAYING" | "START";
export type LetterState = "VALID" | "INVALID" | "UNPLAYED";
export type LetterCallback = (char: string) => void;

export type GameOptions = {
  minLength: number;
  maxLength: number;
  maxTries: number;
  category?: string;
};

export type Game = {
  resetGame: () => void;
  onLetter: LetterCallback;
  remainingTries: number;
  playedLetters: LetterMapSerialized;
  revealedWord: RevealedWord;
  play: Play;
  isLoading?: boolean;
  gameId?: string | null;
};

// Utility functions to convert between Map and serializable object
export function serializeLetterMap(letterMap: LetterMap): LetterMapSerialized {
  const obj: LetterMapSerialized = {};
  letterMap.forEach((state, letter) => {
    obj[letter] = state;
  });
  return obj;
}

export function deserializeLetterMap(obj: LetterMapSerialized): LetterMap {
  const letterMap = new Map<Alphabet, LetterState>();
  Object.entries(obj).forEach(([letter, state]) => {
    letterMap.set(letter as Alphabet, state);
  });
  return letterMap;
}
