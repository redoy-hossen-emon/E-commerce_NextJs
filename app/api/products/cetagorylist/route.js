import { NextResponse } from "next/server";
import { response } from "@/lib/healperFunc";
import CetagoryModel from "@/models/cetagory";
import { connectDB } from "@/lib/connectDB";

export async function GET() {
  try {
    await connectDB();

    // Fetch categories where _id exists (i.e., not null)
    const categories = await CetagoryModel.find({ deletedAt: null });

    // Extract names into array
    let categoryNames = [];
    categories.map((item) => categoryNames.push(item.cetagoryName));

    return NextResponse.json({
      success: true,
      categories: categoryNames,
    });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return response(false, 400, "Failed to fetch categories");
  }
}
