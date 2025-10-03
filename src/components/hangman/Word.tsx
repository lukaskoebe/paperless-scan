import Letter from "./Letter";
import type { RevealedWord } from "../../hooks/useGame";

type WordProps = {
  revealedWord: RevealedWord;
};

function Word({ revealedWord }: WordProps) {
  // Always split the word in half to ensure consistent wrapping
  const midPoint = Math.ceil(revealedWord.length / 2);
  const firstHalf = revealedWord.slice(0, midPoint);
  const secondHalf = revealedWord.slice(midPoint);

  return (
    <div className="flex items-center justify-center py-6">
      <div className="flex flex-wrap justify-center items-center gap-0.5 max-w-fit">
        <div className="flex justify-center items-center gap-0.5 max-w-fit">
          {firstHalf.map((char, index) => (
            <Letter key={`${char}${index}`} animate letter={char} />
          ))}
        </div>
        <div className="flex justify-center items-center gap-0.5 max-w-fit">
          {secondHalf.map((char, index) => (
            <Letter key={`${char}${index + midPoint}`} animate letter={char} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default Word;
