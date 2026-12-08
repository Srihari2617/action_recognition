import { Link } from "react-router-dom";
import { formatDate, formatPercent } from "../utils/format";
import StatusBadge from "./StatusBadge";
import VideoThumb from "./VideoThumb";

// Shared by the dashboard (recent) and history pages. `onDelete` is optional.
export default function AnalysisTable({ items, onDelete }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-sm">
        <thead className="border-b border-slate-200 dark:border-slate-800">
          <tr>
            <th className="th">Video</th>
            <th className="th">Predicted action</th>
            <th className="th">Confidence</th>
            <th className="th">Status</th>
            <th className="th">Date</th>
            <th className="th text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {items.map((a) => (
            <tr key={a._id} className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <VideoThumb id={a._id} />
                  <span className="max-w-[180px] truncate font-medium" title={a.originalFilename}>{a.originalFilename}</span>
                </div>
              </td>
              <td className="px-4 py-3">{a.topAction || "-"}</td>
              <td className="px-4 py-3">{a.predictions?.[0] ? formatPercent(a.predictions[0].confidence) : "-"}</td>
              <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
              <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatDate(a.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Link to={`/analysis/${a._id}`} className="btn-secondary px-3 py-1.5">View</Link>
                  {onDelete && (
                    <button className="btn-secondary px-3 py-1.5 text-red-600 dark:text-red-400" onClick={() => onDelete(a)}>
                      Delete
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
