import { Loader2 } from "lucide-react";

export const Spinner = ({ size = 18 }) => <Loader2 size={size} className="animate-spin" aria-hidden />;

export const PageLoader = ({ label = "Loading..." }) => (
  <div className="flex min-h-[40vh] items-center justify-center gap-2 text-sm text-slate-500" role="status">
    <Spinner /> {label}
  </div>
);
