import CommentActions from "../CommentActions/CommentActions";

export interface CommentType {
  _id: string;
  content: string;

  commentCreator: {
    _id: string;
    name: string;
    username: string;
    photo?: string;
  };

  createdAt?: string;

  // Like Data
  likesCount?: number;
  isLiked?: boolean;
}

interface CommentProps {
  comment: CommentType;
  postId: string;
}

export default function Comment({
  comment,
  postId,
}: CommentProps) {
  return (
    <div className="flex w-full min-w-0 items-start gap-2 font-dm sm:gap-3">

      {/* User Avatar */}
      <img
        src={
          comment.commentCreator.photo ||
          "/default-profile.png"
        }
        alt={comment.commentCreator.name}
        onError={(event) => {
          const defaultPhoto =
            `${window.location.origin}/default-profile.png`;

          if (event.currentTarget.src !== defaultPhoto) {
            event.currentTarget.src =
              "/default-profile.png";
          }
        }}
        className="h-8 w-8 shrink-0 rounded-full object-cover sm:h-10 sm:w-10"
      />

      {/* Comment Content */}
      <div className="min-w-0 flex-1 rounded-[12px] bg-[#F6F7FB] p-3 sm:rounded-[14px] sm:p-4">

        {/* Comment Header */}
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1">

          {/* User Name */}
          <h4 className="min-w-0 break-words text-[12px] font-bold text-[#14213D] [overflow-wrap:anywhere] sm:text-[13px]">
            {comment.commentCreator.name}
          </h4>

          {/* Comment Date */}
          {comment.createdAt && (
            <span className="shrink-0 whitespace-nowrap text-[10px] text-[#8A96A8] sm:text-[11px]">

              {new Date(
                comment.createdAt
              ).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}

            </span>
          )}

        </div>

        {/* Comment Text */}
        <p className="mt-1.5 whitespace-pre-wrap break-words text-[12px] leading-5 text-[#53627A] [overflow-wrap:anywhere] sm:mt-2 sm:text-[13px] sm:leading-6">
          {comment.content}
        </p>

        {/* Comment Actions */}
        <div className="w-full min-w-0">

          <CommentActions
            postId={postId}
            commentId={comment._id}
            initialLikesCount={comment.likesCount ?? 0}
            initiallyLiked={comment.isLiked ?? false}
          />

        </div>

      </div>

    </div>
  );
}