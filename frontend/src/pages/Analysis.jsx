import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, Trash2 } from "lucide-react";
import { deleteAnalysis, getAnalysis, videoUrl } from "../services/videoService";
import useAsync from "../hooks/useAsync";
import { LOW_CONFIDENCE, formatBytes, formatDate, formatDuration, formatPercent, getErrorMessage } from "../utils/format";
import Alert from "../components/Alert";
import StatusBadge from "../components/StatusBadge";
import ConfidenceBars from "../components/ConfidenceBars";
import ConfirmDialog from "../components/ConfirmDialog";
import ModelNotice from "../components/ModelNotice";
import { PageLoader } from "../components/Spinner";

const Meta = ({ label, value }) => (
  <div>
    <dt className="text-xs text-slate-500">{label}</dt>
    <dd className="mt-0.5 break-words text-sm font-medium">{value}</dd>
  </div>
);

export default function Analysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: a, loading, error, reload } = useAsync(() => getAnalysis(id), [id]);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const remove = async () => {
    setDeleting(true);
    try {
      await deleteAnalysis(id);
      navigate("/history", { replace: true });
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setDeleting(false);
      setConfirming(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error) return (
    <div className="space-y-4">
      <Alert type="error">{error}</Alert>
      <Link to="/history" className="btn-secondary">Back to history</Link>
    </div>
  );

  const top = a.predictions?.[0];
  const unsure = top && top.confidence < LOW_CONFIDENCE;

  return (
    <>
      <Link to="/history" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-100">
        <ArrowLeft size={14} /> Back to history
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl" title={a.originalFilename}>{a.originalFilename}</h1>
          <StatusBadge status={a.status} />
        </div>
        <button className="btn-secondary text-red-600 dark:text-red-400" onClick={() => setConfirming(true)}>
          <Trash2 size={16} /> Delete
        </button>
      </div>

      <Alert type="error" className="mb-4">{deleteError}</Alert>

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <div className="card overflow-hidden">
            <video src={videoUrl(a._id)} controls preload="metadata" className="aspect-video w-full bg-black" />
          </div>

          <dl className="card grid grid-cols-2 gap-5 p-5 sm:grid-cols-3">
            <Meta label="File name" value={a.originalFilename} />
            <Meta label="Duration" value={formatDuration(a.duration)} />
            <Meta label="File size" value={formatBytes(a.fileSize)} />
            <Meta label="Analysed on" value={formatDate(a.createdAt)} />
            <Meta label="Processing time" value={a.processingTime != null ? formatDuration(a.processingTime) : "-"} />
            <Meta label="Model" value="TimeSformer (K400)" />
          </dl>
        </div>

        <div className="space-y-4 lg:col-span-2">
          {a.status === "FAILED" && (
            <Alert type="error">
              <p className="font-medium">Analysis failed</p>
              <p className="mt-0.5">{a.errorMessage || "Unknown error."}</p>
            </Alert>
          )}

          {(a.status === "PENDING" || a.status === "PROCESSING") && (
            <Alert type="info">
              <p>This analysis has not finished. If it stays like this, the server may have stopped mid-way; delete it and try again.</p>
              <button className="mt-2 font-medium underline" onClick={reload}>Refresh</button>
            </Alert>
          )}

          {a.status === "COMPLETED" && top && (
            <>
              <div className="card p-5">
                <p className="text-xs uppercase tracking-wide text-slate-500">Top predicted action</p>
                <p className="mt-2 text-2xl font-semibold">{top.action}</p>
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <Clock size={14} className="text-slate-400" />
                  <span className="text-slate-500">Model confidence</span>
                  <span className="font-semibold text-brand-600 dark:text-brand-100">{formatPercent(top.confidence)}</span>
                </div>
                {unsure && (
                  <Alert type="info" className="mt-4">
                    Low confidence. The model is not sure about this clip, so treat this prediction with caution.
                  </Alert>
                )}
              </div>

              <div className="card p-5">
                <h2 className="mb-4 font-semibold">Top {a.predictions.length} predictions</h2>
                <ConfidenceBars predictions={a.predictions} />
                <ul className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
                  {a.predictions.map((p) => (
                    <li key={p.action} className="flex justify-between py-2">
                      <span>{p.action}</span>
                      <span className="tabular-nums text-slate-500">{formatPercent(p.confidence)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <ModelNotice />
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        busy={deleting}
        title="Delete this analysis?"
        message="The video file and its results will be permanently removed."
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
