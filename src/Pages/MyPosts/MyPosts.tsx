
import { useContext } from "react";
import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";

import { AuthContext } from "../../Context/AuthContext";
import Post from "../../Components/Post/Post";
import type { postType } from "../Home/Home";

interface MyPostsResponse {
  success: boolean;
  message: string;
  data: {
    posts: postType[];
  };
}

export default function MyPosts() {
  const auth = useContext(AuthContext);
  const token = auth?.token;
  const userId = auth?.userId;

  function getMyPosts() {
    return axios.get<MyPostsResponse>(
      `https://route-posts.routemisr.com/users/${userId}/posts`,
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
    queryKey: ["myPosts", userId],
    queryFn: getMyPosts,
    enabled: !!token && !!userId,
  });

  const posts = data?.data?.data?.posts ?? [];

  if (!token || !userId) {
    return (
      <p className="py-10 text-center text-[#71809A]">
        Please log in to view your posts.
      </p>
    );
  }

  if (isLoading) {
    return (
      <div className="py-20 text-center text-[#71809A]">
        Loading your posts...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-20 text-center text-red-500">
        Failed to load your posts.
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[692px] space-y-5 font-dm text-[#14213D]">

      {/* Page Header */}
      <div className="rounded-[18px] border border-[#E5E9F2] bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#F0EDFF] p-3 text-[#5B3EF2]">
            <FileText size={22} />
          </div>

          <div>
            <h1 className="text-[22px] font-bold">
              My Posts
            </h1>

            <p className="text-sm text-[#71809A]">
              All posts you've shared
            </p>
          </div>
        </div>
      </div>

      {/* My Posts */}
      {posts.length > 0 ? (
        <div className="space-y-5">
          {posts.map((post) => (
            <Post key={post._id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-[18px] border border-[#E5E9F2] bg-white px-6 py-16 text-center">
          <FileText
            size={38}
            className="mx-auto text-[#5B3EF2]"
          />

          <h2 className="mt-4 text-lg font-bold">
            No Posts Yet
          </h2>

          <p className="mt-2 text-sm text-[#71809A]">
            Your posts will appear here.
          </p>
        </div>
      )}
    </div>
  );
}
