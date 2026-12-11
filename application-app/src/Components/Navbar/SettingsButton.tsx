import { Settings2 } from "lucide-react";

type SettingsButtonProps = {
  handleClick: () => void;
};
export function SettingsButton({ handleClick }: SettingsButtonProps) {
  return (
    <button
      type="button"
      aria-label="Board settings"
      className="cursor-pointer rounded-lg p-2 text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
      onClick={handleClick}
    >
      <Settings2 size={22} strokeWidth={1.6} />
    </button>
  );
}
