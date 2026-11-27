import { useContext, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";

import { Button, Modal } from "@heroui/react";
import { ImagePlus, X } from "lucide-react";

import axios from "axios";

import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import toast from "react-hot-toast";
import { AuthContext } from "../../Context/AuthContext";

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

export default function CreatePost() {
  const auth = useContext(AuthContext);
  const token = auth?.token;

  const queryClient = useQueryClient();

  // Refs
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // States
  const [preview, setPreview] =
    useState<string | null>(null);

  const [canPost, setCanPost] = useState(false);

  const [isOpen, setIsOpen] = useState(false);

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
  // CHECK IF USER CAN POST
  // =====================================

  function updateCanPost() {
    const body = bodyRef.current?.value.trim();

    const image = fileInputRef.current?.files?.[0];

    setCanPost(Boolean(body || image));
  }

  // =====================================
  // HANDLE IMAGE SELECTION
  // =====================================

  function handleImageChange(
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    // Validate Image Type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");

      e.target.value = "";

      setPreview(null);

      updateCanPost();

      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setPreview(imageUrl);

    updateCanPost();
  }

  // =====================================
  // REMOVE SELECTED IMAGE
  // =====================================

  function removeImage() {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setPreview(null);

    updateCanPost();
  }

  // Clean Up Image Preview URL
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // =====================================
  // RESET FORM
  // =====================================

  function resetForm() {
    if (bodyRef.current) {
      bodyRef.current.value = "";
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setPreview(null);

    setCanPost(false);
  }

  // =====================================
  // CREATE POST API
  // =====================================

  function getDataToPost() {
    const formData = new FormData();

    const body = bodyRef.current?.value.trim();

    const image = fileInputRef.current?.files?.[0];

    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    if (!body && !image) {
      return Promise.reject(
        new Error("Post cannot be empty")
      );
    }

    if (body) {
      formData.append("body", body);
    }

    if (image) {
      formData.append("image", image);
    }

    return axios.post(
      "https://route-posts.routemisr.com/posts",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // =====================================
  // CREATE POST MUTATION
  // =====================================

  const { mutate, isPending } = useMutation({
    mutationFn: getDataToPost,

    onSuccess: () => {
      toast.success("Post created successfully!");

      resetForm();

      setIsOpen(false);

      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["myPosts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["profile"],
      });
    },

    onError: (error) => {
      console.error("Error creating post:", error);

      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data?.message ||
            "Failed to create post"
        );
      } else {
        toast.error("Failed to create post");
      }
    },
  });

  // =====================================
  // HANDLE CREATE POST
  // =====================================

  function handleCreatePost() {
    if (!canPost || isPending || !token) return;

    mutate();
  }

  // =====================================
  // HANDLE MODAL STATE
  // =====================================

  function handleOpenChange(open: boolean) {
    if (isPending) return;

    if (!open) {
      resetForm();
    }

    setIsOpen(open);
  }

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
    >

      {/* Create Post Card */}
      <Modal.Trigger
        className="block w-full min-w-0 cursor-pointer rounded-[16px] border border-[#E5E9F2] bg-white p-3 text-left font-dm sm:rounded-[18px] sm:p-5"
      >

        {/* User Photo & Input */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">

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
            className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
          />

          <div className="min-w-0 flex-1 truncate rounded-full bg-[#F3F5F9] px-3 py-3 text-[13px] text-[#6B7280] transition-colors hover:bg-[#EDEBF8] sm:px-5 sm:text-[15px]">
            What's on your mind?
          </div>

        </div>

        {/* Divider */}
        <div className="my-3 h-px bg-[#E5E9F2] sm:my-4" />

        {/* Add Photo */}
        <div className="flex items-center justify-center gap-2 rounded-xl py-2 text-[#14213D] transition-colors hover:bg-[#F6F7FB]">

          <ImagePlus className="h-5 w-5 shrink-0 text-green-500" />

          <span className="text-[13px] font-medium sm:text-[15px]">
            Photo
          </span>

        </div>

      </Modal.Trigger>

      {/* Modal Content */}
      <Modal.Backdrop
        isDismissable={!isPending}
        isKeyboardDismissDisabled={isPending}
      >

        <Modal.Container>

          <Modal.Dialog className="max-h-[85dvh] w-[calc(100%-24px)] max-w-[500px] overflow-y-auto rounded-[20px] font-dm sm:w-full sm:rounded-[24px]">

            {!isPending && (
              <Modal.CloseTrigger />
            )}

            {/* Modal Header */}
            <Modal.Header>

              <Modal.Heading className="text-lg font-bold text-[#14213D] sm:text-xl">
                Create Post
              </Modal.Heading>

            </Modal.Header>

            <Modal.Body>

              <div className="flex min-w-0 flex-col gap-4">

                {/* User Information */}
                <div className="flex min-w-0 items-center gap-3">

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
                        event.currentTarget.src !==
                        defaultPhoto
                      ) {
                        event.currentTarget.src =
                          "/default-profile.png";
                      }
                    }}
                    className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
                  />

                  <div className="min-w-0">

                    <h3 className="truncate text-sm font-bold text-[#14213D] sm:text-[15px]">
                      {profileUser?.name || "User"}
                    </h3>

                    <p className="mt-1 text-xs text-[#71809A]">
                      Create a new post
                    </p>

                  </div>

                </div>

                {/* Post Text */}
                <textarea
                  ref={bodyRef}
                  onChange={updateCanPost}
                  disabled={isPending}
                  aria-label="Post content"
                  placeholder="What's on your mind?"
                  className="min-h-[120px] w-full min-w-0 resize-none rounded-xl border border-[#E5E9F2] bg-white p-3 text-sm leading-6 text-[#14213D] outline-none transition-colors placeholder:text-[#98A2B3] focus:border-[#5B3EF2] disabled:opacity-60 sm:min-h-[150px] sm:p-4 sm:text-[15px]"
                />

                {/* Image Preview */}
                {preview && (

                  <div className="relative w-full min-w-0 overflow-hidden rounded-xl border border-[#E5E9F2] bg-[#F6F7FB]">

                    <img
                      src={preview}
                      alt="Post preview"
                      className="max-h-[220px] w-full object-contain sm:max-h-[300px]"
                    />

                    {/* Remove Image */}
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={removeImage}
                      disabled={isPending}
                      className="absolute right-2 top-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-black disabled:opacity-50 sm:right-3 sm:top-3 sm:h-9 sm:w-9"
                    >
                      <X size={17} />
                    </button>

                  </div>

                )}

                {/* Hidden File Input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={isPending}
                  className="hidden"
                />

                {/* Upload Image */}
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    fileInputRef.current?.click()
                  }
                  className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#DFE5EE] bg-[#F6F7FB] p-3 text-sm font-semibold text-[#14213D] transition-colors hover:border-[#5B3EF2] hover:bg-[#F0EDFF] hover:text-[#5B3EF2] disabled:opacity-50 sm:p-4"
                >

                  <ImagePlus className="h-5 w-5 shrink-0 text-[#5B3EF2]" />

                  {preview ? "Change Photo" : "Add Photo"}

                </button>

              </div>

            </Modal.Body>

            {/* Modal Footer */}
            <Modal.Footer>

              <Button
                className="min-h-11 w-full rounded-xl bg-[#5B3EF2] text-sm font-semibold text-white transition-colors hover:bg-[#4930D4]"
                variant="primary"
                isDisabled={!canPost || isPending}
                onPress={handleCreatePost}
              >

                {isPending ? (

                  <span className="flex items-center justify-center gap-2">

                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                    Posting...

                  </span>

                ) : (
                  "Post"
                )}

              </Button>

            </Modal.Footer>

          </Modal.Dialog>

        </Modal.Container>

      </Modal.Backdrop>

    </Modal>
  );
}