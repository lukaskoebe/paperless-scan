import type { LetterState } from "@/hooks/useGame";
import { Button } from "../ui/button";

type LetterButtonProps = {
  onClick: () => void;
  letter: string;
  letterState?: LetterState;
};

function LetterButton({
  letterState = "UNPLAYED",
  onClick,
  letter,
}: LetterButtonProps) {
  const getButtonVariant = () => {
    switch (letterState) {
      case "VALID":
        return "default";
      case "INVALID":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getButtonClasses = () => {
    const baseClasses =
      "h-12 w-12 md:h-14 md:w-14 m-1 font-bold text-lg md:text-xl";

    switch (letterState) {
      case "VALID":
        return `${baseClasses} bg-green-500 hover:bg-green-600 text-white border-green-500`;
      case "INVALID":
        return `${baseClasses} bg-red-500 hover:bg-red-600 text-white border-red-500`;
      default:
        return baseClasses;
    }
  };

  return (
    <Button
      variant={getButtonVariant()}
      onClick={onClick}
      disabled={letterState !== "UNPLAYED"}
      title="you can also type a letter on your keyboard"
      className={getButtonClasses()}
    >
      {letter}
    </Button>
  );
}

export default LetterButton;
