"use client";

import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import { UploadMidea } from "@/app/commponet/Application/admin/uploadMidea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useInfiniteQuery } from "@tanstack/react-query";
import axios from "axios";
import Image from "next/image";

import React, { useEffect, useState } from "react";
import { showToast } from "@/app/commponet/Application/tostify";
import { MediaDropdownMenu } from "@/app/commponet/Application/admin/dropdownMenu";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { admin_media } from "@/routes/websiteRoute";
import { useSearchParams } from "next/navigation";

let BreadCrumbData = [
  { title: "Home", href: "/admin/dashboard" },
  { title: "Media", href: "/admin/media" },
  { title: "All Media" },
];

const MediaPage = () => {
  const [deleteType, setdeleteType] = useState("SD");
  const [selectedMedia, setselectedMedia] = useState([]);
  const searchParams = useSearchParams();

  useEffect(() => {
    if (searchParams) {
      const trashPrams = searchParams.get("trash");
      if (trashPrams) {
        setdeleteType("PD");
      } else {
        setdeleteType("SD");
      }
    }
  }, [searchParams]);

  // 🔹 Fetch function
  const fetchMedia = async (page, deleteType) => {
    const { data: response } = await axios.get(
      `/api/media?page=${page}&limit=10&deletetype=${deleteType}`
    );

    return response;
  };

  // 🔹 Infinite Query
  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["media-data", deleteType],
    queryFn: async ({ pageParam = 0 }) => fetchMedia(pageParam, deleteType),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) => {
      const nextPage = pages.length;
      return lastPage.hasMore ? nextPage : undefined;
    },
  });

  // handelecheck funcion
  const handleCheck = async (id) => {
    let newSelectedMedia = [];
    if (selectedMedia.includes(id)) {
      newSelectedMedia = selectedMedia.filter((m) => m !== id);
    } else {
      newSelectedMedia = [...selectedMedia, id];
    }
    setselectedMedia(newSelectedMedia);
  };
  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />
      <Card className="py-0 rounded shadow-sm">
        <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xl uppercase">Media</h4>
            <div className="flex items-center gap-5">
              <div className="flex gap-3">
                {deleteType === "SD" ? (
                  <Button type="button" variant="destructive">
                    <Link href={`${admin_media}?trash=media`}>Trash</Link>
                  </Button>
                ) : (
                  <Button type="button" variant="secondary">
                    <Link href={admin_media}> Back To Media</Link>
                  </Button>
                )}
              </div>
              <UploadMidea />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-3 space-y-4">
          {/* 🔹 Loading & Error states */}
          {status === "loading" && <p>Loading media...</p>}
          {status === "error" && (
            <p className="text-red-500">Error loading media</p>
          )}

          {/* 🔹 Render media data */}
          {data?.pages.map((page, i) => (
            <div
              key={i}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
            >
              {page?.mediaData?.map((media) => (
                <div
                  key={media._id}
                  className="relative border rounded-lg p-2 z-10 overflow-hidden shadow-sm hover:shadow-md group transition"
                >
                  {media.secure_url?.match(/\.(jpeg|jpg|png|gif)$/i) ? (
                    <Image
                      src={media.secure_url}
                      width={300}
                      height={300}
                      alt={media.name || "Media"}
                      className="w-full object-cover transition sm:h-[200] h-[150] "
                    />
                  ) : (
                    <div className="flex items-center justify-center h-32 bg-gray-100 text-gray-600">
                      {media.name || "File"}
                    </div>
                  )}

                  <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-30  pointer-events-none z-20 bg-black transition">
                    {/* Overlay for hover effect */}
                  </div>
                  <div className="absolute top-2 left-2 flex items-center gap-3 z-40">
                    <Checkbox
                      checked={selectedMedia.includes(media._id)}
                      onCheckedChange={() => handleCheck(media._id)}
                      className="border-primary w-5 h-5 cursor-pointer"
                    />
                  </div>
                  <div className="absolute top-2 right-2 flex items-center gap-3 z-40">
                    <MediaDropdownMenu
                      ThisId={media?._id}
                      ThisUrl={media?.secure_url}
                      deleteType={deleteType}
                    />
                  </div>
                  <p className="mt-2 text-sm truncate">{media._id}</p>
                </div>
              ))}
            </div>
          ))}

          {/* 🔹 Load More Button */}
          {hasNextPage && (
            <div className="flex justify-center mt-4">
              <button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400"
              >
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </button>
            </div>
          )}

          {/* No more results */}
          {!hasNextPage && status === "success" && (
            <p className="text-center text-gray-500 text-sm mt-4">
              No more media
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaPage;
