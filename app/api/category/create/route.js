import { categorySchema } from "@/lib/zodSchema";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import categoryModel from "@/models/category";
import { isAuthenticated } from "@/lib/isAuthinticated";

export async function POST(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();
    const body = await request.json();

    //  Validate request body
    const validatedData = categorySchema.safeParse(body);
    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const { categoryName, slugName } = validatedData.data;

    const existing = await categoryModel.exists({ slugName });
    if (existing) {
      return response(false, 409, "This Category already exists");
    }

    const addcategory = await categoryModel.create({ categoryName, slugName });
    if (!addcategory) {
      return response(false, 401, "Failed to Add New category!");
    }

    return response(true, 200, "New category Added");
  } catch (error) {
    return catchError(error);
  }
}
