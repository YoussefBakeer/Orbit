
import { useContext, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Button, Modal } from "@heroui/react";
import { ImagePlus } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { AuthContext } from "../../Context/AuthContext";
import type { postType } from "../../Pages/Home/Home";

interface EditPostProps {
  post: postType;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function EditPost({
  post,
  isOpen,
  onOpenChange,
}: EditPostProps) {
  const auth = useContext(AuthContext);
  const token = auth?.token;

  const queryClient = useQueryClient();

  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);

  const [newImage, setNewImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Create preview for newly selected image
  useEffect(() => {
    if (!newImage) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(newImage);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [newImage]);

  function handleImageChange(
    e: ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      e.target.value = "";
      return;
    }

    setNewImage(file);
  }

  function resetForm() {
    if (bodyRef.current) {
      bodyRef.current.value = post.body || "";
    }

    if (imageRef.current) {
      imageRef.current.value = "";
    }

    setNewImage(null);
  }

  function handleOpenChange(open: boolean) {
    if (!open) {
      resetForm();
    }

    onOpenChange(open);
  }

  // Edit Post API
  function updatePost() {
    if (!token) {
      return Promise.reject(
        new Error("Authentication token is missing")
      );
    }

    const formData = new FormData();

    const body = bodyRef.current?.value.trim() || "";

    if (!body && !newImage && !post.image) {
      return Promise.reject(
        new Error("Post must contain text or an image")
      );
    }

    formData.append("body", body);

    if (newImage) {
      formData.append("image", newImage);
    }

    return axios.put(
      `https://route-posts.routemisr.com/posts/${post._id}`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  }

  // React Query Mutation
  const { mutate: editPost, isPending } = useMutation({
    mutationFn: updatePost,

    onSuccess: () => {
      toast.success("Post updated successfully!");

      queryClient.invalidateQueries({
        queryKey: ["posts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["myPosts"],
      });

      queryClient.invalidateQueries({
        queryKey: ["post", post._id],
      });

      onOpenChange(false);
      resetForm();
    },

    onError: (error) => {
      console.error("Edit Post Error:", error);
      toast.error("Failed to update post");
    },
  });

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      isDismissable={!isPending}
    >
      <Modal.Container>
        <Modal.Dialog className="sm:max-w-[500px]">
          <Modal.CloseTrigger />

          <Modal.Header>
            <Modal.Heading>
              Edit Post
            </Modal.Heading>
          </Modal.Header>

          <Modal.Body>
            <div className="flex flex-col gap-4">

              {/* Existing Post Text */}
              <textarea
                ref={bodyRef}
                defaultValue={post.body || ""}
                placeholder="What's on your mind?"
                className="min-h-[150px] w-full resize-none rounded-xl border border-[#E5E9F2] p-4 text-[#14213D] outline-none focus:border-[#5B3EF2]"
              />

              {/* Current or New Image */}
              {(preview || post.image) && (
                <img
                  src={preview || post.image || ""}
                  alt="Post preview"
                  className="max-h-[300px] w-full rounded-xl object-cover"
                />
              )}

              {/* Hidden Image Input */}
              <input
                ref={imageRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />

              {/* Change Image */}
              <button
                type="button"
                onClick={() => imageRef.current?.click()}
                className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[#E5E9F2] p-4 text-[#14213D] transition hover:bg-[#F6F7FB]"
              >
                <ImagePlus size={20} />
                Change Photo
              </button>

            </div>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="secondary"
              isDisabled={isPending}
              onPress={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              variant="primary"
              isDisabled={isPending}
              onPress={() => editPost()}
            >
              {isPending ? "Saving..." : "Save Changes"}
            </Button>
          </Modal.Footer>

        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
