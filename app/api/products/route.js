import { connectDB } from "@/lib/connectDB";
import { catchError, response } from "@/lib/healperFunc";
import { isAuthenticated } from "@/lib/isAuthinticated";
import ProductModel from "@/models/products";
import { NextResponse } from "next/server";

export async function GET(request) {
  try {
    // Check admin authentication---------------------------
    const auth = await isAuthenticated("admin");
    if (!auth.isAuth) {
      return response(false, 403, "Unauthorized Access!");
    }

    // Connect database---------------------------
    await connectDB();

    const searchParams = request.nextUrl.searchParams;

    // Pagination parameters---------------------------
    const start = parseInt(searchParams.get("start") || "0", 10);
    const size = parseInt(searchParams.get("size") || "10", 10);

    // Filters, sorting, global search, delete type---------------------------
    const filters = JSON.parse(searchParams.get("filters") || "[]");
    const globalFilter = searchParams.get("globalFilter") || "";
    const sorting = JSON.parse(searchParams.get("sorting") || "[]");
    const deleteType = searchParams.get("deleteType");

    let matchQuery = {};

    // Filter by delete type (SD = Soft Delete, PD = Permanently Deleted)---------------------------
    if (deleteType === "SD") {
      matchQuery.deletedAt = null;
    } else if (deleteType === "PD") {
      matchQuery.deletedAt = { $ne: null };
    }

    // Global search on multiple fields---------------------------
    if (globalFilter) {
      matchQuery.$or = [
        { name: { $regex: globalFilter, $options: "i" } },
        { slug: { $regex: globalFilter, $options: "i" } },
        { category: { $regex: globalFilter, $options: "i" } },
      ];
    }

    // Column filters (individual)---------------------------
    filters.forEach((filter) => {
      const val = filter.value?.trim();
      if (!val) return;

      if (
        ["originalPrice", "sellingPrice", "discountPercentage"].includes(
          filter.id
        )
      ) {
        matchQuery.$expr = matchQuery.$expr || { $and: [] };
        matchQuery.$expr.$and.push({
          $regexMatch: {
            input: { $toString: `$${filter.id}` },
            regex: val,
            options: "i",
          },
        });
      } else {
        matchQuery[filter.id] = { $regex: val, $options: "i" };
      }
    });

    // Sorting setup---------------------------
    let sortQuery = {};
    sorting.forEach((sort) => {
      sortQuery[sort.id] = sort.desc ? -1 : 1;
    });

    // Aggregation pipeline---------------------------
    const aggregatePipeline = [
      { $match: matchQuery },
      { $sort: Object.keys(sortQuery).length ? sortQuery : { createdAt: -1 } },
      { $skip: start },
      { $limit: size },
      {
        $project: {
          _id: 1,
          name: 1,
          slug: 1,
          category: 1,
          originalPrice: 1,
          sellingPrice: 1,
          discountPercentage: 1,
          description: 1,
          deletedAt: 1,
          createdAt: 1,
          updatedAt: 1,
        },
      },
    ];

    //  Execute aggregation---------------------------
    const getProducts = await ProductModel.aggregate(aggregatePipeline);

    //  Count total rows for pagination---------------------------
    const totalRowCount = await ProductModel.countDocuments(matchQuery);

    //  Return formatted response---------------------------
    return NextResponse.json({
      data: getProducts,
      meta: { totalRowCount },
    });
  } catch (error) {
    return catchError(error);
  }
}
