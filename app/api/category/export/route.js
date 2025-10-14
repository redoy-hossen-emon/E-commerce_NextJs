import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import categoryModel from "@/models/category";

export async function GET(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();

    const getCatagory = await categoryModel
      .find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .lean();

    if (!getCatagory) {
      return response(false, 400, "Collection Empty!", validatedData.error);
    }

    return response(true, 200, "Export Data successfull", getCatagory);
  } catch (error) {
    return catchError(error);
  }
}
