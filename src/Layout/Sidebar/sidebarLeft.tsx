import { NavLink } from "react-router-dom";

import {
  Home,
  FileText,
  Bookmark,
  User,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

interface MenuItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

const menu: MenuItem[] = [
  {
    to: "/Home",
    label: "Home",
    icon: Home,
  },
  {
    to: "/Home/my-posts",
    label: "My Posts",
    icon: FileText,
  },
  {
    to: "/Home/saved",
    label: "Saved Posts",
    icon: Bookmark,
  },
  {
    to: "/Home/profile",
    label: "Profile",
    icon: User,
  },
];

export default function LeftSidebar() {
  return (
    <aside className="flex min-h-[560px] w-full flex-col justify-between rounded-2xl border border-[#DFE5EE] bg-white p-3 font-dm 2xl:p-4">

      {/* Menu */}
      <div>

        <p className="mb-3 px-3 text-[11px] font-semibold tracking-wider text-[#98A2B3]">
          MENU
        </p>

        <nav
          aria-label="Sidebar navigation"
          className="flex flex-col gap-1"
        >
          {menu.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/Home"}
              className={({ isActive }) =>
                `flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-[#F0EDFF] text-[#5B3EF2]"
                    : "text-[#211B49] hover:bg-[#F6F7FB] hover:text-[#5B3EF2]"
                }`
              }
            >
              <Icon
                size={19}
                className="shrink-0"
                aria-hidden="true"
              />

              <span className="min-w-0 truncate">
                {label}
              </span>

            </NavLink>
          ))}
        </nav>

      </div>
    </aside>
  );
}