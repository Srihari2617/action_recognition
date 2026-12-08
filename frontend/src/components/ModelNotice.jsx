import { Info } from "lucide-react";

// Shown wherever predictions appear: predictions are model output, not verified facts
export default function ModelNotice() {
  return (
    <div className="flex gap-2.5 rounded-lg bg-slate-100 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-400">
      <Info size={14} className="mt-0.5 shrink-0" />
      <p>
        These are model predictions, not verified facts. TimeSformer can only choose from the 400 action classes in the
        Kinetics-400 dataset, so an activity outside that list may be matched to the closest class.
      </p>
    </div>
  );
}
