import { cetagorySchema } from "@/lib/zodSchema";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import CetagoryModel from "@/models/cetagory";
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
    const { cetagoryName, slugName, id } = body;
    const validatedData = cetagorySchema.safeParse({ cetagoryName, slugName });

    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const updated = await CetagoryModel.findByIdAndUpdate(
      id,
      {
        cetagoryName: validatedData.data.cetagoryName,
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
    const editId = searchParams.get("editId");

    const existing = await CetagoryModel.findById(editId);
    if (!existing) {
      return response(false, 409, "Invalid or missing Data!");
    }
    return response(true, 200, "fo", existing);
  } catch (error) {
    return catchError(error);
  }
}
