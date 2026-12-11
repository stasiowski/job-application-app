import { Briefcase } from "lucide-react";
import { RightNavbar } from "./RightNavbar";
import type { StatusProps } from "../../Types/StatusesType";
import type { UserType } from "../../Types/UserType";
import type { ApplicationType } from "../../Types/ApplicationType";

type NavbarProps = StatusProps & {
  user: UserType;
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
};

export function Navbar({
  statuses,
  setStatuses,
  user,
  setUser,
  setApplications,
}: NavbarProps) {
  return (
    <nav className="flex w-full items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <div className="rounded-lg bg-iris-600 p-1.5 text-white">
          <Briefcase size={18} strokeWidth={1.75} />
        </div>
        <span className="font-display text-lg font-semibold">Job Tracker</span>
      </div>

      <RightNavbar
        statuses={statuses}
        setStatuses={setStatuses}
        user={user}
        setUser={setUser}
        setApplications={setApplications}
      />
    </nav>
  );
}
