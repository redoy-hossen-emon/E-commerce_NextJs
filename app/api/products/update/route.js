import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";

import { isAuthenticated } from "@/lib/isAuthinticated";
import ProductModel from "@/models/products";
import { productSchema } from "@/lib/zodSchema";

export async function PUT(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();
    // Parse request body
    const body = await request.json();
    const {
      name,
      slug,
      category,
      originalPrice,
      sellingPrice,
      discountPercent,
      description,
      media,
      editId,
    } = body;
    const validatedData = productSchema.safeParse({
      name,
      slug,
      category,
      originalPrice,
      sellingPrice,
      discountPercent,
      description,
    });

    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const updated = await ProductModel.findByIdAndUpdate(
      editId,
      {
        name: validatedData.data.name,
        slug: validatedData.data.slug,
        category: validatedData.data.category,
        originalPrice: validatedData.data.originalPrice,
        sellingPrice: validatedData.data.sellingPrice,
        discountPercentage: validatedData.data.discountPercent,
        description: validatedData.data.description,
        media: media,
      },
      { new: true } //  returns the updated document
    );

    if (!updated) {
      return response(false, 404, "Category not found!");
    }

    return response(true, 200, "Product updated successfully!", updated);
  } catch (error) {
    return catchError(error);
  }
}

export async function GET(request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const editId = searchParams.get("edit");

    const existing = await ProductModel.findById(editId);
    if (!existing) {
      return response(false, 409, "Invalid or missing Data!");
    }

    return response(true, 200, "fo", existing);
  } catch (error) {
    return catchError(error);
  }
}
