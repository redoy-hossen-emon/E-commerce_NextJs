export const MideaImages = ({
  media,
  handleDelete,
  deleteType,
  selectdMedia,
  setSelectedMedia,
}) => {
  const handleLinkCopy = async (link) => {
    await navigator.clipboard.writeText(link);
    showToast("success", "Link Copied to clipboard");
  };
  return (
    <>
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
      <div className="absolute top-0 left-0 w-full h-full opacity-0 group-hover:opacity-30 z-20 bg-black transition">
        {/* Overlay for hover effect */}
      </div>
      <div className="absolute top-2 right-2 z-30 bg-black opacity-50 cursor-pointer rounded">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <span className="w-7 h-7 flex items-center justify-center rounded bg-black/40 cursor-pointer">
              <MoreVertical className="w-5 h-5 text-white" />
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-fit">
            {deleteType === "SD" && (
              <>
                <DropdownMenuItem className="cursor-pointer">
                  <Link href={admin_media_edit(media._id)}>Edit</Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    handleLinkCopy(media._id);
                  }}
                  className="cursor-pointer"
                >
                  Copy Link
                </DropdownMenuItem>
              </>
            )}
            <DropdownMenuItem className="cursor-pointer">
              {deleteType === "SD" ? "Move to Trash" : "Delete Forever"}{" "}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => setTheme("system")}>
              <span className="mr-2 h-4 w-4"> item</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
};
