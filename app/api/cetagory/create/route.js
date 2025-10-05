import { cetagorySchema } from "@/lib/zodSchema";
import { catchError, response } from "@/lib/healperFunc";
import { connectDB } from "@/lib/connectDB";
import CetagoryModel from "@/models/cetagory";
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
    const validatedData = cetagorySchema.safeParse(body);
    if (!validatedData.success) {
      return response(
        false,
        400,
        "Invalid or missing input field!",
        validatedData.error
      );
    }

    const { cetagoryName, slugName } = validatedData.data;

    const existing = await CetagoryModel.exists({ slugName });
    if (existing) {
      return response(false, 409, "This Category already exists");
    }

    const addCetagory = await CetagoryModel.create({ cetagoryName, slugName });
    if (!addCetagory) {
      return response(false, 401, "Failed to Add New Cetagory!");
    }

    return response(true, 200, "New Cetagory Added");
  } catch (error) {
    return catchError(error);
  }
}
