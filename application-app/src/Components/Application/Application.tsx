import { useState, useEffect, useRef } from "react";
import type { ApplicationType } from "../../Types/ApplicationType";
import { Ellipsis, MapPin, Trash2 } from "lucide-react";
import { stageColor } from "./stageStyles";

type ApplicationProps = {
  application: ApplicationType;
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
  handleRemove: (applicationId: string) => void;
};

// html for each panel
export function Application({ application, handleRemove }: ApplicationProps) {
  const [dropdown, setDropdown] = useState(false);
  const elipsisRef = useRef<HTMLDivElement>(null);

  //Handles render whenever outside click
  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      //if the div for the elipsis exists and an outside press occurs close dropdown
      if (
        elipsisRef.current &&
        !elipsisRef.current.contains(event.target as Node)
      ) {
        setDropdown(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const validDate = !Number.isNaN(application.date.getTime());

  return (
    <li
      className="relative flex flex-col gap-2 rounded-xl border border-line bg-surface py-3 pr-3 pl-4 shadow-[0_1px_2px_rgba(27,30,43,0.06)] transition-colors hover:border-iris-100"
    >
      {/* Status edge */}
      <span
        aria-hidden="true"
        className="absolute top-3 bottom-3 left-0 w-1 rounded-r-full"
        style={{ background: stageColor(application.status) }}
      />
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="text-xs font-semibold text-ink-soft">
            {application.company}
          </span>
          <span
            title={application.title}
            className="truncate font-semibold text-ink"
          >
            {application.title}
          </span>
        </div>
        <div ref={elipsisRef} className="relative shrink-0">
          <button
            type="button"
            aria-label={`Options for ${application.title}`}
            aria-expanded={dropdown}
            className="cursor-pointer rounded-md p-1 text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
            onClick={() => {
              setDropdown((prev) => !prev);
            }}
          >
            <Ellipsis size={18} strokeWidth={1.75} />
          </button>
          {dropdown && (
            <div className="absolute top-full right-0 z-30 mt-1 w-36 rounded-lg border border-line bg-surface p-1 text-sm shadow-lg">
              <button
                type="button"
                onClick={() => {
                  handleRemove(application.id);
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-md px-2.5 py-2 text-danger transition-colors hover:bg-danger-soft"
              >
                <Trash2 size={15} strokeWidth={1.75} />
                Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
        <span className="flex min-w-0 items-center gap-1">
          {application.location && (
            <>
              <MapPin size={13} strokeWidth={1.75} className="shrink-0" />
              <span className="truncate">{application.location}</span>
            </>
          )}
        </span>
        {validDate && (
          <time
            dateTime={application.date.toISOString()}
            className="shrink-0 tabular-nums"
          >
            {application.date.toLocaleDateString()}
          </time>
        )}
      </div>
    </li>
  );
}
