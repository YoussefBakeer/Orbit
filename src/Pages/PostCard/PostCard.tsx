import axios from "axios";
import { useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { TailSpin } from "react-loader-spinner";

import {
  ArrowLeft,
  FileQuestion,
  AlertCircle,
} from "lucide-react";

import { AuthContext } from "../../Context/AuthContext";
import Post from "../../Components/Post/Post";

import type { postType } from "../Home/Home";
import type { CommentType } from "../../Components/Comment/Comment";

export default function PostCard() {
  const { id } = useParams<{ id: string }>();

  const token = useContext(AuthContext)?.token;

  // =====================================
  // GET POST BY ID
  // =====================================

  async function getPostById(): Promise<postType> {
    const response = await axios.get(
      `https://route-posts.routemisr.com/posts/${id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data.post;
  }

  // =====================================
  // GET POST COMMENTS
  // =====================================

  async function getPostComment(): Promise<CommentType[]> {
    const response = await axios.get(
      `https://route-posts.routemisr.com/posts/${id}/comments`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    return response.data.data.comments;
  }

  // =====================================
  // RETRY HANDLER
  // =====================================

  function handleRetry(
    failureCount: number,
    error: Error
  ) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;

      if (
        status === 404 ||
        status === 401 ||
        status === 403
      ) {
        return false;
      }
    }

    return failureCount < 2;
  }

  // =====================================
  // POST QUERY
  // =====================================

  const {
    data: post,
    isLoading,
    isError,
    error,
    refetch: refetchPost,
  } = useQuery<postType>({
    queryKey: ["post", id, token],

    queryFn: getPostById,

    enabled: !!id && !!token,

    gcTime: 1000 * 60,

    retry: handleRetry,
  });

  // =====================================
  // COMMENTS QUERY
  // =====================================

  const {
    data: postComment,
    isLoading: commentLoading,
    isError: commentIsError,
    refetch: refetchComments,
  } = useQuery<CommentType[]>({
    queryKey: ["Comment", id, token],

    queryFn: getPostComment,

    enabled: !!id && !!token && !!post && !isError,

    retry: handleRetry,
  });

  // =====================================
  // CHECK IF POST NOT FOUND
  // =====================================

  const isPostNotFound =
    axios.isAxiosError(error) &&
    error.response?.status === 404;

  // =====================================
  // INVALID ID
  // =====================================

  if (!id) {
    return (
      <div className="p-6 text-center font-dm text-red-500">
        Invalid post ID.
      </div>
    );
  }

  // =====================================
  // MISSING TOKEN
  // =====================================

  if (!token) {
    return (
      <div className="p-6 text-center font-dm text-[#14213D]">
        Please log in to view this post.
      </div>
    );
  }

  // =====================================
  // POST LOADING
  // =====================================

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] w-full items-center justify-center">

        <TailSpin
          visible={true}
          height="50"
          width="50"
          color="#5B3EF2"
          ariaLabel="loading"
        />

      </div>
    );
  }

  // =====================================
  // POST NOT FOUND
  // =====================================

  if (isPostNotFound) {
    return (
      <div className="mx-auto w-full max-w-[692px] py-4 font-dm sm:py-6">

        <div className="rounded-[20px] border border-[#E5E9F2] bg-white px-5 py-12 text-center shadow-sm sm:px-8 sm:py-16">

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F0EDFF] text-[#5B3EF2]">

            <FileQuestion size={36} />

          </div>

          <h2 className="mt-6 text-xl font-bold text-[#14213D] sm:text-2xl">
            Post Not Found
          </h2>

          <p className="mx-auto mt-3 max-w-[350px] text-sm leading-6 text-[#71809A]">
            This post may have been deleted or is no
            longer available.
          </p>

          <Link
            to="/Home"
            replace
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#5B3EF2] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4930D4]"
          >
            <ArrowLeft size={17} />

            Back to Feed

          </Link>

        </div>

      </div>
    );
  }

  // =====================================
  // POST ERROR
  // =====================================

  if (isError || !post) {
    return (
      <div className="mx-auto w-full max-w-[692px] py-4 font-dm">

        <div className="rounded-[20px] border border-[#E5E9F2] bg-white p-8 text-center shadow-sm">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-500">

            <AlertCircle size={30} />

          </div>

          <h2 className="mt-5 text-xl font-bold text-[#14213D]">
            Something Went Wrong
          </h2>

          <p className="mt-2 text-sm text-[#71809A]">
            Failed to load this post. Please try again.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">

            <Link
              to="/Home"
              className="rounded-xl border border-[#E5E9F2] px-5 py-3 text-sm font-semibold text-[#14213D]"
            >
              Back to Feed
            </Link>

            <button
              type="button"
              onClick={() => refetchPost()}
              className="cursor-pointer rounded-xl bg-[#5B3EF2] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4930D4]"
            >
              Try Again
            </button>

          </div>

        </div>

      </div>
    );
  }

  // =====================================
  // DISPLAY POST
  // =====================================

  return (
    <div className="mx-auto w-full min-w-0 max-w-[692px] space-y-4 py-2 font-dm sm:space-y-5 sm:py-6">

      {/* Back To Feed */}
      <Link
        to="/Home"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#5B3EF2] transition hover:text-[#4930D4]"
      >

        <ArrowLeft size={18} />

        Back to Feed

      </Link>

      {/* Post */}
      <Post
        post={post}
        allComment={postComment}
      />

      {/* Comments Loading */}
      {commentLoading && (
        <div className="flex items-center justify-center gap-3 rounded-[18px] border border-[#E5E9F2] bg-white p-5">

          <TailSpin
            visible={true}
            height="22"
            width="22"
            color="#5B3EF2"
            ariaLabel="loading-comments"
          />

          <span className="text-sm text-[#71809A]">
            Loading comments...
          </span>

        </div>
      )}

      {/* Comments Error */}
      {commentIsError && (
        <div className="rounded-[18px] border border-[#E5E9F2] bg-white p-5 text-center">

          <p className="text-sm font-semibold text-red-500">
            Failed to load comments.
          </p>

          <button
            type="button"
            onClick={() => refetchComments()}
            className="mt-3 cursor-pointer rounded-lg bg-[#F0EDFF] px-4 py-2 text-sm font-semibold text-[#5B3EF2]"
          >
            Try Again
          </button>

        </div>
      )}

    </div>
  );
}