import { Application } from "./Application";
import type { ApplicationType } from "../../Types/ApplicationType";
import { EyeOff } from "lucide-react";
import type { StatusProps } from "../../Types/StatusesType";
import { remove } from "../../Services/requests";
import { stageColor } from "./stageStyles";

type ApplicationColProps = StatusProps & {
  applications: ApplicationType[];
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
  status: string;
};

// Returns the rendering of each column
// Each column is based on the statuses of job application stages

export function ApplicationCol({
  applications,
  status,
  statuses,
  setStatuses,
  setApplications,
}: ApplicationColProps) {
  const key = status as keyof typeof statuses;

  //Handles removing from db + from State
  async function handleRemove(applicationId: string) {
    await remove(applicationId);
    setApplications((prev) =>
      prev.filter(
        (application: ApplicationType) => application.id !== applicationId,
      ),
    );
  }

  if (!statuses[key]) return null;

  const items = applications.filter((a) => a.status === status);

  return (
    <section
      aria-label={status}
      className="flex w-80 shrink-0 flex-col rounded-2xl bg-sunken"
    >
      {/* Top row of columns */}
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-3">
        <span
          aria-hidden="true"
          className="size-2.5 rounded-full"
          style={{ background: stageColor(status) }}
        />
        <h2 className="font-display text-base font-semibold">{status}</h2>
        <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-semibold tabular-nums text-ink-soft">
          {items.length}
        </span>
        <button
          type="button"
          aria-label={`Hide ${status} column`}
          title={`Hide ${status} column`}
          onClick={() => {
            setStatuses((prev) => ({ ...prev, [key]: false }));
          }}
          className="ml-auto cursor-pointer rounded-md p-1 text-ink-soft transition-colors hover:bg-surface hover:text-ink"
        >
          <EyeOff size={16} strokeWidth={1.75} />
        </button>
      </div>
      {/* List of Applications mapped */}
      {items.length === 0 ? (
        <p className="mx-3 mb-3 rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-ink-soft">
          No applications here yet
        </p>
      ) : (
        <ul className="flex flex-col gap-2 px-3 pb-3">
          {items.map((a) => (
            <Application
              application={a}
              key={a.id}
              setApplications={setApplications}
              handleRemove={handleRemove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
