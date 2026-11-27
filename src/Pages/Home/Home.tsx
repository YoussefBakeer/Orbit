import axios from "axios";
import { useContext } from "react";
import { AuthContext } from "../../Context/AuthContext";
import { useQuery } from "@tanstack/react-query";
import { TailSpin } from "react-loader-spinner";
import { FileText, AlertCircle } from "lucide-react";

import Post from "../../Components/Post/Post";
import CreatePost from "../../Components/CreatePost/CreatePost";

export interface postType {
  _id: string;
  body: string;
  privacy: string;
  user: User;
  sharedPost: any;
  likes: any[];
  createdAt: string;
  commentsCount: number;
  topComment: TopComment | null;
  sharesCount: number;
  likesCount: number;
  isShare: boolean;
  id: string;
  bookmarked: boolean;
  image?: string;
}

export interface User {
  _id: string;
  name: string;
  username: string;
  photo?: string;
}

export interface CommentCreator {
  _id: string;
  name: string;
  username: string;
  photo?: string;
}

export interface TopComment {
  _id: string;
  content: string;
  commentCreator: CommentCreator;
}

export default function Home() {
  const token = useContext(AuthContext)?.token;

  // Get All Posts
  function getPosts(): Promise<postType[]> {
    return axios
      .get("https://route-posts.routemisr.com/posts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => response.data.data.posts);
  }

  // Posts Query
  const {
    data: posts,
    isError,
    isLoading,
    refetch,
  } = useQuery<postType[]>({
    queryKey: ["posts", token],
    queryFn: getPosts,
    enabled: !!token,
  });

  // Missing Token
  if (!token) {
    return (
      <div className="mx-auto w-full max-w-[692px] rounded-[18px] border border-[#E5E9F2] bg-white p-6 text-center font-dm text-[#14213D]">
        Please log in to view posts.
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-[692px] flex-col items-center gap-3 font-dm text-[#14213D] sm:gap-4 lg:gap-5">

      {/* Create Post */}
      <div className="w-full min-w-0">
        <CreatePost />
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex min-h-[300px] w-full items-center justify-center">

          <TailSpin
            visible={true}
            height="45"
            width="45"
            color="#5B3EF2"
            ariaLabel="loading-posts"
          />

        </div>

      ) : isError ? (

        /* Error State */
        <div className="w-full rounded-[18px] border border-[#E5E9F2] bg-white px-4 py-10 text-center sm:px-6">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <AlertCircle size={26} />
          </div>

          <h2 className="mt-4 text-lg font-bold">
            Failed to load posts
          </h2>

          <p className="mt-2 text-sm text-[#71809A]">
            Something went wrong. Please try again.
          </p>

          <button
            type="button"
            onClick={() => refetch()}
            className="mt-5 cursor-pointer rounded-xl bg-[#5B3EF2] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4930D4]"
          >
            Try Again
          </button>

        </div>

      ) : posts && posts.length > 0 ? (

        /* Display Posts */
        <div className="flex w-full min-w-0 flex-col items-center gap-3 sm:gap-4 lg:gap-5">

          {posts.map((post) => (
            <Post
              key={post._id}
              post={post}
            />
          ))}

        </div>

      ) : (

        /* Empty State */
        <div className="w-full rounded-[18px] border border-[#E5E9F2] bg-white px-4 py-12 text-center sm:px-6">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0EDFF] text-[#5B3EF2]">
            <FileText size={28} />
          </div>

          <h2 className="mt-4 text-lg font-bold">
            No posts yet
          </h2>

          <p className="mt-2 text-sm text-[#71809A]">
            Be the first to share something!
          </p>

        </div>

      )}

    </div>
  );
}