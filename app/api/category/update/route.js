import { categorySchema } from "@/lib/zodSchema";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import categoryModel from "@/models/category";
import { isAuthenticated } from "@/lib/isAuthinticated";

export async function PUT(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();
    const body = await request.json();

    //  Validate request body
    const { categoryName, slugName, id } = body;
    const validatedData = categorySchema.safeParse({ categoryName, slugName });

    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const updated = await categoryModel.findByIdAndUpdate(
      id,
      {
        categoryName: validatedData.data.categoryName,
        slugName: validatedData.data.slugName,
      },
      { new: true } //  returns the updated document
    );

    if (!updated) {
      return response(false, 404, "Category not found!");
    }

    return response(true, 200, "Category updated successfully!", updated);
  } catch (error) {
    return catchError(error);
  }
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const editId = searchParams.get("edit");

    const existing = await categoryModel.findById(editId);
    if (!existing) {
      return response(false, 409, "Invalid or missing Data!");
    }
    return response(true, 200, "fo", existing);
  } catch (error) {
    return catchError(error);
  }
}
