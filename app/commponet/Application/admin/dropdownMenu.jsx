import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";

import { MoreVertical, MoreHorizontal } from "lucide-react";
import { admin_media_edit } from "@/routes/websiteRoute";
import { Button } from "@/components/ui/button";
import { showToast } from "../tostify";

const MediaDropdownMenu = ({ ThisId, ThisUrl, deleteType, onClick }) => {
  // Handle Link Copy
  const handleCopyLink = async (link) => {
    await navigator.clipboard.writeText(link);
    showToast("success", "Link Copied to clipboard");
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <MoreVertical className="w-full h-full text-white bg-black/45  cursor-pointer rounded"></MoreVertical>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-fit">
        <DropdownMenuItem asChild>
          <Link href={admin_media_edit(ThisId)}>Edit </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <span onClick={() => handleCopyLink(ThisUrl)}>Copy Link </span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <span onClick={() => onClick}>
            {" "}
            {deleteType === "SD" ? "Move To Trash" : "Delete ForEver"}{" "}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export { MediaDropdownMenu };
