import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";
import { Cloud, ImageIcon, Lock, Plus, Upload, VideoIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob, type MediaItem, MediaType } from "../backend";
import MediaCard from "../components/MediaCard";
import ViewerModal from "../components/ViewerModal";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddMediaItem,
  useDeleteMediaItem,
  useGetUserMediaItems,
} from "../hooks/useQueries";

type FilterTab = "all" | "photos" | "videos";

interface UploadProgress {
  filename: string;
  progress: number;
  done: boolean;
}

interface LibraryPageProps {
  userName?: string;
}

export default function LibraryPage({ userName }: LibraryPageProps) {
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<FilterTab>("all");
  const [selectedItem, setSelectedItem] = useState<MediaItem | null>(null);
  const [uploadProgressList, setUploadProgressList] = useState<
    UploadProgress[]
  >([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: mediaItems = [], isLoading } = useGetUserMediaItems();
  const addMedia = useAddMediaItem();
  const deleteMedia = useDeleteMediaItem();

  const filteredItems = mediaItems.filter((item) => {
    if (filter === "photos") return item.mediaType === MediaType.image;
    if (filter === "videos") return item.mediaType === MediaType.video;
    return true;
  });

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const uploadFiles = useCallback(
    async (files: File[]) => {
      const validFiles = files.filter(
        (f) => f.type.startsWith("image/") || f.type.startsWith("video/"),
      );
      if (!validFiles.length) {
        toast.error("Please select image or video files.");
        return;
      }

      const initialProgress = validFiles.map((f) => ({
        filename: f.name,
        progress: 0,
        done: false,
      }));
      setUploadProgressList(initialProgress);

      await Promise.all(
        validFiles.map(async (file, index) => {
          try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            const blob = ExternalBlob.fromBytes(bytes).withUploadProgress(
              (pct) => {
                setUploadProgressList((prev) =>
                  prev.map((p, i) =>
                    i === index ? { ...p, progress: pct } : p,
                  ),
                );
              },
            );
            const mediaType = file.type.startsWith("image/")
              ? MediaType.image
              : MediaType.video;
            await addMedia.mutateAsync({
              blob,
              filename: file.name,
              mediaType,
              mimeType: file.type,
              fileSize: BigInt(file.size),
            });
            setUploadProgressList((prev) =>
              prev.map((p, i) =>
                i === index ? { ...p, done: true, progress: 100 } : p,
              ),
            );
          } catch (_err) {
            toast.error(`Failed to upload ${file.name}`);
          }
        }),
      );

      setTimeout(() => setUploadProgressList([]), 1500);
      toast.success(
        `${validFiles.length} file${validFiles.length > 1 ? "s" : ""} uploaded!`,
      );
    },
    [addMedia],
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      uploadFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = () => setIsDragging(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files) {
      uploadFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleDelete = async (id: string) => {
    await deleteMedia.mutateAsync(id);
    toast.success("Deleted.");
  };

  const isUploading = uploadProgressList.length > 0;
  const overallProgress =
    uploadProgressList.length > 0
      ? uploadProgressList.reduce((sum, p) => sum + p.progress, 0) /
        uploadProgressList.length
      : 0;

  const shimmerStyle = (i: number) => ({
    backgroundSize: "200% 100%",
    animationDelay: `${i * 0.1}s`,
  });

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-glow">
              <Lock size={14} className="text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">
              MyMedia Vault
            </span>
          </div>
          <div className="flex items-center gap-3">
            {userName && (
              <span className="text-sm text-muted-foreground hidden sm:block">
                {userName}
              </span>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-xs"
            >
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        {/* Upload area + controls */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold">Your Library</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {mediaItems.length} item{mediaItems.length !== 1 ? "s" : ""}{" "}
              stored
            </p>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
            <Button
              data-ocid="library.upload_button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="gap-2 shadow-glow"
            >
              {isUploading ? (
                <Cloud size={16} className="animate-pulse" />
              ) : (
                <Plus size={16} />
              )}
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
          </div>
        </div>

        {/* Upload Progress */}
        <AnimatePresence>
          {isUploading && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-card border border-border rounded-xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">
                  Uploading {uploadProgressList.length} file
                  {uploadProgressList.length > 1 ? "s" : ""}...
                </span>
                <span className="text-muted-foreground">
                  {Math.round(overallProgress)}%
                </span>
              </div>
              <Progress value={overallProgress} className="h-1.5" />
              <div className="space-y-1">
                {uploadProgressList.map((p) => (
                  <div
                    key={p.filename}
                    className="flex items-center gap-2 text-xs text-muted-foreground"
                  >
                    <div
                      className={`w-1.5 h-1.5 rounded-full ${p.done ? "bg-primary" : "bg-muted-foreground animate-pulse"}`}
                    />
                    <span className="truncate flex-1">{p.filename}</span>
                    <span>
                      {p.done ? "Done" : `${Math.round(p.progress)}%`}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drag & Drop Zone — shown when no items and not uploading */}
        {!isLoading && mediaItems.length === 0 && !isUploading && (
          <motion.div
            data-ocid="library.dropzone"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`border-2 border-dashed rounded-2xl p-16 text-center transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-border/60 hover:border-primary/40"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div data-ocid="library.empty_state" className="space-y-4">
              <div className="flex justify-center gap-6 text-muted-foreground/40">
                <ImageIcon size={48} />
                <VideoIcon size={48} />
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-foreground">
                  Drop your media here
                </p>
                <p className="text-muted-foreground mt-1">
                  or{" "}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-primary hover:underline font-medium"
                  >
                    browse to upload
                  </button>{" "}
                  photos and videos
                </p>
              </div>
              <p className="text-xs text-muted-foreground">
                Supports JPG, PNG, GIF, MP4, MOV, and more
              </p>
            </div>
          </motion.div>
        )}

        {/* Inline dropzone when items exist */}
        {mediaItems.length > 0 && (
          <div
            data-ocid="library.dropzone"
            className={`border border-dashed rounded-xl p-4 transition-colors ${
              isDragging ? "border-primary bg-primary/5" : "border-border/30"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <p className="text-center text-xs text-muted-foreground">
              <Upload size={12} className="inline mr-1" />
              Drop files here to upload
            </p>
          </div>
        )}

        {/* Tabs */}
        {mediaItems.length > 0 && (
          <Tabs value={filter} onValueChange={(v) => setFilter(v as FilterTab)}>
            <TabsList className="bg-muted/50">
              <TabsTrigger data-ocid="library.tab" value="all">
                All ({mediaItems.length})
              </TabsTrigger>
              <TabsTrigger data-ocid="library.tab" value="photos">
                <ImageIcon size={13} className="mr-1.5" />
                Photos (
                {
                  mediaItems.filter((m) => m.mediaType === MediaType.image)
                    .length
                }
                )
              </TabsTrigger>
              <TabsTrigger data-ocid="library.tab" value="videos">
                <VideoIcon size={13} className="mr-1.5" />
                Videos (
                {
                  mediaItems.filter((m) => m.mediaType === MediaType.video)
                    .length
                }
                )
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {/* Loading state */}
        {isLoading && (
          <div
            data-ocid="library.loading_state"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          >
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: static skeleton list
                key={i}
                className="aspect-square rounded-xl animate-shimmer"
                style={shimmerStyle(i)}
              />
            ))}
          </div>
        )}

        {/* Media Grid */}
        {!isLoading && filteredItems.length > 0 && (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
            initial="hidden"
            animate="visible"
            variants={{
              visible: { transition: { staggerChildren: 0.05 } },
              hidden: {},
            }}
          >
            <AnimatePresence>
              {filteredItems.map((item, index) => (
                <MediaCard
                  key={item.id}
                  item={item}
                  index={index + 1}
                  onClick={() => setSelectedItem(item)}
                  onDelete={() => handleDelete(item.id)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Empty filtered state */}
        {!isLoading && mediaItems.length > 0 && filteredItems.length === 0 && (
          <div
            data-ocid="library.empty_state"
            className="text-center py-20 text-muted-foreground"
          >
            <p className="font-display text-lg">No {filter} yet</p>
            <p className="text-sm mt-1">Upload some to get started</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>

      {/* Viewer Modal */}
      <ViewerModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onDelete={async (id) => {
          await handleDelete(id);
          setSelectedItem(null);
        }}
      />
    </div>
  );
}
