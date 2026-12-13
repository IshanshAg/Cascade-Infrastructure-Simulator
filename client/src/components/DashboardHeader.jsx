import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Workflow, LogOut } from "lucide-react";

import useAuthStore from "../store/auth.store";
import useProjectStore from "../store/project.store";

export default function DashboardHeader() {
    const navigate = useNavigate();

    const user = useAuthStore(state => state.user);
    const logout = useAuthStore(state => state.logout);
    const resetProjects = useProjectStore(state => state.reset);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogout = async () => {
        setLoading(true);
        setError("");

        try {
            await logout();

            resetProjects();

            navigate("/login", { replace: true });
        } catch {
            setError("Unable to sign out.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <header className="border-b border-slate-800
                           bg-[#0d1117]">

            <div className="max-w-7xl mx-auto px-6 py-4
                            flex items-center justify-between">

                <button
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-3"
                >
                    <Workflow aria-hidden="true"
                        size={24}
                        className="text-blue-400"
                    />

                    <span className="font-semibold tracking-tight">
                        Cascade
                    </span>
                </button>

                <div className="flex items-center gap-4">

                    <div className="hidden sm:block text-right">
                        <p className="text-sm font-medium">
                            {user?.name}
                        </p>

                        <p className="text-xs text-slate-400">
                            {user?.email}
                        </p>
                    </div>

                    <div className="w-8 h-8 rounded-full
                                    bg-slate-800 flex items-center
                                    justify-center text-sm">
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>

                    <button
                        onClick={handleLogout}
                        aria-busy={loading} disabled={loading}
                        title="Sign out"
                        aria-label="Sign out"
                        className="text-slate-400 hover:text-white
                                   p-2 disabled:opacity-50"
                    >
                        <LogOut aria-hidden="true" size={18} />
                    </button>

                </div>

            </div>

            {error && (
                <p role="alert" className="text-red-400 text-sm
                                          px-6 pb-3">
                    {error}
                </p>
            )}

        </header>
    );
}