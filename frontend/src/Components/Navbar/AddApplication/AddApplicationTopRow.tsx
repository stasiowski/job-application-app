import { Briefcase, X } from "lucide-react";
import type { OpenMenu } from "../RightNavbar";

export function AddApplicationTopRow({
  setOpenMenu,
}: {
  setOpenMenu: React.Dispatch<React.SetStateAction<OpenMenu>>;
}) {
  return (
    <div className="flex items-center justify-between border-b border-line px-6 py-4">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-iris-50 p-2 text-iris-600">
          <Briefcase size={20} strokeWidth={1.75} />
        </div>
        <h2 id="add-application-title" className="font-display text-xl font-semibold">
          Add application
        </h2>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={() => {
          setOpenMenu(null);
        }}
        className="cursor-pointer rounded-lg p-2 text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
      >
        <X size={20} strokeWidth={1.75} />
      </button>
    </div>
  );
}
