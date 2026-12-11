import { CircleUserRound } from "lucide-react";

type UserButtonProps = {
  handleClick: () => void;
};

export function UserButton({ handleClick }: UserButtonProps) {
  return (
    <button
      type="button"
      aria-label="Account"
      className="cursor-pointer rounded-lg p-2 text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
      onClick={handleClick}
    >
      <CircleUserRound strokeWidth={1.6} size={22} />
    </button>
  );
}
