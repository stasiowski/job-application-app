import { useEffect, useState, useRef } from "react";
import { SettingsButton } from "./SettingsButton";
import { UserButton } from "./UserButton";
import {
  SettingsDropdown,
  AccountDropdown,
  AddApplicationDropdown,
} from "./NavbarDropdowns";
import type { StatusProps } from "../../Types/StatusesType";
import type { UserType } from "../../Types/UserType";
import { AddButton } from "./AddApplication/AddButton";
import type { ApplicationType } from "../../Types/ApplicationType";

type RightNavbarProps = StatusProps & {
  user: UserType;
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
};

export type OpenMenu = "settings" | "account" | "addApplication" | null;

export function RightNavbar({
  statuses,
  setStatuses,
  user,
  setUser,
  setApplications,
}: RightNavbarProps) {
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const navbarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        navbarRef.current &&
        !navbarRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function toggleMenu(menu: Exclude<OpenMenu, null>) {
    setOpenMenu((prev) => (prev === menu ? null : menu));
  }

  return (
    <div ref={navbarRef} className="flex items-center gap-1.5">
      <div className="mr-1.5 flex">
        <AddButton
          handleClick={() => {
            toggleMenu("addApplication");
          }}
        />
        {openMenu === "addApplication" && (
          <AddApplicationDropdown
            setOpenMenu={setOpenMenu}
            setApplications={setApplications}
          />
        )}
      </div>
      <div className="relative flex">
        <SettingsButton
          handleClick={() => {
            toggleMenu("settings");
          }}
        />
        {openMenu === "settings" && (
          <SettingsDropdown statuses={statuses} setStatuses={setStatuses} />
        )}
      </div>
      <div className="relative flex">
        <UserButton
          handleClick={() => {
            toggleMenu("account");
          }}
        />
        {openMenu === "account" && <AccountDropdown user={user} setUser={setUser} />}
      </div>
    </div>
  );
}
