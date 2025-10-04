import { connectDB } from "@/lib/connectDB";
import { catchError } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import MediaModel from "@/models/media";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 }
      );
    }

    await connectDB();

    // Extract query params
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") ?? "0", 10);
    const limit = parseInt(searchParams.get("limit") ?? "10", 10);
    const deleteType = searchParams.get("deletetype"); // 👈 fix naming

    // Build filter based on deleteType
    let filter = {};
    if (deleteType === "PD") {
      // Permanent delete view = trashed
      filter = { deletedAt: { $ne: null } };
    } else {
      // Soft delete view = not trashed
      filter = { deletedAt: null };
    }

    const mediaData = await MediaModel.find(filter)
      .sort({ createdAt: -1 })
      .skip(page * limit)
      .limit(limit)
      .lean();

    const totalMedia = await MediaModel.countDocuments(filter);

    return NextResponse.json({
      success: true,
      mediaData,
      hasMore: (page + 1) * limit < totalMedia,
      totalMedia,
    });
  } catch (error) {
    return catchError(error);
  }
}
