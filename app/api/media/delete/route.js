import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import MediaModel from "@/models/media";

// SOFT DELETE (SD) / RESTORE (RSD)
export async function PUT(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized");
    }

    await connectDB();
    const { ids = [], deleteType } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return response(false, 400, "Invalid or empty id list");
    }

    const media = await MediaModel.find({ _id: { $in: ids } }).lean();
    if (!media.length) {
      return response(false, 404, "Data not found!");
    }

    if (!["SD", "RSD"].includes(deleteType)) {
      return response(false, 403, "Invalid operation. Use SD or RSD");
    }

    if (deleteType === "SD") {
      await MediaModel.updateMany(
        { _id: { $in: ids } },
        { $set: { deletedAt: new Date() } }
      );
    } else {
      await MediaModel.updateMany(
        { _id: { $in: ids } },
        { $set: { deletedAt: null } }
      );
    }

    return response(
      true,
      200,
      deleteType === "SD"
        ? "Moved to trash successfully"
        : "Restored successfully"
    );
  } catch (error) {
    return catchError(error);
  }
}

// PERMANENT DELETE (PD)
export async function DELETE(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized");
    }

    await connectDB();
    const { ids = [], deleteType } = await request.json();

    if (!Array.isArray(ids) || ids.length === 0) {
      return response(false, 400, "Invalid or empty id list");
    }

    const media = await MediaModel.find({ _id: { $in: ids } }).lean();
    if (!media.length) {
      return response(false, 404, "Data not found!");
    }

    if (deleteType !== "PD") {
      return response(false, 403, "Invalid operation. Use PD only");
    }

    // delete permanently from MongoDB
    await MediaModel.deleteMany({ _id: { $in: ids } });

    // delete from Cloudinary
    const publicIds = media.map((item) => item.public_id);
    try {
      await cloudinary.api.delete_resources(publicIds);
    } catch (cloudErr) {
      return catchError(cloudErr);
    }

    return response(true, 200, "Data deleted permanently");
  } catch (error) {
    return catchError(error);
  }
}
