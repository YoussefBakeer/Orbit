import { useContext, useState } from "react";
import type { Key } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { Button, Dropdown, Label } from "@heroui/react";

import {
  Ellipsis,
  Pencil,
  Trash2,
  Bookmark,
  Heart,
} from "lucide-react";

import { VscCommentCompact } from "react-icons/vsc";
import { RiShareForwardLine } from "react-icons/ri";

import axios from "axios";
import toast from "react-hot-toast";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { AuthContext } from "../../Context/AuthContext";
import type { postType } from "../../Pages/Home/Home";

import Comment from "../Comment/Comment";
import type { CommentType } from "../Comment/Comment";
import CreateComment from "../Comment/CreateComment";
import EditPost from "../EditPost/EditPost";

interface PostProps {
  post: postType;
  allComment?: CommentType[];
}

interface UserIdItem {
  _id?: string;
  id?: string;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      bookmarks: Array<string | UserIdItem>;
      bookmarksCount: number;
    };
  };
}

type PostWithLikes = postType & {
  likes?: Array<string | UserIdItem>;
  isLiked?: boolean;
};

export default function Post({ post, allComment }: PostProps) {
  const postUrl = `/post/${post._id}`;

  const auth = useContext(AuthContext);
  const token = auth?.token;
  const userId = auth?.userId;

  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();

  const [isEditOpen, setIsEditOpen] = useState(false);

  // Check Post Ownership
  const isMyPost =
    Boolean(userId) && userId === post.user._id;

  // =====================================
  // GET USER BOOKMARKS
  // =====================================

  const { data: profileData } = useQuery({
    queryKey: ["post-bookmarks", token],

    queryFn: async () => {
      if (!token) {
        throw new Error("Authentication token is missing");
      }

      const response = await axios.get<ProfileResponse>(
        "https://route-posts.routemisr.com/users/profile-data",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      return response.data;
    },

    enabled: !!token,
  });

  // Check If Post Is Saved
  const bookmarks =
    profileData?.data?.user?.bookmarks ?? [];

  const isSaved = bookmarks.some((bookmark) => {
    const bookmarkId =
      typeof bookmark === "string"
        ? bookmark
        : bookmark._id ?? bookmark.id;

    return bookmarkId === post._id;
  });

  // Check If Current User Liked The Post
  const postWithLikes = post as PostWithLikes;

  const isLiked =
    typeof postWithLikes.isLiked === "boolean"
      ? postWithLikes.isLiked
      : Boolean(
          userId &&
            postWithLikes.likes?.some((like) => {
              const likeUserId =
                typeof like === "string"
                  ? like
                  : like._id ?? like.id;

              return likeUserId === userId;
            })
        );

  // =====================================
  // LIKE / UNLIKE POST API
  // =====================================

  function handleLikePost() {
    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    return axios.put(
      `https://route-posts.routemisr.com/posts/${post._id}/like`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // Like Mutation
  const {
    mutate: likePost,
    isPending: isLiking,
  } = useMutation({
    mutationFn: handleLikePost,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["myPosts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["savedPosts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["post", post._id],
      });

      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
    },

    onError: (error) => {
      console.error("Like Post Error:", error);

      toast.error("Failed to update like");
    },
  });

  // =====================================
  // DELETE POST API
  // =====================================

  function handleDeletePost() {
    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    return axios.delete(
      `https://route-posts.routemisr.com/posts/${post._id}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // Delete Mutation
  const {
    mutate: deletePost,
    isPending: isDeleting,
  } = useMutation({
    mutationFn: handleDeletePost,

    onSuccess: async () => {
      toast.success("Post deleted successfully!");

      // Redirect From Post Details
      if (location.pathname === postUrl) {
        navigate("/Home", { replace: true });
      }

      // Update Related Queries
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["posts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["myPosts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["profile"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["savedPosts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["post-bookmarks"],
        }),
      ]);

      // Remove Deleted Post From Cache
      queryClient.removeQueries({
        queryKey: ["post", post._id],
        type: "inactive",
      });
    },

    onError: (error) => {
      console.error("Delete Post Error:", error);

      toast.error("Failed to delete post");
    },
  });

  // =====================================
  // SAVE / UNSAVE POST API
  // =====================================

  function handleSavePost() {
    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    return axios.put(
      `https://route-posts.routemisr.com/posts/${post._id}/bookmark`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // Save Mutation
  const {
    mutate: savePost,
    isPending: isSaving,
  } = useMutation({
    mutationFn: handleSavePost,

    onSuccess: () => {
      toast.success(
        isSaved
          ? "Post removed from saved posts!"
          : "Post saved successfully!"
      );

      queryClient.invalidateQueries({
        queryKey: ["post-bookmarks"],
      });

      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });

      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["savedPosts"],
      });
    },

    onError: (error) => {
      console.error("Save Post Error:", error);

      toast.error("Failed to update bookmark");
    },
  });

  // =====================================
  // DROPDOWN ACTIONS
  // =====================================

  function handleDropdownAction(key: Key) {
    if (key === "save") {
      if (isSaving || !token) return;

      savePost();
    }

    if (key === "edit" && isMyPost) {
      setIsEditOpen(true);
    }

    if (key === "delete" && isMyPost) {
      if (isDeleting) return;

      deletePost();
    }
  }

  // =====================================
  // RESPONSIVE ACTION BUTTON STYLE
  // =====================================

  const actionButtonClass =
    "flex min-h-[48px] min-w-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-semibold transition-colors hover:bg-[#F6F7FB] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-row sm:gap-2 sm:text-[13px]";

  return (
    <article className="flex w-full min-w-0 max-w-[692px] flex-col rounded-[16px] border border-[#E5E9F2] bg-white p-3 font-dm text-[#14213D] sm:rounded-[18px] sm:p-5 md:px-7 md:py-6">

      {/* =====================================
          POST HEADER
      ===================================== */}

      <div className="flex min-w-0 items-start justify-between gap-2 sm:items-center sm:gap-3">

        <Link
          to={postUrl}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-inherit no-underline sm:gap-3"
        >

          {/* User Photo */}
          <img
            src={
              post.user.photo ||
              "/default-profile.png"
            }
            alt={post.user.name}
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
            className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
          />

          {/* User Information */}
          <div className="min-w-0 flex-1">

            <h3 className="truncate text-[14px] font-bold sm:text-[15px]">
              {post.user.name}
            </h3>

            <div className="mt-1 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] leading-4 text-[#71809A] sm:text-[12px]">

              <span className="max-w-full break-all">
                @{post.user.username}
              </span>

              <span>·</span>

              <span className="whitespace-nowrap">
                {new Date(
                  post.createdAt
                ).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>

              <span>·</span>

              <span className="capitalize">
                {post.privacy || "Public"}
              </span>

            </div>

          </div>

        </Link>

        {/* Post Dropdown */}
        <Dropdown>

          <Button
            isIconOnly
            variant="ghost"
            aria-label="Post actions"
            className="h-9 w-9 shrink-0 rounded-full sm:h-10 sm:w-10"
          >
            <Ellipsis className="h-5 w-5" />
          </Button>

          <Dropdown.Popover>

            <Dropdown.Menu
              onAction={handleDropdownAction}
            >

              {/* Save / Unsave */}
              <Dropdown.Item
                id="save"
                textValue={
                  isSaved ? "Unsave Post" : "Save Post"
                }
                isDisabled={isSaving || !token}
              >
                <Bookmark
                  className="h-4 w-4 shrink-0"
                  fill={
                    isSaved ? "currentColor" : "none"
                  }
                />

                <Label>
                  {isSaving
                    ? "Updating..."
                    : isSaved
                      ? "Unsave Post"
                      : "Save Post"}
                </Label>

              </Dropdown.Item>

              {/* Edit Post - Owner Only */}
              {isMyPost && (
                <Dropdown.Item
                  id="edit"
                  textValue="Edit Post"
                >
                  <Pencil className="h-4 w-4 shrink-0" />

                  <Label>Edit Post</Label>

                </Dropdown.Item>
              )}

              {/* Delete Post - Owner Only */}
              {isMyPost && (
                <Dropdown.Item
                  id="delete"
                  textValue="Delete Post"
                  variant="danger"
                  isDisabled={isDeleting}
                >
                  <Trash2 className="h-4 w-4 shrink-0" />

                  <Label>
                    {isDeleting
                      ? "Deleting..."
                      : "Delete Post"}
                  </Label>

                </Dropdown.Item>
              )}

            </Dropdown.Menu>

          </Dropdown.Popover>

        </Dropdown>

      </div>

      {/* =====================================
          POST CONTENT
      ===================================== */}

      <Link
        to={postUrl}
        className="block w-full min-w-0 text-inherit no-underline"
      >

        <div className="mt-3 w-full min-w-0 text-[13px] leading-6 sm:mt-4 sm:text-[14px]">

          {/* Post Body */}
          {post.body && (
            <div className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
              {post.body}
            </div>
          )}

          {/* Post Image */}
          {post.image && (
            <div className="mt-3 w-full min-w-0 overflow-hidden rounded-xl bg-[#F6F7FB] sm:mt-5">

              <img
                src={post.image}
                alt="Post media"
                loading="lazy"
                className="h-auto max-h-[500px] w-full object-contain sm:max-h-[650px]"
              />

            </div>
          )}

        </div>

      </Link>

      {/* =====================================
          ENGAGEMENT
      ===================================== */}

      <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-2 text-[11px] text-[#71809A] sm:text-[12px]">

        <span>
          {post.likesCount} likes
        </span>

        <span>
          {post.commentsCount} comments
        </span>

      </div>

      {/* =====================================
          RESPONSIVE POST ACTIONS
      ===================================== */}

      <div className="mt-3 grid w-full min-w-0 grid-cols-4 gap-1 border-t border-[#F0F2F7] pt-2 sm:gap-2 sm:pt-3">

        {/* Like / Unlike */}
        <button
          type="button"
          disabled={isLiking || !token}
          onClick={() => likePost()}
          aria-pressed={isLiked}
          aria-label={isLiked ? "Unlike post" : "Like post"}
          className={`${actionButtonClass} ${
            isLiked
              ? "text-red-500 hover:bg-red-50"
              : "text-[#14213D] hover:text-red-500"
          }`}
        >

          <Heart
            className="h-5 w-5 shrink-0 sm:h-[18px] sm:w-[18px]"
            fill={isLiked ? "currentColor" : "none"}
          />

          <span className="max-w-full truncate">
            {isLiking
              ? "Wait..."
              : isLiked
                ? "Liked"
                : "Like"}
          </span>

        </button>

        {/* Comment */}
        <button
          type="button"
          aria-label="View comments"
          onClick={() =>
            navigate(`${postUrl}#comments`)
          }
          className={`${actionButtonClass} hover:text-[#5B3EF2]`}
        >

          <VscCommentCompact className="h-5 w-5 shrink-0 sm:h-[18px] sm:w-[18px]" />

          <span className="max-w-full truncate">
            Comment
          </span>

        </button>

        {/* Share */}
        <button
          type="button"
          aria-label="Share post"
          className={`${actionButtonClass} hover:text-[#5B3EF2]`}
        >

          <RiShareForwardLine className="h-5 w-5 shrink-0 sm:h-[18px] sm:w-[18px]" />

          <span className="max-w-full truncate">
            Share
          </span>

        </button>

        {/* Save */}
        <button
          type="button"
          disabled={isSaving || !token}
          onClick={() => savePost()}
          aria-pressed={isSaved}
          aria-label={
            isSaved ? "Unsave post" : "Save post"
          }
          className={`${actionButtonClass} ${
            isSaved
              ? "text-[#5B3EF2] hover:bg-[#F0EDFF]"
              : "text-[#14213D] hover:text-[#5B3EF2]"
          }`}
        >

          <Bookmark
            className="h-5 w-5 shrink-0 sm:h-[18px] sm:w-[18px]"
            fill={isSaved ? "currentColor" : "none"}
          />

          <span className="max-w-full truncate">
            {isSaving
              ? "Wait..."
              : isSaved
                ? "Saved"
                : "Save"}
          </span>

        </button>

      </div>

      {/* =====================================
          COMMENTS SECTION
      ===================================== */}

      <div
        id={
          location.pathname === postUrl
            ? "comments"
            : `comments-${post._id}`
        }
        className="mt-3 w-full min-w-0 scroll-mt-[100px] border-t border-[#F0F2F7] pt-3 sm:mt-5 sm:pt-4"
      >

        {allComment !== undefined ? (

          <div className="w-full min-w-0 space-y-3 sm:space-y-4">

            <h3 className="text-[14px] font-bold sm:text-[15px]">
              Comments ({allComment.length})
            </h3>

            {allComment.map((comment) => (
              <Comment
                key={comment._id}
                comment={comment}
                postId={post._id}
              />
            ))}

          </div>

        ) : (

          <>

            {post.topComment?.commentCreator && (
              <>

                <Link
                  to={`${postUrl}#comments`}
                  className="mb-3 ml-auto block w-fit max-w-full text-[11px] font-semibold text-[#5B3EF2] hover:underline sm:text-[12px]"
                >
                  View all comments
                </Link>

                <Comment
                  comment={post.topComment}
                  postId={post._id}
                />

              </>
            )}

          </>

        )}

        {/* Create Comment */}
        <div className="w-full min-w-0">
          <CreateComment postId={post._id} />
        </div>

      </div>

      {/* Edit Post Modal */}
      {isMyPost && (
        <EditPost
          post={post}
          isOpen={isEditOpen}
          onOpenChange={setIsEditOpen}
        />
      )}

    </article>
  );
}