import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import { isAuthenticated } from "@/lib/isAuthinticated";

import { v2 as cloudinary } from "cloudinary";
import MediaModel from "@/models/media";

export async function POST(request) {
  let payload = [];

  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();

    // Parse request body
    payload = await request.json();
    if (!payload || payload.length === 0) {
      return response(false, 400, "No media files provided");
    }

    // Insert into DB
    const newMedia = await MediaModel.insertMany(payload);
    if (newMedia) {
      return response(true, 201, "Media uploaded successfully", newMedia);
    }
  } catch (error) {
    // Rollback Cloudinary uploads if DB insert fails
    if (payload && payload.length > 0) {
      const publicIds = payload.map((file) => file.public_id);
      try {
        await cloudinary.api.delete_resources(publicIds);
      } catch (deleteError) {
        error.cloudinary = deleteError;
      }
    }

    return catchError(error);
  }
}
