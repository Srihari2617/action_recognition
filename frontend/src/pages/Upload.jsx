import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CloudUpload, FileVideo, X } from "lucide-react";
import { analyzeVideo } from "../services/videoService";
import { MAX_VIDEO_MB, formatBytes, getErrorMessage, validateVideoFile } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Alert from "../components/Alert";
import { Spinner } from "../components/Spinner";

export default function Upload() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [failedId, setFailedId] = useState(null);
  const [phase, setPhase] = useState("idle"); // idle | uploading | analysing
  const [progress, setProgress] = useState(0);

  const busy = phase !== "idle";

  // Create and clean up the local preview URL
  useEffect(() => {
    if (!file) return setPreviewUrl(null);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const choose = (selected) => {
    if (busy) return;
    const problem = validateVideoFile(selected);
    setError(problem || "");
    setFailedId(null);
    setFile(problem ? null : selected);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    choose(e.dataTransfer.files?.[0]);
  };

  const submit = async () => {
    if (busy || !file) return; // blocks duplicate submissions
    setError("");
    setFailedId(null);
    setProgress(0);
    setPhase("uploading");
    try {
      const analysis = await analyzeVideo(file, (p) => {
        setProgress(p);
        if (p >= 100) setPhase("analysing");
      });
      navigate(`/analysis/${analysis._id}`);
    } catch (err) {
      setError(getErrorMessage(err, "Analysis failed."));
      setFailedId(err.response?.data?.analysis?._id || null);
      setPhase("idle");
    }
  };

  return (
    <>
      <PageHeader title="Analyse a video" description={`Upload an MP4 (up to ${MAX_VIDEO_MB} MB) to identify the human action in it.`} />

      <div className="mx-auto max-w-2xl space-y-5">
        {error && (
          <Alert type="error">
            {error}
            {failedId && <> <Link to={`/analysis/${failedId}`} className="font-medium underline">View the failed analysis</Link>.</>}
          </Alert>
        )}

        {!file ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            className={`flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed px-6 py-16 text-center transition-colors ${
              dragging ? "border-brand-500 bg-brand-50 dark:bg-brand-600/10" : "border-slate-300 hover:border-brand-500 dark:border-slate-700"
            }`}
          >
            <div className="mb-4 rounded-full bg-brand-50 p-3 text-brand-600 dark:bg-brand-600/15"><CloudUpload size={26} /></div>
            <p className="font-medium">Drag and drop your video here</p>
            <p className="mt-1 text-sm text-slate-500">or click to browse files</p>
            <p className="mt-4 text-xs text-slate-500">MP4 only, up to {MAX_VIDEO_MB} MB. Clips of 3 to 30 seconds work best.</p>
            <input ref={inputRef} type="file" accept="video/mp4,.mp4" className="hidden" onChange={(e) => { choose(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <video src={previewUrl} controls className="aspect-video w-full bg-black" />
            <div className="flex items-center gap-3 p-4">
              <FileVideo className="shrink-0 text-slate-400" size={20} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium" title={file.name}>{file.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
              </div>
              <button className="btn-secondary px-2.5" onClick={() => setFile(null)} disabled={busy} aria-label="Remove video"><X size={16} /></button>
            </div>

            {busy && (
              <div className="border-t border-slate-200 p-4 dark:border-slate-800" role="status">
                <div className="mb-2 flex items-center gap-2 text-sm">
                  <Spinner size={14} />
                  {phase === "uploading" ? `Uploading... ${progress}%` : "Analysing with TimeSformer. This can take a minute on CPU."}
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-brand-600 transition-all ${phase === "analysing" ? "w-full animate-pulse" : ""}`}
                    style={phase === "uploading" ? { width: `${progress}%` } : undefined}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <button className="btn-primary w-full py-2.5" onClick={submit} disabled={!file || busy}>
          {busy ? <><Spinner size={16} /> Processing...</> : "Analyse video"}
        </button>
      </div>
    </>
  );
}
