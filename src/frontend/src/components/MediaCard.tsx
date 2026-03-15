import { Button } from "@/components/ui/button";
import { Play, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { type MediaItem, MediaType } from "../backend";

function formatFileSize(bytes: bigint): string {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

interface MediaCardProps {
  item: MediaItem;
  index: number;
  onClick: () => void;
  onDelete: () => void;
}

export default function MediaCard({
  item,
  index,
  onClick,
  onDelete,
}: MediaCardProps) {
  const isVideo = item.mediaType === MediaType.video;
  const url = item.blob.getDirectURL();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <motion.div
      data-ocid={`media.item.${index}`}
      variants={{
        hidden: { opacity: 0, scale: 0.95, y: 8 },
        visible: { opacity: 1, scale: 1, y: 0 },
      }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="group relative rounded-xl overflow-hidden bg-card border border-border/50 media-card-hover cursor-pointer"
      onClick={onClick}
    >
      {/* Thumbnail */}
      <div className="aspect-square relative">
        {isVideo ? (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-muted to-background" />
            <div className="relative z-10 w-12 h-12 rounded-full bg-foreground/10 backdrop-blur-sm flex items-center justify-center border border-border/50">
              <Play
                size={20}
                className="text-foreground ml-0.5"
                fill="currentColor"
              />
            </div>
          </div>
        ) : (
          <img
            src={url}
            alt={item.filename}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-background/40 opacity-0 group-hover:opacity-100 transition-opacity" />

        {/* Delete button */}
        <Button
          data-ocid={`media.delete_button.${index}`}
          variant="destructive"
          size="icon"
          className="absolute top-2 right-2 w-7 h-7 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
          onClick={handleDelete}
        >
          <Trash2 size={13} />
        </Button>

        {/* Video badge */}
        {isVideo && (
          <div className="absolute bottom-2 left-2 bg-background/70 backdrop-blur-sm text-xs px-2 py-0.5 rounded-full border border-border/50 text-foreground/80">
            VIDEO
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-3 py-2 border-t border-border/40">
        <p className="text-xs font-medium truncate text-foreground/90">
          {item.filename}
        </p>
        <p className="text-xs text-muted-foreground">
          {formatFileSize(item.fileSize)}
        </p>
      </div>
    </motion.div>
  );
}
