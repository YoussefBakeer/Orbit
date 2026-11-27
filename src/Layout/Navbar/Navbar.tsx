import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import {Search,X,House,Compass,Bell,UserRound,Bookmark,Grid2X2,} from "lucide-react";

import { BsFillPersonFill } from "react-icons/bs";

const links = [
  {
    to: "/Home",
    label: "Home",
    icon: House,
  },
  {
    to: "/explore",
    label: "Explore",
    icon: Compass,
  },
  {
    to: "/notifications",
    label: "Notifications",
    icon: Bell,
  },
];
const mobileLinks = [
  {
    to: "/Home",
    label: "Home",
    icon: House,
  },
  {
    to: "/Home/saved",
    label: "Saved Posts",
    icon: Bookmark,
  },
  {
    to: "/Home/my-posts",
    label: "My Posts",
    icon: Grid2X2,
  },
  {
    to: "/Home/profile",
    label: "Profile",
    icon: UserRound,
  },
];
export default function Navbar() {
  const [isSearchOpen, setIsSearchOpen] =
    useState(false);

  return (
    <>
      {/* Main Navbar */}
      <nav className="relative h-full w-full border-b border-[#DFE5EE] bg-white font-dm">

        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center gap-3 px-3 sm:gap-4 sm:px-4 lg:gap-6 lg:px-6 xl:gap-10">

          {/* Logo */}
          <Link
            to="/Home"
            className="flex shrink-0 items-center gap-2 sm:gap-2.5"
          >
            <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#5B3EF2] sm:h-10 sm:w-10">

              <span className="h-4 w-4 rounded-full bg-white" />

              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#14B8A6]" />

            </span>

            <span className="text-[22px] font-bold text-[#14213D] sm:text-[25px]">
              orbit
            </span>
          </Link>

          {/* Desktop & Tablet Search */}
          <div className="hidden h-10 min-w-0 max-w-[400px] flex-1 items-center gap-2 rounded-xl border border-[#DFE5EE] bg-[#F6F7FB] px-3.5 transition-colors focus-within:border-[#5B3EF2] md:flex">

            <Search
              size={17}
              className="shrink-0 text-[#667085]"
              aria-hidden="true"
            />

            <input
              type="search"
              aria-label="Search people, posts and topics"
              placeholder="Search people, posts and topics"
              className="w-full min-w-0 bg-transparent text-sm text-[#211B49] outline-none placeholder:text-[#98A2B3]"
            />

          </div>

          {/* Desktop Navigation */}
          <div className="hidden shrink-0 items-center gap-5 lg:flex xl:gap-7">

            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/Home"}
                className={({ isActive }) =>
                  `whitespace-nowrap text-sm font-semibold transition-colors hover:text-[#5B3EF2] ${
                    isActive
                      ? "text-[#5B3EF2]"
                      : "text-[#14213D]"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}

          </div>

          {/* Right Actions */}
          <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">

            {/* Mobile Search Button */}
            <button
              type="button"
              aria-label="Toggle search"
              aria-expanded={isSearchOpen}
              onClick={() =>
                setIsSearchOpen((prev) => !prev)
              }
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#DFE5EE] bg-[#F6F7FB] text-[#14213D] transition-colors hover:bg-[#F0EDFF] hover:text-[#5B3EF2] md:hidden"
            >
              {isSearchOpen ? (
                <X size={20} />
              ) : (
                <Search size={20} />
              )}
            </button>

            {/* Profile Avatar */}
           <Link
  to="/Home/profile"
  aria-label="Profile"
  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#C9BDFF] text-xl text-white transition hover:ring-2 hover:ring-[#5B3EF2]/40 sm:h-[42px] sm:w-[42px]"
>
  <BsFillPersonFill />
</Link>

          </div>
        </div>

        {/* Mobile Search Dropdown */}
        {isSearchOpen && (
          <div className="absolute inset-x-0 top-full border-b border-[#DFE5EE] bg-white px-3 py-3 shadow-sm md:hidden">

            <div className="flex h-11 w-full items-center gap-3 rounded-xl border border-[#DFE5EE] bg-[#F6F7FB] px-3.5 focus-within:border-[#5B3EF2]">

              <Search
                size={18}
                className="shrink-0 text-[#667085]"
              />

              <input
                type="search"
                autoFocus
                aria-label="Search people, posts and topics"
                placeholder="Search people, posts and topics"
                className="w-full min-w-0 bg-transparent text-sm text-[#14213D] outline-none placeholder:text-[#98A2B3]"
              />

            </div>
          </div>
        )}

      </nav>

      
    {/* Mobile & Tablet Bottom Navigation */}
<nav
  aria-label="Mobile navigation"
  className="fixed inset-x-0 bottom-0 z-50 border-t border-[#DFE5EE] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(20,33,61,0.04)] lg:hidden"
>
  <div className="mx-auto grid h-[64px] w-full max-w-[760px] grid-cols-4 items-center px-2">

    {mobileLinks.map(({ to, label, icon: Icon }) => (
      <NavLink
        key={to}
        to={to}
        end
        onClick={() => setIsSearchOpen(false)}
        className={({ isActive }) =>
          `flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors ${
            isActive
              ? "text-[#5B3EF2]"
              : "text-[#71809A] hover:text-[#5B3EF2]"
          }`
        }
      >
        {({ isActive }) => (
          <>
            <span
              className={`flex h-8 w-12 items-center justify-center rounded-xl transition-colors ${
                isActive ? "bg-[#F0EDFF]" : ""
              }`}
            >
              <Icon
                size={21}
                strokeWidth={isActive ? 2.5 : 1.8}
              />
            </span>

            <span className="whitespace-nowrap text-[10px] font-semibold sm:text-xs">
              {label}
            </span>
          </>
        )}
      </NavLink>
    ))}

  </div>
</nav>
    </>
  );
}