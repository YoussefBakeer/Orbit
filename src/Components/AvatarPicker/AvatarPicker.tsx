import { useState } from "react";
import { Check, X, ContactRound } from "lucide-react";

interface AvatarPickerProps {
  onClose: () => void;
  onSelect: (avatar: string) => Promise<void>;
  isUploading: boolean;
}

const avatars = Array.from(
  { length: 12 },
  (_, index) => `/avatars/avatar-${index + 1}.png`
);

export default function AvatarPicker({
  onClose,
  onSelect,
  isUploading,
}: AvatarPickerProps) {
  const [selectedAvatar, setSelectedAvatar] =
    useState<string | null>(null);

  return (
    <div
      onClick={() => {
        if (!isUploading) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#14213D]/50 p-4 backdrop-blur-sm"
    >
      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="avatar-title"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[24px] bg-white p-6 font-dm shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F0EDFF] text-[#5B3EF2]">
              <ContactRound size={22} />
            </div>

            <div>
              <h2
                id="avatar-title"
                className="text-xl font-bold text-[#14213D]"
              >
                Choose Your Avatar
              </h2>

              <p className="mt-1 text-xs text-[#71809A]">
                Pick an avatar that matches your personality.
              </p>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            disabled={isUploading}
            className="cursor-pointer rounded-lg p-2 text-[#71809A] transition hover:bg-[#F0EDFF] hover:text-[#5B3EF2] disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        {/* Avatars Grid */}
        <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {avatars.map((avatar, index) => (
            <button
              type="button"
              key={avatar}
              aria-label={`Select avatar ${index + 1}`}
              aria-pressed={selectedAvatar === avatar}
              disabled={isUploading}
              onClick={() => setSelectedAvatar(avatar)}
              className={`relative flex cursor-pointer items-center justify-center rounded-[18px] border-2 p-1.5 transition-all duration-200 disabled:cursor-not-allowed ${
                selectedAvatar === avatar
                  ? "border-[#5B3EF2] bg-[#F0EDFF]"
                  : "border-[#E5E9F2] hover:border-[#5B3EF2] hover:bg-[#F6F7FB]"
              }`}
            >
              <img
                src={avatar}
                alt={`Avatar ${index + 1}`}
                className="aspect-square w-full rounded-[12px] object-cover"
              />

              {/* Selected Icon */}
              {selectedAvatar === avatar && (
                <div className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#5B3EF2] text-white shadow-md">
                  <Check size={15} />
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Selected Avatar Preview */}
        {selectedAvatar && (
          <div className="mt-6 flex items-center gap-3 rounded-[14px] border border-[#E5E9F2] bg-[#F6F7FB] p-3">
            <img
              src={selectedAvatar}
              alt="Selected avatar"
              className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-sm"
            />

            <div>
              <h3 className="text-sm font-bold text-[#14213D]">
                Selected Avatar
              </h3>

              <p className="mt-1 text-xs text-[#71809A]">
                Save to update your profile picture.
              </p>
            </div>

            <Check
              size={20}
              className="ml-auto shrink-0 text-[#5B3EF2]"
            />
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex items-center gap-3 border-t border-[#E5E9F2] pt-5">
          <button
            type="button"
            onClick={onClose}
            disabled={isUploading}
            className="flex-1 cursor-pointer rounded-xl border border-[#E5E9F2] px-4 py-3 text-sm font-semibold text-[#14213D] transition hover:bg-[#F6F7FB] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!selectedAvatar || isUploading}
            onClick={async () => {
              if (selectedAvatar) {
                await onSelect(selectedAvatar);
              }
            }}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#5B3EF2] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#4930D4] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Saving...
              </>
            ) : (
              "Save Avatar"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}