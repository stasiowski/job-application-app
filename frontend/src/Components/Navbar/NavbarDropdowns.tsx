import { ChevronRight, LogOut } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { StatusProps } from "../../Types/StatusesType";
import type { UserType } from "../../Types/UserType";
import { setToken } from "../../Services/requests";
import type { OpenMenu } from "./RightNavbar";
import { AddApplicationFormRow } from "./AddApplication/AddApplicationFormRow";
import { AddApplicationTopRow } from "./AddApplication/AddApplicationTopRow";
import { create } from "../../Services/requests";
import type { ApplicationType } from "../../Types/ApplicationType";
import { dateConvert } from "../../Services/dateConvert";
import { stageColor } from "../Application/stageStyles";

type NavbarDropdownsProps = StatusProps;

const menuClass =
  "absolute right-0 top-full z-50 mt-2 flex flex-col rounded-xl border border-line bg-surface p-1.5 text-sm shadow-lg";
const menuItemClass =
  "flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-ink transition-colors hover:bg-sunken";

// Returns the panel when pressing Add application
export function AddApplicationDropdown({
  setOpenMenu,
  setApplications,
}: {
  setOpenMenu: React.Dispatch<React.SetStateAction<OpenMenu>>;
  setApplications: React.Dispatch<React.SetStateAction<ApplicationType[]>>;
}) {
  const [title, setTitle] = useState<string>("");
  const [company, setCompany] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [status, setStatus] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !company.trim() || !location.trim() || !date || !status) {
      setError("Fill in every field to add the application.");
      return;
    }

    const newApplication = {
      title,
      company,
      location,
      date: new Date(date),
      status,
    };

    setError(null);
    setSaving(true);
    try {
      const created: ApplicationType = await create(newApplication);
      const [converted] = dateConvert([created]);
      setApplications((prev) => [...prev, converted]);
      setTitle("");
      setCompany("");
      setLocation("");
      setDate("");
      setStatus("");
      setOpenMenu(null);
    } catch {
      setError("The application couldn't be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-iris-900/30"
        onClick={() => setOpenMenu(null)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-application-title"
        className="animate-drawer-in absolute top-0 right-0 bottom-0 flex w-full max-w-md flex-col bg-surface shadow-2xl"
      >
        <AddApplicationTopRow setOpenMenu={setOpenMenu} />
        <form
          onSubmit={handleAdd}
          noValidate
          className="flex flex-1 flex-col justify-between overflow-y-auto"
        >
          <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <AddApplicationFormRow
                title="Position Title"
                placeholder="e.g. Frontend Engineer"
                value={title}
                onChange={setTitle}
              />
            </div>
            <div className="sm:col-span-2">
              <AddApplicationFormRow
                title="Company Name"
                placeholder="e.g. Northwind"
                value={company}
                onChange={setCompany}
              />
            </div>
            <AddApplicationFormRow
              title="Location"
              placeholder="e.g. Remote"
              value={location}
              onChange={setLocation}
            />
            <AddApplicationFormRow
              title="Status"
              placeholder="Status"
              value={status}
              onChange={setStatus}
            />
            <div className="sm:col-span-2">
              <AddApplicationFormRow
                title="Date"
                placeholder="Date"
                value={date}
                onChange={setDate}
              />
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-danger-soft px-3.5 py-2.5 text-sm text-danger sm:col-span-2"
              >
                {error}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
            <button
              type="button"
              onClick={() => setOpenMenu(null)}
              className="cursor-pointer rounded-lg px-4 py-2.5 text-sm font-semibold text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-lg bg-iris-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-iris-700 disabled:cursor-wait disabled:opacity-70"
            >
              Add application
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SettingsDropdown({
  statuses,
  setStatuses,
}: NavbarDropdownsProps) {
  const [toggleVisibleCol, setToggleVisibleCol] = useState(false);

  function handleLeave() {
    setToggleVisibleCol(false);
  }

  return (
    <div className={`${menuClass} w-52`}>
      <div className="relative">
        <button
          type="button"
          aria-expanded={toggleVisibleCol}
          onMouseEnter={() => setToggleVisibleCol(true)}
          // Opens on click too, for touch screens
          onClick={() => setToggleVisibleCol(true)}
          className={`${menuItemClass} justify-between`}
        >
          <span>Visible columns</span>
          <ChevronRight size={16} strokeWidth={1.75} />
        </button>
        {toggleVisibleCol && (
          <VisibleColumnsDropdown
            handleLeave={handleLeave}
            statuses={statuses}
            setStatuses={setStatuses}
          />
        )}
      </div>
    </div>
  );
}

export function AccountDropdown({
  user,
  setUser,
}: {
  user?: UserType;
  setUser: React.Dispatch<React.SetStateAction<UserType | null>>;
}) {
  const navigate = useNavigate();

  function handleLogOut() {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    navigate("/login");
  }
  return (
    <div className={`${menuClass} w-52`}>
      {user?.username && (
        <div className="border-b border-line px-2.5 pt-1.5 pb-2.5 mb-1">
          <span className="block text-xs text-ink-soft">Signed in as</span>
          <span className="block truncate font-semibold">{user.username}</span>
        </div>
      )}
      <button type="button" className={menuItemClass} onClick={handleLogOut}>
        <LogOut size={15} strokeWidth={1.75} />
        Log out
      </button>
    </div>
  );
}

type ColumnDropdownProps = StatusProps & {
  handleLeave: () => void;
};

//Dropdown when hovering over visible columns found in settings dropdown
export function VisibleColumnsDropdown({
  handleLeave,
  statuses,
  setStatuses,
}: ColumnDropdownProps) {
  function handleChange(
    event: React.ChangeEvent<HTMLInputElement>,
    key: keyof typeof statuses,
  ) {
    setStatuses((prev) => ({
      ...prev,
      [key]: event.target.checked,
    }));
  }

  return (
    <div
      onMouseLeave={handleLeave}
      className="absolute top-0 right-full z-50 mr-2 -mt-1.5 flex w-48 flex-col gap-0.5 rounded-xl border border-line bg-surface p-1.5 text-sm shadow-lg"
    >
      {Object.keys(statuses).map((status) => {
        const key = status as keyof typeof statuses;
        return (
          <label
            key={key}
            className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 hover:bg-sunken"
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ background: stageColor(status) }}
            />
            <span className="flex-1">{status}</span>
            <input
              type="checkbox"
              className="size-4 accent-iris-600"
              checked={statuses[key]}
              onChange={(event) => {
                handleChange(event, key);
              }}
            />
          </label>
        );
      })}
    </div>
  );
}
