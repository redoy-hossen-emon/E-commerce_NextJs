import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import categoryModel from "@/models/category";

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
      return response(false, 400, "Invalid or empty  list");
    }

    const category = await categoryModel.find({ _id: { $in: ids } }).lean();
    if (!category.length) {
      return response(false, 404, "Data not found!");
    }

    if (!["SD", "RSD"].includes(deleteType)) {
      return response(false, 403, "Invalid operation. Use SD or RSD");
    }

    if (deleteType === "SD") {
      await categoryModel.updateMany(
        { _id: { $in: ids } },
        { $set: { deletedAt: new Date() } }
      );
    } else {
      await categoryModel.updateMany(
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

    const category = await categoryModel.find({ _id: { $in: ids } }).lean();
    if (!category.length) {
      return response(false, 404, "Data not found!");
    }

    if (deleteType !== "PD") {
      return response(false, 403, "Invalid operation. Use PD only");
    }

    // delete permanently from MongoDB
    await categoryModel.deleteMany({ _id: { $in: ids } });

    return response(true, 200, "Data deleted permanently");
  } catch (error) {
    return catchError(error);
  }
}
