import { ApplicationCol } from "./ApplicationCol";
import type { ApplicationType } from "../../Types/ApplicationType";
import type { StatusProps } from "../../Types/StatusesType";

type RenderColProps = StatusProps & {
  applications: ApplicationType[];
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
};

export function RenderCol({
  applications,
  setApplications,
  statuses,
  setStatuses,
}: RenderColProps) {
  return (
    <div className="-mx-4 flex flex-1 items-start gap-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6">
      {Object.keys(statuses).map((status: string) => (
        <ApplicationCol
          key={status}
          applications={applications}
          setApplications={setApplications}
          status={status}
          statuses={statuses}
          setStatuses={setStatuses}
        />
      ))}
    </div>
  );
}
