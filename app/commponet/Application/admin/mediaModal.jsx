"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2 } from "lucide-react";
import axios from "axios";

export default function MediaSelectionModal({
  open,
  onClose,
  onSelect,
  clearAll,
}) {
  const [media, setMedia] = useState([]);
  const [selected, setSelected] = useState([]);
  const [limit, setLimit] = useState(10);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const fetchMedia = async () => {
    try {
      const res = await axios.get(`/api/products/medialist?limit=${limit}`);
      if (res.data.success) {
        const data = res.data.mediaData;
        setMedia(data);
        setHasMore(res.data.hasMore);
      }
    } catch (err) {
      console.error("Failed to load media", err);
    } finally {
      setLoading(false);
    }
  };
  const loadMore = () => {
    setLimit((prevLimit) => prevLimit + 10); // increase limit by 10
  };

  useEffect(() => {
    if (open) fetchMedia();
  }, [open, limit]);

  useEffect(() => {
    if (clearAll) {
      setSelected([]);
    }
  }, [clearAll]);

  const toggleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClear = () => setSelected([]);

  const handleSelect = () => {
    const selectedItems = media.filter((item) => selected.includes(item._id));
    onSelect(selectedItems);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="!max-w-none w-[95vw] sm:w-[90vw] lg:w-[80vw] ">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            Media Selection
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="h-[70vh]">
          {loading && media.length === 0 ? (
            <div className="flex justify-center items-center h-60">
              <Loader2 className="animate-spin w-6 h-6" />
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-4 p-4">
              {media.map((item, index) => (
                <Card
                  key={index}
                  className={`relative cursor-pointer border ${
                    selected.includes(item._id) ? "border-primary" : ""
                  }`}
                  onClick={() => toggleSelect(item._id)}
                >
                  <div className="absolute top-2 left-2 z-10">
                    <Checkbox checked={selected.includes(item._id)} />
                  </div>
                  <div className="aspect-square w-full h-full">
                    <Image
                      src={item.secure_url}
                      alt="media"
                      width={300}
                      height={300}
                      className="w-full h-full object-cover rounded-md"
                    />
                  </div>
                </Card>
              ))}
            </div>
          )}

          {hasMore && !loading && (
            <div className="flex justify-center py-4">
              <Button variant="outline" onClick={() => loadMore()}>
                Load More
              </Button>
            </div>
          )}
        </ScrollArea>

        <div className="flex justify-between items-center mt-4 ">
          <Button
            variant="destructive"
            className="hover:opacity-70"
            onClick={handleClear}
          >
            Clear All
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={handleSelect}>Save</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
