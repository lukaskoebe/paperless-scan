import { useRef } from "react";

type LetterProps = {
  animate: boolean;
  letter: string | null;
};

const Letter = ({ letter, animate = false }: LetterProps) => {
  const letterRef = useRef<HTMLSpanElement>(null);

  return (
    <li className="flex items-center justify-center w-10 h-12 md:w-12 md:h-14 lg:w-14 lg:h-16 border-b-4 border-border mx-0.5">
      <span
        ref={letterRef}
        className={`font-mono text-2xl md:text-3xl lg:text-4xl text-foreground ${
          animate ? "transition-all duration-300 ease-out" : ""
        }`}
      >
        {letter?.toUpperCase() ?? "_"}
      </span>
    </li>
  );
};

export default Letter;
