import type { ApplicationType } from "../../Types/ApplicationType";
import { Navbar } from "../Navbar/Navbar";
import { RenderCol } from "./RenderCol";
import { useState } from "react";
import type { StatusesType } from "../../Types/StatusesType";
import type { UserType } from "../../Types/UserType";

// HomePage renders the main dashboard shell: user navigation and the application columns.
type HomePageProps = {
  applications: ApplicationType[];
  user: UserType;
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
};

export function HomePage({
  applications,
  user,
  setUser,
  setApplications,
}: HomePageProps) {
  // The status filters control which job stages are visible on the board.
  const [statuses, setStatuses] = useState<StatusesType>({
    Saved: true,
    Applied: true,
    Interview: true,
    Offered: true,
    Rejected: true,
  });

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Don't add backdrop-blur here, it breaks the Add application panel */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface">
        <div className="px-4 py-3 sm:px-6">
          <Navbar
            statuses={statuses}
            setStatuses={setStatuses}
            user={user}
            setUser={setUser}
            setApplications={setApplications}
          />
        </div>
      </header>
      <main className="flex flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            {user?.username ? `${user.username}'s applications` : "Your applications"}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {applications.length === 0
              ? "Nothing tracked yet. Add your first application to start your board."
              : `${applications.length} tracked across your pipeline.`}
          </p>
        </div>
        <RenderCol
          applications={applications}
          setApplications={setApplications}
          statuses={statuses}
          setStatuses={setStatuses}
        />
      </main>
    </div>
  );
}
