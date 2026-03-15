import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar, FileText, HardDrive, Trash2, X } from "lucide-react";
import { useState } from "react";
import { type MediaItem, MediaType } from "../backend";

function formatFileSize(bytes: bigint): string {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(time: bigint): string {
  const ms = Number(time / 1_000_000n);
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

interface ViewerModalProps {
  item: MediaItem | null;
  onClose: () => void;
  onDelete: (id: string) => Promise<void>;
}

export default function ViewerModal({
  item,
  onClose,
  onDelete,
}: ViewerModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  if (!item) return null;

  const isVideo = item.mediaType === MediaType.video;
  const url = item.blob.getDirectURL();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onDelete(item.id);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        data-ocid="viewer.modal"
        className="max-w-4xl w-full p-0 overflow-hidden bg-card border-border/60"
        showCloseButton={false}
      >
        <div className="flex flex-col">
          {/* Media */}
          <div className="relative bg-black flex items-center justify-center min-h-[300px] max-h-[65vh]">
            {isVideo ? (
              // biome-ignore lint/a11y/useMediaCaption: user's own media, captions not applicable
              <video
                src={url}
                controls
                autoPlay
                className="max-h-[65vh] max-w-full w-auto"
              />
            ) : (
              <img
                src={url}
                alt={item.filename}
                className="max-h-[65vh] max-w-full w-auto object-contain"
              />
            )}

            {/* Close button */}
            <Button
              data-ocid="viewer.close_button"
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 w-8 h-8 bg-background/60 hover:bg-background/80 backdrop-blur-sm"
              onClick={onClose}
            >
              <X size={16} />
            </Button>
          </div>

          {/* Info + Actions */}
          <div className="p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <DialogHeader className="text-left">
              <DialogTitle className="font-display text-base font-semibold">
                {item.filename}
              </DialogTitle>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mt-1">
                <span className="flex items-center gap-1.5">
                  <HardDrive size={13} />
                  {formatFileSize(item.fileSize)}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar size={13} />
                  {formatDate(item.uploadedAt)}
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText size={13} />
                  {item.mimeType}
                </span>
              </div>
            </DialogHeader>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  data-ocid="viewer.delete_button"
                  variant="destructive"
                  size="sm"
                  className="gap-2 shrink-0"
                  disabled={isDeleting}
                >
                  <Trash2 size={14} />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-card border-border">
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Delete this file?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    &ldquo;{item.filename}&rdquo; will be permanently removed.
                    This cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="delete.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    data-ocid="delete.confirm_button"
                    onClick={handleDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete permanently
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
