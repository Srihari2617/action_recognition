import { Children } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";

const STYLES = {
  error: ["border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300", AlertCircle],
  success: ["border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300", CheckCircle2],
  info: ["border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300", Info],
};

export default function Alert({ type = "info", children, className = "" }) {
  const hasContent = Children.toArray(children).some((child) =>
    typeof child === "string" ? child.trim().length > 0 : Boolean(child)
  );
  if (!hasContent) return null;
  const [style, Icon] = STYLES[type];
  return (
    <div role={type === "error" ? "alert" : "status"} className={`flex gap-2.5 rounded-lg border p-3 text-sm ${style} ${className}`}>
      <Icon size={16} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
