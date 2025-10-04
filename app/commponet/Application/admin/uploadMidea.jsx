"use client";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { CldUploadWidget } from "next-cloudinary";
import { Plus } from "lucide-react";
import { showToast } from "../tostify";
import { useSelector } from "react-redux";
export const UploadMidea = ({ queryClient }) => {
  const handleOnError = (error) => {
    showToast("error", error?.statusText || "Something went wrong!");
  };
  const loggedAuth = useSelector((s) => s.authStore.auth?.name);

  const handleOnQueueEnd = async (result) => {
    const files = result?.info?.files || [];

    const uploadedFiles = files
      .filter((file) => file.uploadInfo)
      .map((file) => ({
        asset_id: file.uploadInfo.asset_id,
        public_id: file.uploadInfo.public_id,
        secure_url: file.uploadInfo.secure_url,
        path: file.uploadInfo.path,
        thumbnail_url: file.uploadInfo.thumbnail_url,
        addedBy: loggedAuth,
      }));

    if (uploadedFiles.length > 0) {
      try {
        const { data: mediaData } = await axios.post(
          "/api/media/create",
          uploadedFiles,
          {
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!mediaData.success) {
          throw new Error(mediaData.message || "Failed to upload media");
        }
        queryClient.invalidateQueries(["media-data"]);
        showToast(
          "success",
          mediaData.message || "Media uploaded successfully"
        );
      } catch (error) {
        showToast(
          "error",
          error.response?.data?.message ||
            error.message ||
            "Failed to upload media"
        );
      }
    }
  };

  return (
    <CldUploadWidget
      signatureEndpoint={"/api/cloudinary-signature"}
      uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET}
      onError={handleOnError}
      onQueuesEnd={handleOnQueueEnd}
      config={{
        cloud: {
          cloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
          apiKey: process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY,
        },
      }}
      options={{
        multiple: true,
        sources: ["local", "url", "google_drive", "dropbox"],
      }}
    >
      {({ open }) => (
        <Button className="cursor-pointer" onClick={() => open()}>
          <Plus className="h-5 w-5 " />
          Upload an Image
        </Button>
      )}
    </CldUploadWidget>
  );
};
