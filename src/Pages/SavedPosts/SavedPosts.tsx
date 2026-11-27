
import { useContext } from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";

import { AuthContext } from "../../Context/AuthContext";
import Post from "../../Components/Post/Post";
import type { postType } from "../Home/Home";

interface SavedPostsResponse {
  success: boolean;
  message: string;
  data: {
    bookmarks: postType[];
  };
}

export default function SavedPosts() {
  const auth = useContext(AuthContext);
  const token = auth?.token;

  function getSavedPosts() {
    return axios.get<SavedPostsResponse>(
      "https://route-posts.routemisr.com/users/bookmarks",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          page: 1,
          limit: 50,
        },
      }
    );
  }

  const { data, isLoading, isError } = useQuery({
    queryKey: ["savedPosts", token],
    queryFn: getSavedPosts,
    enabled: !!token,
  });

  const posts = data?.data?.data?.bookmarks ?? [];

  if (!token) {
    return <p>Please log in to view saved posts.</p>;
  }

  if (isLoading) {
    return (
      <div className="py-20 text-center text-[#71809A]">
        Loading saved posts...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-20 text-center text-red-500">
        Failed to load saved posts.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[692px] space-y-5 font-dm text-[#14213D]">

      {/* Page Header */}
      <div className="rounded-[18px] border border-[#E5E9F2] bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F0EDFF] p-3 text-[#5B3EF2]">
            <Bookmark size={22} />
          </div>

          <div>
            <h1 className="text-[22px] font-bold">
              Saved Posts
            </h1>

            <p className="text-sm text-[#71809A]">
              Posts you've bookmarked
            </p>
          </div>
        </div>
      </div>

      {/* Saved Posts */}
      {posts.length > 0 ? (
        <div className="space-y-5">
          {posts.map((post) => (
            <Post key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-[#E5E9F2] bg-white px-6 py-16 text-center">
          <Bookmark
            size={38}
            className="mx-auto text-[#5B3EF2]"
          />

          <h2 className="mt-4 text-lg font-bold">
            No Saved Posts Yet
          </h2>

          <p className="mt-2 text-sm text-[#71809A]">
            Posts you save will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
