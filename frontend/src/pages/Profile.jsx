import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { updateProfile } from "../services/userService";
import { formatDate, getErrorMessage } from "../utils/format";
import PageHeader from "../components/PageHeader";
import Alert from "../components/Alert";
import { Spinner } from "../components/Spinner";

// Small helper so both forms share the same busy/error/success handling
function useSubmit(action) {
  const [state, setState] = useState({ busy: false, error: "", success: "" });
  const submit = async (e) => {
    e.preventDefault();
    if (state.busy) return;
    setState({ busy: true, error: "", success: "" });
    try {
      setState({ busy: false, error: "", success: await action() });
    } catch (err) {
      setState({ busy: false, error: err.isAxiosError ? getErrorMessage(err) : err.message, success: "" });
    }
  };
  return { ...state, submit };
}

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });

  const nameForm = useSubmit(async () => {
    const data = await updateProfile({ name });
    setUser(data.user);
    return "Name updated.";
  });

  const passwordForm = useSubmit(async () => {
    if (pw.newPassword.length < 8) throw new Error("New password must be at least 8 characters.");
    if (pw.newPassword !== pw.confirm) throw new Error("New passwords do not match.");
    await updateProfile({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
    setPw({ currentPassword: "", newPassword: "", confirm: "" });
    return "Password changed.";
  });

  const onPw = (e) => setPw({ ...pw, [e.target.name]: e.target.value });

  return (
    <>
      <PageHeader title="Profile & settings" description="Manage your account details." />

      <div className="mx-auto max-w-2xl space-y-6">
        <form onSubmit={nameForm.submit} className="card space-y-4 p-6">
          <h2 className="font-semibold">Profile</h2>
          <Alert type="error">{nameForm.error}</Alert>
          <Alert type="success">{nameForm.success}</Alert>
          <div>
            <label htmlFor="name" className="label">Name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={60} />
          </div>
          <div>
            <label htmlFor="email" className="label">Email</label>
            <input id="email" className="input bg-slate-50 dark:bg-slate-800" value={user.email} disabled />
          </div>
          <p className="text-xs text-slate-500">Member since {formatDate(user.createdAt, false)}</p>
          <button className="btn-primary" disabled={nameForm.busy || name.trim() === user.name}>
            {nameForm.busy && <Spinner size={14} />} Save changes
          </button>
        </form>

        <form onSubmit={passwordForm.submit} className="card space-y-4 p-6">
          <h2 className="font-semibold">Change password</h2>
          <Alert type="error">{passwordForm.error}</Alert>
          <Alert type="success">{passwordForm.success}</Alert>
          <div>
            <label htmlFor="currentPassword" className="label">Current password</label>
            <input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" className="input" value={pw.currentPassword} onChange={onPw} required />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="newPassword" className="label">New password</label>
              <input id="newPassword" name="newPassword" type="password" autoComplete="new-password" className="input" value={pw.newPassword} onChange={onPw} required />
            </div>
            <div>
              <label htmlFor="confirm" className="label">Confirm new password</label>
              <input id="confirm" name="confirm" type="password" autoComplete="new-password" className="input" value={pw.confirm} onChange={onPw} required />
            </div>
          </div>
          <button className="btn-primary" disabled={passwordForm.busy}>
            {passwordForm.busy && <Spinner size={14} />} Update password
          </button>
        </form>

        <div className="card flex items-center justify-between p-6">
          <div>
            <h2 className="font-semibold">Log out</h2>
            <p className="text-sm text-slate-500">End your session on this device.</p>
          </div>
          <button className="btn-secondary" onClick={() => { logout(); navigate("/login"); }}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>
    </>
  );
}
