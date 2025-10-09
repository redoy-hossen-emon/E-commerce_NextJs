"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";

import { BreadCrumb } from "@/app/commponet/Application/admin/breadCrumb";
import { UploadMidea } from "@/app/commponet/Application/admin/uploadMidea";
import { showToast } from "@/app/commponet/Application/tostify";
import { admin_media, admin_media_edit } from "@/routes/websiteRoute";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { MoreVertical } from "lucide-react";
import useDeleteMutation from "@/hooks/useDeleteMutation";

// Breadcrumb navigation
const BreadCrumbData = [
  { title: "Home", href: "/admin/dashboard" },
  { title: "Media", href: "/admin/media" },
  { title: "All Media" },
];

const MediaPage = () => {
  const queryClient = useQueryClient();
  const [deleteMode, setDeleteMode] = useState("SD"); // SD = Soft Delete, PD = Permanent Delete
  const [selectedMedia, setSelectedMedia] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailMedia, setdetailMedia] = useState({});

  const searchParams = useSearchParams();

  // Toggle between "SD" (normal) and "PD" (trash view)
  useEffect(() => {
    const trashParam = searchParams?.get("trash");
    setDeleteMode(trashParam ? "PD" : "SD");
    BreadCrumbData[BreadCrumbData.length - 1].title = trashParam
      ? "Trash"
      : "Media";
  }, [searchParams]);

  // Fetch media data from API
  const fetchMedia = async (page, mode) => {
    const { data } = await axios.get(
      `/api/media?page=${page}&limit=10&deletetype=${mode}`
    );
    return data; // should include { mediaData, hasMore }
  };

  const {
    data,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    status,
  } = useInfiniteQuery({
    queryKey: ["media-data", deleteMode],
    queryFn: ({ pageParam = 0 }) => fetchMedia(pageParam, deleteMode),
    initialPageParam: 0,
    getNextPageParam: (lastPage, pages) =>
      lastPage.hasMore ? pages.length : undefined,
  });

  const deleteMutation = useDeleteMutation("media-data", "/api/media/delete");

  /** --------------------------
   * Handlers
   * -------------------------- */
  const handleDelete = (ids, mode) => {
    let confirmDelete = true;
    if (mode === "PD") {
      confirmDelete = confirm(
        "Are you sure you want to delete this permanently?"
      );
    }
    if (!confirmDelete) return;

    deleteMutation.mutate({ ids, deleteType: mode });
    setSelectAll(false);
    setSelectedMedia([]);
  };
  const handleImageClick = (id) => {
    if (selectedMedia.length > 0) {
      setSelectedMedia((prev) =>
        prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
      );
    }
  };

  const handleCopyLink = async (link) => {
    await navigator.clipboard.writeText(link);
    showToast("success", "Link copied to clipboard");
  };
  const handleDetails = async (media) => {
    await setdetailMedia(media);
    await setModalOpen(true);
  };

  const handleCheck = (id) => {
    setSelectedMedia((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSelectAll = () => setSelectAll((prev) => !prev);

  // Sync selectAll with current page data
  useEffect(() => {
    if (selectAll && data?.pages) {
      const ids = data.pages.flatMap((page) =>
        page.mediaData.map((m) => m._id)
      );
      setSelectedMedia(ids);
    } else {
      setSelectedMedia([]);
    }
  }, [selectAll, data]);

  /** --------------------------
   * UI
   * -------------------------- */
  return (
    <div>
      <BreadCrumb BreadCrumbData={BreadCrumbData} />

      <Card className="py-0 rounded shadow-sm">
        {/* Header */}
        <CardHeader className="pt-3 px-3 border-b [.border-b]:pb-2">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-xl uppercase">
              {deleteMode === "SD" ? "Media" : "Trash"}
            </h4>
            <div className="flex items-center gap-5">
              {deleteMode === "SD" ? (
                <Button type="button" variant="destructive" asChild>
                  <Link href={`${admin_media}?trash=media`}>Trash</Link>
                </Button>
              ) : (
                <Button type="button" variant="secondary" asChild>
                  <Link href={admin_media}>Back To Media</Link>
                </Button>
              )}
              {deleteMode === "SD" && <UploadMidea queryClient={queryClient} />}
            </div>
          </div>
        </CardHeader>

        {/* Content */}
        <CardContent className="p-3 space-y-4">
          {/* Loading & Error states */}
          {status === "loading" && <p>Loading...</p>}
          {status === "error" && (
            <p className="text-red-500">
              Error loading media: {error?.message}
            </p>
          )}

          {/* Bulk actions */}
          {selectedMedia.length > 0 && (
            <div
              className="py-2 px-3 mb-3 rounded flex justify-between items-center
               bg-violet-100 dark:bg-violet-900/40
               text-gray-800 dark:text-gray-100"
            >
              <div className="flex items-center justify-around gap-2">
                <Label className="cursor-pointer flex items-center gap-2">
                  <Checkbox
                    className="border-primary cursor-pointer"
                    checked={selectAll}
                    onCheckedChange={handleSelectAll}
                  />
                  Select All
                </Label>
                <span>({selectedMedia.length}) Selected</span>
              </div>

              <div className="flex gap-2">
                {deleteMode === "SD" ? (
                  <Button
                    className="cursor-pointer"
                    variant="destructive"
                    onClick={() => handleDelete(selectedMedia, "SD")}
                  >
                    Move To Trash
                  </Button>
                ) : (
                  <>
                    <Button
                      className="bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700"
                      onClick={() => handleDelete(selectedMedia, "RSD")}
                    >
                      Restore
                    </Button>
                    <Button
                      variant="destructive"
                      className="dark:bg-red-700 dark:hover:bg-red-800"
                      onClick={() => handleDelete(selectedMedia, "PD")}
                    >
                      Delete Forever
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Media grid */}
          {data?.pages.map((page, i) => (
            <div
              key={i}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
            >
              {page?.mediaData?.map((media) => (
                <div
                  onClick={() => handleImageClick(media._id)}
                  key={media._id}
                  className="relative border rounded-lg p-2 shadow-sm hover:shadow-md group transition"
                >
                  {/* Media preview */}
                  {/\.(jpeg|jpg|png|gif)$/i.test(media.secure_url) ? (
                    <Image
                      src={media.secure_url}
                      width={300}
                      height={300}
                      alt={media.name || "Media"}
                      className="w-full object-cover transition sm:h-[200px] h-[150px]"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-32 bg-gray-100 text-gray-600">
                      {media.name || "File"}
                    </div>
                  )}

                  {/* Overlay */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-30 bg-black z-20 transition pointer-events-none"></div>

                  {/* Checkbox */}
                  <div className="absolute top-2 left-2 z-40">
                    <Checkbox
                      checked={selectedMedia.includes(media._id)}
                      onCheckedChange={() => handleCheck(media._id)}
                      className="border-primary w-5 h-5 cursor-pointer"
                    />
                  </div>

                  {/* Dropdown actions */}
                  <div className="absolute top-2 right-2 z-40">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <MoreVertical className="w-6 h-6 text-white bg-black/45 cursor-pointer rounded" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {deleteMode === "SD" ? (
                          <>
                            <DropdownMenuItem
                              onClick={() => handleDetails(media)}
                            >
                              Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleCopyLink(media.secure_url)}
                            >
                              Copy Link
                            </DropdownMenuItem>
                          </>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => handleDelete([media._id], "RSD")}
                          >
                            Restore
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => handleDelete([media._id], deleteMode)}
                        >
                          {deleteMode === "SD"
                            ? "Move To Trash"
                            : "Delete Forever"}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Media ID */}
                  <p className="mt-2 text-sm truncate"></p>
                </div>
              ))}
            </div>
          ))}

          {/* Pagination */}
          {hasNextPage && (
            <div className="flex justify-center mt-4">
              <Button
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? "Loading more..." : "Load More"}
              </Button>
            </div>
          )}

          {!hasNextPage && status === "success" && (
            <p className="text-center text-gray-500 text-sm mt-4">
              No more media
            </p>
          )}
          <div className="flex fixed justify-center w-screen overflow-hidden items-center h-screen">
            {/* Modal controlled by state */}
            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
              <DialogContent className="w-full max-w-6xl p-8">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold">
                    Details View
                  </DialogTitle>
                </DialogHeader>

                {!detailMedia ? (
                  <p>No media found</p>
                ) : (
                  <div className="gap-10">
                    {/* Image */}
                    <div className="flex-shrink-0">
                      <Image
                        src={detailMedia.secure_url}
                        width={400}
                        height={500}
                        alt={detailMedia.name || "Media"}
                        className="rounded-xl shadow-lg object-cover w-full max-w-md h-auto"
                      />
                    </div>

                    {/* Text info */}
                    <div className="flex flex-row justify-between items-center   text-base break-words max-w-full">
                      <p className="font-medium mt-2">
                        <strong>Added By:</strong>
                        <span className="text-gray-700 dark:text-gray-100 break-all">
                          {" "}
                          {detailMedia.AddedBy || "Admin"}
                        </span>
                      </p>

                      <p className="font-medium">
                        <strong>CreatedAt:</strong>{" "}
                        <span>
                          {new Date(detailMedia.createdAt).toLocaleDateString(
                            "en-GB"
                          )}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center ">
                      <a
                        className="text-blue-400 text-xl hover:underline"
                        href={detailMedia.secure_url}
                        target="_blank"
                      >
                        Go To Link
                      </a>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaPage;
