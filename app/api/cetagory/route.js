import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import CetagoryModel from "@/models/cetagory";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    // Check admin authentication
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized Access!");
    }

    await connectDB();

    const searchParams = request.nextUrl.searchParams;

    // Correct pagination parameters
    const start = parseInt(searchParams.get("start") || "0", 10);
    const size = parseInt(searchParams.get("size") || "10", 10);

    // Parse filters and sorting safely
    const filters = JSON.parse(searchParams.get("filters") || "[]");
    const globalFilter = searchParams.get("globalFilter") || "";
    const sorting = JSON.parse(searchParams.get("sorting") || "[]");
    const deleteType = searchParams.get("deleteType");

    console.log(filters, globalFilter, sorting, deleteType);

    let matchQuery = {};

    // Filter by delete type (soft or permanent)
    if (deleteType === "SD") {
      matchQuery.deletedAt = null;
    } else if (deleteType === "PD") {
      matchQuery.deletedAt = { $ne: null };
    }

    // Apply global search
    if (globalFilter) {
      matchQuery.$or = [
        { cetagoryName: { $regex: globalFilter, $options: "i" } },
        { slugName: { $regex: globalFilter, $options: "i" } },
      ];
    }

    // Apply column filters
    filters.forEach((filter) => {
      matchQuery[filter.id] = { $regex: filter.value, $options: "i" };
    });

    // Sorting
    let sortQuery = {};
    sorting.forEach((sort) => {
      sortQuery[sort.id] = sort.desc ? -1 : 1;
    });

    // MongoDB Aggregation
    const aggregatePipeline = [
      { $match: matchQuery },
      { $sort: Object.keys(sortQuery).length ? sortQuery : { createdAt: -1 } },
      { $skip: start },
      { $limit: size },
      {
        $project: {
          _id: 1,
          cetagoryName: 1,
          slugName: 1,
          createdAt: 1,
          updatedAt: 1,
          deletedAt: 1,
        },
      },
    ];

    const getCetagory = await CetagoryModel.aggregate(aggregatePipeline);
    const totalRowCount = await CetagoryModel.countDocuments(matchQuery);

    return NextResponse.json({
      data: getCetagory,
      meta: { totalRowCount },
    });
  } catch (error) {
    return catchError(error);
  }
}
