import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Logo from "../components/Logo";
import { PageLoader } from "../components/Spinner";

// Centered card used by login and register. Logged-in users are sent to the dashboard.
export default function AuthLayout() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to="/" replace />;
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <Logo className="mb-8" />
      <div className="card w-full max-w-md p-6 sm:p-8">
        <Outlet />
      </div>
      <p className="mt-6 max-w-sm text-center text-xs text-slate-500">
        Video action recognition powered by TimeSformer, trained on the Kinetics-400 dataset.
      </p>
    </div>
  );
}
