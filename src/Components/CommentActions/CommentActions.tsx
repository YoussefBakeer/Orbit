import { useContext, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  Heart,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  Send,
} from "lucide-react";

import { AuthContext } from "../../Context/AuthContext";

interface Reply {
  _id: string;
  content?: string;
  body?: string;

  commentCreator?: {
    name: string;
    photo?: string;
  };
}

interface RepliesResponse {
  data: {
    replies: Reply[];
  };
}

interface CommentActionsProps {
  postId: string;
  commentId: string;
  initialLikesCount?: number;
  initiallyLiked?: boolean;
}

const API = "https://route-posts.routemisr.com";

export default function CommentActions({
  postId,
  commentId,
  initialLikesCount = 0,
  initiallyLiked = false,
}: CommentActionsProps) {
  const auth = useContext(AuthContext);
  const token = auth?.token;

  const queryClient = useQueryClient();

  // States
  const [isLiked, setIsLiked] =
    useState(initiallyLiked);

  const [likesCount, setLikesCount] =
    useState(initialLikesCount);

  const [showReplyInput, setShowReplyInput] =
    useState(false);

  const [showReplies, setShowReplies] =
    useState(false);

  const [replyText, setReplyText] =
    useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // =====================================
  // LIKE / UNLIKE COMMENT
  // =====================================

  const {
    mutate: toggleLike,
    isPending: isLiking,
  } = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Please log in");
      }

      return axios.put(
        `${API}/posts/${postId}/comments/${commentId}/like`,
        {},
        { headers }
      );
    },

    onSuccess: async () => {
      setIsLiked((previous) => !previous);

      setLikesCount((previous) =>
        isLiked
          ? Math.max(0, previous - 1)
          : previous + 1
      );

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["comments", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["Comment", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["postComments", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["post", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["posts"],
        }),
      ]);
    },

    onError: () => {
      toast.error("Failed to update comment like");
    },
  });

  // =====================================
  // GET REPLIES
  // =====================================

  const {
    data: repliesData,
    isLoading: isRepliesLoading,
    isError: isRepliesError,
    refetch: refetchReplies,
  } = useQuery({
    queryKey: [
      "replies",
      postId,
      commentId,
      token,
    ],

    queryFn: async () => {
      if (!token) {
        throw new Error("Please log in");
      }

      const response =
        await axios.get<RepliesResponse>(
          `${API}/posts/${postId}/comments/${commentId}/replies`,
          { headers }
        );

      return response.data;
    },

    enabled: !!token && showReplies,
  });

  const replies =
    repliesData?.data?.replies ?? [];

  // =====================================
  // CREATE REPLY
  // =====================================

  const {
    mutate: createReply,
    isPending: isReplying,
  } = useMutation({
    mutationFn: async () => {
      if (!token) {
        throw new Error("Please log in");
      }

      return axios.post(
        `${API}/posts/${postId}/comments/${commentId}/replies`,
        {
          content: replyText.trim(),
        },
        { headers }
      );
    },

    onSuccess: async () => {
      toast.success("Reply added successfully!");

      setReplyText("");
      setShowReplyInput(false);
      setShowReplies(true);

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            "replies",
            postId,
            commentId,
          ],
        }),

        queryClient.invalidateQueries({
          queryKey: ["comments", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["Comment", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["postComments", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["post", postId],
        }),

        queryClient.invalidateQueries({
          queryKey: ["posts"],
        }),
      ]);
    },

    onError: (error) => {
      console.error("Create Reply Error:", error);

      toast.error("Failed to add reply");
    },
  });

  return (
    <div className="mt-2.5 w-full min-w-0 font-dm sm:mt-3">

      {/* =====================================
          COMMENT ACTIONS
      ===================================== */}

      <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 text-[11px] font-semibold sm:gap-x-5 sm:text-[12px]">

        {/* Like */}
        <button
          type="button"
          disabled={isLiking || !token}
          onClick={() => toggleLike()}
          aria-pressed={isLiked}
          aria-label={
            isLiked
              ? "Unlike comment"
              : "Like comment"
          }
          className={`flex min-h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 sm:gap-1.5 ${
            isLiked
              ? "text-red-500"
              : "text-[#71809A] hover:text-red-500"
          }`}
        >

          <Heart
            className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
            fill={
              isLiked
                ? "currentColor"
                : "none"
            }
          />

          <span>
            {isLiked ? "Liked" : "Like"}
          </span>

          {likesCount > 0 && (
            <span>{likesCount}</span>
          )}

        </button>

        {/* Reply */}
        <button
          type="button"
          disabled={!token || isReplying}
          onClick={() =>
            setShowReplyInput((previous) => !previous)
          }
          aria-expanded={showReplyInput}
          className="flex min-h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[#71809A] transition-colors hover:text-[#5B3EF2] disabled:opacity-50 sm:gap-1.5"
        >

          <MessageCircle className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />

          <span>Reply</span>

        </button>

        {/* View Replies */}
        <button
          type="button"
          disabled={!token}
          onClick={() =>
            setShowReplies((previous) => !previous)
          }
          aria-expanded={showReplies}
          className="flex min-h-8 shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[#5B3EF2] transition-colors hover:underline disabled:opacity-50"
        >

          {showReplies ? (
            <ChevronUp
              size={14}
              className="shrink-0"
            />
          ) : (
            <ChevronDown
              size={14}
              className="shrink-0"
            />
          )}

          <span>
            {showReplies
              ? "Hide Replies"
              : "View Replies"}
          </span>

        </button>

      </div>

      {/* =====================================
          REPLY INPUT
      ===================================== */}

      {showReplyInput && (
        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (
              !replyText.trim() ||
              isReplying ||
              !token
            ) {
              return;
            }

            createReply();
          }}
          className="mt-3 w-full min-w-0 space-y-2"
        >

          {/* Reply Text */}
          <textarea
            value={replyText}
            onChange={(event) =>
              setReplyText(event.target.value)
            }
            placeholder="Write a reply..."
            aria-label="Write a reply"
            disabled={isReplying || !token}
            rows={2}
            className="block min-h-[65px] w-full min-w-0 resize-none rounded-xl border border-[#E5E9F2] bg-white p-2.5 text-[12px] leading-5 text-[#14213D] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#5B3EF2] disabled:opacity-60 sm:min-h-[75px] sm:p-3 sm:text-[13px]"
          />

          {/* Reply Buttons */}
          <div className="flex w-full flex-wrap items-center justify-end gap-2">

            {/* Cancel */}
            <button
              type="button"
              disabled={isReplying}
              onClick={() => {
                setShowReplyInput(false);
                setReplyText("");
              }}
              className="min-h-9 cursor-pointer rounded-lg px-2.5 py-2 text-[11px] font-semibold text-[#71809A] transition-colors hover:bg-[#E5E9F2] disabled:opacity-50 sm:px-4 sm:text-[12px]"
            >
              Cancel
            </button>

            {/* Submit Reply */}
            <button
              type="submit"
              disabled={
                !replyText.trim() ||
                isReplying ||
                !token
              }
              className="flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#5B3EF2] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[#4830D6] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-[12px]"
            >

              {isReplying ? (
                <>
                  <span className="h-3 w-3 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                  Sending...
                </>
              ) : (
                <>
                  <Send
                    size={13}
                    className="shrink-0"
                  />

                  Reply
                </>
              )}

            </button>

          </div>

        </form>
      )}

      {/* =====================================
          REPLIES LIST
      ===================================== */}

      {showReplies && (
        <div className="mt-3 w-full min-w-0 space-y-2.5 border-l-2 border-[#DFE5EE] pl-2 sm:mt-4 sm:space-y-3 sm:pl-4">

          {/* Loading State */}
          {isRepliesLoading ? (

            <div className="flex items-center gap-2 py-2">

              <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[#DDD6FE] border-t-[#5B3EF2]" />

              <p className="text-[11px] text-[#71809A] sm:text-[12px]">
                Loading replies...
              </p>

            </div>

          ) : isRepliesError ? (

            /* Error State */
            <div className="rounded-lg bg-red-50 p-3">

              <p className="text-[11px] text-red-500 sm:text-[12px]">
                Failed to load replies.
              </p>

              <button
                type="button"
                onClick={() => refetchReplies()}
                className="mt-2 cursor-pointer text-[12px] font-semibold text-[#5B3EF2] hover:underline"
              >
                Try Again
              </button>

            </div>

          ) : replies.length > 0 ? (

            /* Display Replies */
            replies.map((reply) => (
              <div
                key={reply._id}
                className="flex w-full min-w-0 items-start gap-2 rounded-xl bg-white p-2 sm:gap-3 sm:p-3"
              >

                {/* Reply Avatar */}
                <img
                  src={
                    reply.commentCreator?.photo ||
                    "/default-profile.png"
                  }
                  alt={
                    reply.commentCreator?.name ||
                    "User"
                  }
                  onError={(event) => {
                    const defaultPhoto =
                      `${window.location.origin}/default-profile.png`;

                    if (
                      event.currentTarget.src !==
                      defaultPhoto
                    ) {
                      event.currentTarget.src =
                        "/default-profile.png";
                    }
                  }}
                  className="h-6 w-6 shrink-0 rounded-full object-cover sm:h-8 sm:w-8"
                />

                {/* Reply Content */}
                <div className="min-w-0 flex-1">

                  <p className="break-words text-[11px] font-bold text-[#14213D] [overflow-wrap:anywhere] sm:text-[12px]">
                    {reply.commentCreator?.name ??
                      "User"}
                  </p>

                  <p className="mt-1 whitespace-pre-wrap break-words text-[12px] leading-5 text-[#53627A] [overflow-wrap:anywhere] sm:text-[13px]">
                    {reply.content ??
                      reply.body ??
                      ""}
                  </p>

                </div>

              </div>
            ))

          ) : (

            /* Empty State */
            <div className="rounded-xl bg-white p-3 text-center">

              <MessageCircle
                size={20}
                className="mx-auto mb-2 text-[#98A2B3]"
              />

              <p className="text-[11px] text-[#71809A] sm:text-[12px]">
                No replies yet.
              </p>

              <button
                type="button"
                onClick={() =>
                  setShowReplyInput(true)
                }
                className="mt-2 cursor-pointer text-[11px] font-semibold text-[#5B3EF2] hover:underline sm:text-[12px]"
              >
                Be the first to reply
              </button>

            </div>

          )}

        </div>
      )}

    </div>
  );
}