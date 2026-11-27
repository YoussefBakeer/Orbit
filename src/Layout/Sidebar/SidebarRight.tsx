import { useState } from "react";
import { Link } from "react-router-dom";

interface Person {
  id: number;
  name: string;
  handle: string;
  color: string;
}

interface TrendingTopic {
  tag: string;
  posts: string;
}

const people: Person[] = [
  {
    id: 1,
    name: "Amira Saleh",
    handle: "@amira.design",
    color: "#F5C6AA",
  },
  {
    id: 2,
    name: "Omar Adel",
    handle: "@omar.builds",
    color: "#B9DCF7",
  },
  {
    id: 3,
    name: "Lina Hassan",
    handle: "@linaspace",
    color: "#D3C4F7",
  },
];

const trending: TrendingTopic[] = [
  {
    tag: "#DesignCommunity",
    posts: "2.4K posts",
  },
  {
    tag: "#BuildInPublic",
    posts: "1.8K posts",
  },
  {
    tag: "#CreativeProcess",
    posts: "980 posts",
  },
];

export default function RightSidebar() {
  const [following, setFollowing] = useState<number[]>([]);

  function toggleFollow(id: number): void {
    setFollowing((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  }

  return (
    <aside className="w-full min-w-0 font-dm">

      <div className="rounded-2xl border border-[#DFE5EE] bg-white p-4 2xl:p-5">

        {/* People To Follow */}
        <div className="mb-5 flex items-center justify-between gap-2">

          <h2 className="text-[15px] font-bold text-[#211B49] 2xl:text-base">
            People to follow
          </h2>

          <Link
            to="/explore"
            className="shrink-0 whitespace-nowrap text-xs font-semibold text-[#5B3EF2] hover:underline"
          >
            See all
          </Link>

        </div>

        {/* Suggested People */}
        <ul className="flex flex-col gap-5">

          {people.map((p) => {
            const isFollowing = following.includes(p.id);

            return (
              <li
                key={p.id}
                className="flex min-w-0 items-center gap-2 2xl:gap-3"
              >

                {/* Avatar */}
                <span
                  className="h-9 w-9 shrink-0 rounded-full 2xl:h-10 2xl:w-10"
                  style={{ backgroundColor: p.color }}
                />

                {/* User Information */}
                <div className="min-w-0 flex-1">

                  <p
                    title={p.name}
                    className="truncate text-[13px] font-semibold text-[#211B49] 2xl:text-sm"
                  >
                    {p.name}
                  </p>

                  <p
                    title={p.handle}
                    className="mt-0.5 truncate text-[11px] text-[#98A2B3] 2xl:text-xs"
                  >
                    {p.handle}
                  </p>

                </div>

                {/* Follow Button */}
                <button
                  type="button"
                  onClick={() => toggleFollow(p.id)}
                  aria-pressed={isFollowing}
                  className={`shrink-0 cursor-pointer whitespace-nowrap rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors 2xl:px-3.5 2xl:text-xs ${
                    isFollowing
                      ? "bg-[#5B3EF2] text-white hover:bg-[#4930D5]"
                      : "bg-[#F0EDFF] text-[#5B3EF2] hover:bg-[#E5DFFF]"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>

              </li>
            );
          })}

        </ul>

        {/* Divider */}
        <hr className="my-5 border-[#DFE5EE] 2xl:my-6" />

        {/* Trending Today */}
        <h2 className="mb-4 text-[15px] font-bold text-[#211B49] 2xl:text-base">
          Trending today
        </h2>

        <ul className="flex flex-col gap-4">

          {trending.map((t) => (
            <li key={t.tag} className="min-w-0">

              <Link
                to="/explore"
                className="group block"
              >

                <p className="break-words text-sm font-semibold text-[#211B49] transition-colors group-hover:text-[#5B3EF2]">
                  {t.tag}
                </p>

                <p className="mt-1 text-xs text-[#98A2B3]">
                  {t.posts}
                </p>

              </Link>

            </li>
          ))}

        </ul>

      </div>
    </aside>
  );
}