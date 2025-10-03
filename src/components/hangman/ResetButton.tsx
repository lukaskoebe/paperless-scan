import { Button } from "../ui/button";

type ResetButtonProps = {
  onClick: () => void;
};

const ResetButton = ({ onClick }: ResetButtonProps) => (
  <div className="w-full py-6">
    <Button
      variant="secondary"
      size="lg"
      className="w-full text-lg font-bold py-6"
      title="you can also press enter key to restart"
      onClick={onClick}
    >
      🎮 NEW GAME
    </Button>
  </div>
);

export default ResetButton;
