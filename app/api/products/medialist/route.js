import { connectDB } from "@/lib/connectDB";
import { catchError } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import MediaModel from "@/models/media";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    // Auth check
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access" },
        { status: 403 }
      );
    }

    // Connect to DB
    await connectDB();

    // Get limit from query params (default 10)
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    // Filter only active (not deleted) media
    const filter = { deletedAt: null };

    // Fetch limited data
    const mediaData = await MediaModel.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const totalMedia = await MediaModel.countDocuments(filter);

    // Response
    return NextResponse.json({
      success: true,
      mediaData,
      totalMedia,
      hasMore: totalMedia > limit,
    });
  } catch (error) {
    return catchError(error);
  }
}
