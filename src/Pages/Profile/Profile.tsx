import {
  Pencil,
  CalendarDays,
  Grid2X2,
  UserRound,
  Mail,
  Camera,
  ImagePlus,
  Trash2,
  ContactRound,
} from "lucide-react";

import Post from "../../Components/Post/Post";
import AvatarPicker from "../../Components/AvatarPicker/AvatarPicker";

import type { postType } from "../Home/Home";

import axios from "axios";
import { useContext, useRef, useState } from "react";
import { AuthContext } from "../../Context/AuthContext";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";

interface ProfileUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  photo: string;
  cover: string;
  createdAt: string;
  followersCount: number;
  followingCount: number;
  bookmarksCount: number;
}

interface ProfileResponse {
  success: boolean;
  message: string;
  data: {
    user: ProfileUser;
  };
}

interface MyPostsResponse {
  success: boolean;
  message: string;
  data: {
    posts: postType[];
  };
  meta?: {
    pagination?: {
      total?: number;
    };
  };
}

export default function Profile() {
  const auth = useContext(AuthContext);
  const token = auth?.token;

  const queryClient = useQueryClient();

  // Refs
  const photoInput = useRef<HTMLInputElement>(null);

  // States
  const [isPhotoMenuOpen, setIsPhotoMenuOpen] =
    useState(false);

  const [isResettingPhoto, setIsResettingPhoto] =
    useState(false);

  const [isAvatarPickerOpen, setIsAvatarPickerOpen] =
    useState(false);

  const [isAvatarSaving, setIsAvatarSaving] =
    useState(false);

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

  // =====================================
  // GET MY POSTS
  // =====================================

  function getMyPosts() {
    return axios.get<MyPostsResponse>(
      "https://route-posts.routemisr.com/posts/feed",
      {
        params: {
          only: "me",
        },

        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // =====================================
  // UPLOAD PROFILE PHOTO
  // =====================================

  function uploadProfilePhoto(photo: File) {
    const formData = new FormData();

    formData.append("photo", photo);

    return axios.put(
      "https://route-posts.routemisr.com/users/upload-photo",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // Profile Query
  const {
    data,
    isLoading,
    isError,
    refetch: refetchProfile,
  } = useQuery({
    queryKey: ["profile", token],
    queryFn: getMyProfile,
    enabled: !!token,
  });

  // My Posts Query
  const {
    data: myPostsData,
    isLoading: isPostsLoading,
    isError: isPostsError,
    refetch: refetchPosts,
  } = useQuery({
    queryKey: ["myPosts", token],
    queryFn: getMyPosts,
    enabled: !!token,
  });

  // =====================================
  // UPLOAD PHOTO MUTATION
  // =====================================

  const {
    mutate: changePhoto,
    mutateAsync: changePhotoAsync,
    isPending: isPhotoUploading,
  } = useMutation({
    mutationFn: uploadProfilePhoto,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["profile", token],
        }),

        queryClient.invalidateQueries({
          queryKey: ["myPosts", token],
        }),

        queryClient.invalidateQueries({
          queryKey: ["posts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["savedPosts"],
        }),

        queryClient.invalidateQueries({
          queryKey: ["post"],
        }),
      ]);
    },

    onError: (error) => {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Failed to update profile photo"
        );
      } else {
        toast.error("Something went wrong");
      }
    },
  });

  // Photo Loading State
  const isPhotoBusy =
    isPhotoUploading ||
    isResettingPhoto ||
    isAvatarSaving;

  // =====================================
  // HANDLE PHOTO CHANGE
  // =====================================

  function handlePhotoChange() {
    const file = photoInput.current?.files?.[0];

    if (!file || !token || isPhotoBusy) return;

    if (photoInput.current) {
      photoInput.current.value = "";
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      return;
    }

    setIsPhotoMenuOpen(false);

    changePhoto(file, {
      onSuccess: () => {
        toast.success(
          "Profile photo updated successfully!"
        );
      },
    });
  }

  // =====================================
  // CONVERT LOCAL IMAGE TO FILE
  // =====================================

  async function getImageFile(imagePath: string) {
    const response = await fetch(imagePath);

    if (!response.ok) {
      throw new Error("Image not found");
    }

    const blob = await response.blob();

    if (!blob.type.startsWith("image/")) {
      throw new Error("Invalid image");
    }

    const fileName =
      imagePath.split("/").pop() || "avatar.png";

    return new File([blob], fileName, {
      type: blob.type,
    });
  }

  // =====================================
  // RESET PROFILE PHOTO
  // =====================================

  async function resetProfilePhoto() {
    if (!token || isPhotoBusy) return;

    setIsPhotoMenuOpen(false);
    setIsResettingPhoto(true);

    try {
      const file = await getImageFile(
        "/default-profile.png"
      );

      await changePhotoAsync(file);

      toast.success(
        "Default profile photo restored!"
      );
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        toast.error("Failed to reset profile photo");
      }
    } finally {
      setIsResettingPhoto(false);
    }
  }

  // =====================================
  // SELECT AVATAR
  // =====================================

  async function handleSelectAvatar(avatar: string) {
    if (!token || isPhotoBusy) return;

    setIsAvatarSaving(true);

    try {
      const file = await getImageFile(avatar);

      await changePhotoAsync(file);

      setIsAvatarPickerOpen(false);

      toast.success("Avatar updated successfully!");
    } catch (error) {
      if (!axios.isAxiosError(error)) {
        toast.error("Failed to update avatar");
      }
    } finally {
      setIsAvatarSaving(false);
    }
  }

  // Extract Profile Data
  const profileUser = data?.data?.data?.user;

  // Extract Posts
  const posts =
    myPostsData?.data?.data?.posts || [];

  // Posts Count
  const postsCount =
    myPostsData?.data?.meta?.pagination?.total ??
    posts.length;

  // =====================================
  // AUTHENTICATION STATE
  // =====================================

  if (!token) {
    return (
      <div className="mx-auto w-full max-w-[692px] rounded-2xl border border-[#E5E9F2] bg-white p-5 text-center text-sm text-[#14213D] sm:p-8">
        Please log in to view your profile.
      </div>
    );
  }

  // =====================================
  // LOADING STATE
  // =====================================

  if (isLoading) {
    return (
      <div className="flex min-h-[300px] w-full items-center justify-center sm:min-h-[400px]">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E5E9F2] border-t-[#5B3EF2] sm:h-12 sm:w-12" />
      </div>
    );
  }

  // =====================================
  // ERROR STATE
  // =====================================

  if (isError || !profileUser) {
    return (
      <div className="mx-auto w-full max-w-[692px] rounded-2xl border border-[#E5E9F2] bg-white p-6 text-center sm:p-8">

        <h2 className="text-base font-bold text-red-500 sm:text-lg">
          Failed to load profile data.
        </h2>

        <p className="mt-2 text-sm text-[#71809A]">
          Something went wrong. Please try again.
        </p>

        <button
          type="button"
          onClick={() => refetchProfile()}
          className="mt-5 cursor-pointer rounded-xl bg-[#5B3EF2] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4930D4]"
        >
          Try Again
        </button>

      </div>
    );
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-[692px] space-y-4 font-dm text-[#14213D] sm:space-y-6">

      {/* =====================================
          PROFILE CARD
      ===================================== */}

      <section className="w-full min-w-0 rounded-[16px] border border-[#E5E9F2] bg-white shadow-sm sm:rounded-[20px]">

        {/* Cover Image */}
        <div className="relative h-[135px] w-full overflow-hidden rounded-t-[16px] bg-gradient-to-r from-[#14213D] via-[#283C68] to-[#5B3EF2] sm:h-[200px] sm:rounded-t-[20px] lg:h-[220px]">

          {/* Decorative Background */}
          <div className="absolute -right-10 -top-24 h-56 w-56 rounded-full border-[35px] border-white/10 sm:h-72 sm:w-72 sm:border-[50px]" />

          <div className="absolute -bottom-24 left-[20%] h-40 w-40 rounded-full bg-white/5 blur-2xl sm:h-52 sm:w-52" />

          {profileUser.cover && (
            <img
              key={profileUser.cover}
              src={profileUser.cover}
              alt="Profile cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

        </div>

        {/* =====================================
            PROFILE INFORMATION
        ===================================== */}

        <div className="min-w-0 px-3.5 pb-5 sm:px-6 sm:pb-6 lg:px-7">

          {/* Avatar & Edit Button */}
          <div className="relative -mt-10 flex min-w-0 items-end justify-between gap-2 sm:-mt-14 sm:gap-3">

            {/* Profile Avatar */}
            <div className="relative z-20 shrink-0">

              <img
                src={
                  profileUser.photo ||
                  "/default-profile.png"
                }
                alt={profileUser.name}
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
                className={`h-20 w-20 rounded-full border-4 border-white bg-white object-cover shadow-md transition-opacity sm:h-28 sm:w-28 ${
                  isPhotoBusy ? "opacity-50" : ""
                }`}
              />

              {/* Hidden Photo Input */}
              <input
                type="file"
                accept="image/*"
                ref={photoInput}
                onChange={handlePhotoChange}
                disabled={isPhotoBusy}
                className="hidden"
              />

              {/* Upload Loading */}
              {isPhotoBusy && (
                <div className="absolute inset-0 flex items-center justify-center">

                  <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-white border-t-[#5B3EF2] sm:h-8 sm:w-8" />

                </div>
              )}

              {/* Camera Button */}
              <button
                type="button"
                aria-label="Profile photo options"
                aria-expanded={isPhotoMenuOpen}
                onClick={() =>
                  setIsPhotoMenuOpen((prev) => !prev)
                }
                disabled={isPhotoBusy}
                className="absolute bottom-0 right-0 z-40 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-white bg-[#F0EDFF] text-[#5B3EF2] shadow-sm transition-all duration-200 hover:bg-[#5B3EF2] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:bottom-1 sm:right-1 sm:h-9 sm:w-9"
              >

                <Camera className="h-3.5 w-3.5 sm:h-4 sm:w-4" />

              </button>

              {/* =====================================
                  PHOTO OPTIONS
              ===================================== */}

              {isPhotoMenuOpen && (
                <>

                  {/* Click Outside */}
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() =>
                      setIsPhotoMenuOpen(false)
                    }
                  />

                  {/* Photo Menu */}
                  <div className="absolute left-0 top-full z-50 mt-2 w-[190px] max-w-[calc(100vw-48px)] overflow-hidden rounded-[14px] border border-[#E5E9F2] bg-white p-1.5 shadow-xl sm:mt-3 sm:w-[220px]">

                    {/* Change Photo */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPhotoMenuOpen(false);
                        photoInput.current?.click();
                      }}
                      disabled={isPhotoBusy}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[12px] font-medium text-[#14213D] transition-colors hover:bg-[#F0EDFF] hover:text-[#5B3EF2] disabled:opacity-50 sm:gap-3 sm:py-3 sm:text-sm"
                    >

                      <ImagePlus
                        size={17}
                        className="shrink-0"
                      />

                      Change Photo

                    </button>

                    {/* Choose Avatar */}
                    <button
                      type="button"
                      onClick={() => {
                        setIsPhotoMenuOpen(false);
                        setIsAvatarPickerOpen(true);
                      }}
                      disabled={isPhotoBusy}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[12px] font-medium text-[#14213D] transition-colors hover:bg-[#F0EDFF] hover:text-[#5B3EF2] disabled:opacity-50 sm:gap-3 sm:py-3 sm:text-sm"
                    >

                      <ContactRound
                        size={17}
                        className="shrink-0"
                      />

                      Choose Avatar

                    </button>

                    {/* Divider */}
                    <div className="mx-2 border-t border-[#E5E9F2]" />

                    {/* Remove Photo */}
                    <button
                      type="button"
                      onClick={resetProfilePhoto}
                      disabled={isPhotoBusy}
                      className="flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[12px] font-medium text-red-500 transition-colors hover:bg-red-50 disabled:opacity-50 sm:gap-3 sm:py-3 sm:text-sm"
                    >

                      <Trash2
                        size={17}
                        className="shrink-0"
                      />

                      Remove Photo

                    </button>

                  </div>
                </>
              )}

            </div>

            {/* Edit Profile */}
            <button
              type="button"
              disabled
              className="mb-1 flex min-h-9 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#5B3EF2] px-3 py-2 text-[11px] font-semibold text-white opacity-60 sm:min-h-10 sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm"
            >

              <Pencil className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />

              Edit Profile

            </button>

          </div>

          {/* =====================================
              USER NAME
          ===================================== */}

          <div className="mt-3 min-w-0 sm:mt-4">

            <h1 className="break-words text-[21px] font-bold leading-tight tracking-tight [overflow-wrap:anywhere] sm:text-[27px]">

              {profileUser.name}

            </h1>

            <p className="mt-1 break-all text-[12px] text-[#71809A] sm:text-sm">
              @{profileUser.username}
            </p>

          </div>

          {/* =====================================
              USER INFORMATION
          ===================================== */}

          <div className="mt-4 flex min-w-0 flex-col gap-2.5 text-[12px] text-[#71809A] sm:mt-5 sm:flex-row sm:flex-wrap sm:gap-x-5 sm:gap-y-3 sm:text-[13px]">

            {/* Email */}
            <div className="flex min-w-0 items-start gap-2">

              <Mail
                size={16}
                className="mt-0.5 shrink-0"
              />

              <span className="min-w-0 break-all">
                {profileUser.email}
              </span>

            </div>

            {/* Joined Date */}
            <div className="flex min-w-0 items-start gap-2">

              <CalendarDays
                size={16}
                className="mt-0.5 shrink-0"
              />

              <span>

                Joined{" "}

                {new Date(
                  profileUser.createdAt
                ).toLocaleDateString("en-GB", {
                  month: "long",
                  year: "numeric",
                })}

              </span>

            </div>

          </div>

          {/* =====================================
              PROFILE STATISTICS
          ===================================== */}

          <div className="mt-5 grid min-w-0 grid-cols-3 divide-x divide-[#E5E9F2] border-t border-[#E5E9F2] pt-4 sm:mt-6 sm:pt-5">

            {/* Posts Count */}
            <div className="min-w-0 px-1 text-center">

              <h3 className="break-all text-lg font-bold tabular-nums sm:text-xl">

                {isPostsLoading || isPostsError
                  ? "—"
                  : postsCount}

              </h3>

              <p className="mt-1 text-[11px] text-[#71809A] sm:text-xs">
                Posts
              </p>

            </div>

            {/* Followers Count */}
            <div className="min-w-0 px-1 text-center">

              <h3 className="break-all text-lg font-bold tabular-nums sm:text-xl">
                {profileUser.followersCount}
              </h3>

              <p className="mt-1 text-[11px] text-[#71809A] sm:text-xs">
                Followers
              </p>

            </div>

            {/* Following Count */}
            <div className="min-w-0 px-1 text-center">

              <h3 className="break-all text-lg font-bold tabular-nums sm:text-xl">
                {profileUser.followingCount}
              </h3>

              <p className="mt-1 text-[11px] text-[#71809A] sm:text-xs">
                Following
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          PROFILE POSTS
      ===================================== */}

      <section className="w-full min-w-0 space-y-3 sm:space-y-5">

        {/* Posts Header */}
        <div className="flex min-w-0 items-center gap-2.5 border-b border-[#E5E9F2] px-1 pb-3 sm:gap-3 sm:pb-4">

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F0EDFF] text-[#5B3EF2] sm:h-10 sm:w-10">

            <Grid2X2 size={18} />

          </div>

          <div className="min-w-0">

            <h2 className="text-[16px] font-bold sm:text-[18px]">
              My Posts
            </h2>

            <p className="mt-0.5 text-[11px] text-[#71809A] sm:text-xs">
              Posts shared on your profile
            </p>

          </div>

        </div>

        {/* Posts Loading */}
        {isPostsLoading ? (

          <div className="flex min-h-[180px] w-full items-center justify-center rounded-[18px] border border-[#E5E9F2] bg-white sm:min-h-[200px]">

            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#E5E9F2] border-t-[#5B3EF2]" />

          </div>

        ) : isPostsError ? (

          /* Posts Error */
          <div className="w-full rounded-[18px] border border-[#E5E9F2] bg-white px-4 py-8 text-center sm:px-5 sm:py-10">

            <h3 className="text-base font-bold text-red-500 sm:text-[17px]">
              Failed to load posts
            </h3>

            <p className="mt-2 text-xs text-[#71809A] sm:text-sm">
              Something went wrong. Please try again.
            </p>

            <button
              type="button"
              onClick={() => refetchPosts()}
              className="mt-4 cursor-pointer rounded-xl bg-[#5B3EF2] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#4930D4] sm:text-sm"
            >
              Try Again
            </button>

          </div>

        ) : posts.length > 0 ? (

          /* Display My Posts */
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
          <div className="w-full rounded-[18px] border border-[#E5E9F2] bg-white px-4 py-10 text-center sm:px-5 sm:py-12">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0EDFF] text-[#5B3EF2] sm:h-16 sm:w-16">

              <UserRound size={28} />

            </div>

            <h3 className="mt-4 text-base font-bold sm:text-[17px]">
              No posts yet
            </h3>

            <p className="mt-2 text-xs leading-5 text-[#71809A] sm:text-sm">
              Your posts will appear here when you share
              something.
            </p>

          </div>

        )}

      </section>

      {/* =====================================
          AVATAR PICKER MODAL
      ===================================== */}

      {isAvatarPickerOpen && (
        <AvatarPicker
          onClose={() => {
            if (!isPhotoBusy) {
              setIsAvatarPickerOpen(false);
            }
          }}
          onSelect={handleSelectAvatar}
          isUploading={isPhotoBusy}
        />
      )}

    </div>
  );
}