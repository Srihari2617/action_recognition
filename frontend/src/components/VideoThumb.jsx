import { Film } from "lucide-react";
import { videoUrl } from "../services/videoService";

// preload="metadata" + #t=0.5 makes the browser show a frame without downloading the whole file
export default function VideoThumb({ id, className = "h-12 w-20" }) {
  return (
    <div className={`relative shrink-0 overflow-hidden rounded-md bg-slate-200 dark:bg-slate-800 ${className}`}>
      <Film size={16} className="absolute inset-0 m-auto text-slate-400" />
      <video src={`${videoUrl(id)}#t=0.5`} preload="metadata" muted playsInline className="relative h-full w-full object-cover" />
    </div>
  );
}
