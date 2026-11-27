import { Outlet } from "react-router-dom";

import Navbar from "./Navbar/Navbar";
import SidebarLeft from "./Sidebar/sidebarLeft";
import SidebarRight from "./Sidebar/SidebarRight";

export default function Layout() {
  return (
    <div className="min-h-screen w-full bg-[#F5F7FB]">

      {/* Fixed Navbar */}
      <header className="fixed inset-x-0 top-0 z-50 h-[64px] w-full bg-white sm:h-[72px] lg:h-[80px]">
        <Navbar />
      </header>

      {/* Main Layout */}
      <div className="mx-auto flex w-full max-w-[1440px] items-start gap-3 px-3 pb-[calc(88px+env(safe-area-inset-bottom))] pt-[80px] sm:gap-4 sm:px-4 sm:pt-[92px] lg:gap-5 lg:px-6 lg:pb-6 lg:pt-[104px] xl:gap-6">

        {/* Left Sidebar */}
        <div className="sticky top-[104px] hidden max-h-[calc(100dvh-128px)] shrink-0 self-start overflow-y-auto xl:block xl:w-[220px] 2xl:w-[240px]">

          <SidebarLeft />

        </div>

        {/* Main Page Content */}
        <main className="w-full min-w-0 flex-1">

          <Outlet />

        </main>

        {/* Right Sidebar */}
        <div className="sticky top-[104px] hidden max-h-[calc(100dvh-128px)] shrink-0 self-start overflow-y-auto xl:block xl:w-[280px] 2xl:w-[300px]">

          <SidebarRight />

        </div>

      </div>
    </div>
  );
}