import { Activity } from "lucide-react";

export default function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="rounded-lg bg-brand-600 p-1.5 text-white">
        <Activity size={18} />
      </div>
      <span className="text-base font-semibold tracking-tight">ActionLens</span>
    </div>
  );
}
