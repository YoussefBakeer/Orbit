import { useContext, useState, type FormEvent } from "react";

import axios from "axios";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { Send } from "lucide-react";

import toast from "react-hot-toast";
import { AuthContext } from "../../Context/AuthContext";

interface CreateCommentProps {
  postId: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      _id: string;
      name: string;
      photo?: string;
    };
  };
}

export default function CreateComment({
  postId,
}: CreateCommentProps) {
  const [content, setContent] = useState("");

  const token = useContext(AuthContext)?.token;

  const queryClient = useQueryClient();

  // =====================================
  // GET PROFILE DATA
  // =====================================

  function getMyProfile() {
    return axios.get<ProfileResponse>(
      "https://route-posts.routemisr.com/users/profile-data",
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  const { data: profileData } = useQuery({
    queryKey: ["profile", token],
    queryFn: getMyProfile,
    enabled: !!token,
  });

  const profileUser = profileData?.data?.data?.user;

  // =====================================
  // CREATE COMMENT API
  // =====================================

  function createComment() {
    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    return axios.post(
      `https://route-posts.routemisr.com/posts/${postId}/comments`,
      {
        content: content.trim(),
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // =====================================
  // CREATE COMMENT MUTATION
  // =====================================

  const { mutate, isPending } = useMutation({
    mutationFn: createComment,

    onSuccess: async () => {
      toast.success("Comment added successfully!");

      setContent("");

      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["Comment", postId, token],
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

        queryClient.invalidateQueries({
          queryKey: ["myPosts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["savedPosts"],
        }),
      ]);
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Failed to add comment"
        );
      } else {
        toast.error("Failed to add comment");
      }
    },
  });

  // =====================================
  // HANDLE SUBMIT
  // =====================================

  function handleSubmit(
    e: FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (!content.trim() || isPending || !token) {
      return;
    }

    mutate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 w-full min-w-0 font-dm sm:mt-5"
    >

      <div className="flex w-full min-w-0 items-start gap-2 sm:gap-3">

        {/* User Avatar */}
        <img
          src={
            profileUser?.photo ||
            "/default-profile.png"
          }
          alt={profileUser?.name || "User"}
          onError={(event) => {
            const defaultPhoto =
              `${window.location.origin}/default-profile.png`;

            if (
              event.currentTarget.src !== defaultPhoto
            ) {
              event.currentTarget.src =
                "/default-profile.png";
            }
          }}
          className="h-8 w-8 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
        />

        {/* Comment Form */}
        <div className="min-w-0 flex-1">

          {/* Comment Input */}
          <textarea
            value={content}
            onChange={(e) =>
              setContent(e.target.value)
            }
            placeholder="Write a comment..."
            aria-label="Write a comment"
            disabled={isPending || !token}
            rows={2}
            className="block min-h-[70px] w-full min-w-0 resize-none rounded-xl border border-[#E5E9F2] bg-[#F8F9FC] p-2.5 text-[12px] leading-5 text-[#14213D] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#5B3EF2] disabled:opacity-60 sm:min-h-[80px] sm:p-3 sm:text-[13px]"
          />

          {/* Submit Button */}
          <div className="mt-2 flex w-full justify-end">

            <button
              type="submit"
              disabled={
                !content.trim() ||
                isPending ||
                !token
              }
              className="flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#5B3EF2] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#4830D6] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-[13px]"
            >

              {isPending ? (
                <>
                  <span className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                  Posting...
                </>
              ) : (
                <>
                  <Send
                    size={15}
                    className="shrink-0"
                  />

                  <span className="sm:hidden">
                    Post
                  </span>

                  <span className="hidden sm:inline">
                    Post Comment
                  </span>
                </>
              )}

            </button>

          </div>

        </div>

      </div>

    </form>
  );
}