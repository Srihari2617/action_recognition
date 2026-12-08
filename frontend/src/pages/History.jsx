import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { History as HistoryIcon, Search, Upload } from "lucide-react";
import { deleteAnalysis, listAnalyses } from "../services/videoService";
import useAsync from "../hooks/useAsync";
import useDebounce from "../hooks/useDebounce";
import { getErrorMessage } from "../utils/format";
import PageHeader from "../components/PageHeader";
import AnalysisTable from "../components/AnalysisTable";
import Pagination from "../components/Pagination";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";
import Alert from "../components/Alert";
import { PageLoader } from "../components/Spinner";

const PAGE_SIZE = 8;

export default function History() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState(null); // analysis awaiting delete confirmation
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const debounced = useDebounce(search);

  // New search term -> back to page 1
  useEffect(() => setPage(1), [debounced]);

  const { data, loading, error, reload } = useAsync(
    () => listAnalyses({ page, limit: PAGE_SIZE, search: debounced }),
    [page, debounced]
  );

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteAnalysis(target._id);
      setTarget(null);
      // If the last item of a page was removed, step back one page
      if (data.items.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      setDeleteError(getErrorMessage(err));
      setTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const noData = data && data.total === 0;

  return (
    <>
      <PageHeader
        title="Analysis history"
        description="Every video you have analysed."
        action={<Link to="/upload" className="btn-primary"><Upload size={16} /> New analysis</Link>}
      />

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search by file name or action" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search analyses" />
      </div>

      <Alert type="error" className="mb-4">{error || deleteError}</Alert>

      <div className="card">
        {loading && !data && <PageLoader />}

        {noData && (
          <EmptyState
            icon={HistoryIcon}
            title={debounced ? "No matching analyses" : "No analyses yet"}
            description={debounced ? "Try a different file name or action." : "Videos you analyse will show up here."}
            action={!debounced && <Link to="/upload" className="btn-primary">Analyse a video</Link>}
          />
        )}

        {data && data.total > 0 && (
          <div className={loading ? "opacity-60 transition-opacity" : ""}>
            <AnalysisTable items={data.items} onDelete={setTarget} />
            <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onChange={setPage} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(target)}
        busy={deleting}
        title="Delete this analysis?"
        message={target ? `"${target.originalFilename}" and its results will be permanently removed.` : ""}
        onConfirm={confirmDelete}
        onCancel={() => setTarget(null)}
      />
    </>
  );
}
