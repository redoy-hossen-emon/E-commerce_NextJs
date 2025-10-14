import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import { isAuthenticated } from "@/lib/isAuthinticated";
import ProductModel from "@/models/products";
import { productSchema } from "@/lib/zodSchema";

export async function POST(request) {
  let body = [];

  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized access");
    }

    await connectDB();

    // Parse request body
    body = await request.json();
    const {
      name,
      slug,
      category,
      originalPrice,
      sellingPrice,
      discountPercent,
      description,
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
    const { media } = body;
    if (!validatedData) {
      return response(false, 400, "Invalied or missing data provided");
    }
    // Insert into DB
    const newProducts = new ProductModel({
      name: validatedData.data.name,
      slug: validatedData.data.slug,
      category: validatedData.data.category,
      originalPrice: validatedData.data.originalPrice,
      sellingPrice: validatedData.data.sellingPrice,
      discountPercentage: validatedData.data.discountPercent,
      description: validatedData.data.description,
      media: media,
    });

    if (!(await newProducts.save())) {
      return response(false, 401, "uploaded failed");
    }
    return response(true, 201, "Product Added successfully ");
  } catch (error) {
    return catchError(error);
  }
}
