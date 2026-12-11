import { Plus } from "lucide-react";

type AddButtonProps = {
  handleClick: () => void;
};

export function AddButton({ handleClick }: AddButtonProps) {
  return (
    <button
      type="button"
      onClick={handleClick}
      className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-iris-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-iris-700"
    >
      <Plus size={16} strokeWidth={2.25} />
      <span className="hidden sm:inline">Add application</span>
      <span className="sm:hidden">Add</span>
    </button>
  );
}
