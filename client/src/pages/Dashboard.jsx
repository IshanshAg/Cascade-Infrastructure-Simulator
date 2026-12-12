import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Workflow, LogOut, FolderOpen } from "lucide-react";

import useAuthStore from "../store/auth.store";

export default function Dashboard() {
    const navigate = useNavigate();

    const user = useAuthStore(state => state.user);
    const logout = useAuthStore(state => state.logout);

    const [error, setError] = useState("");

    const handleLogout = async () => {
        setError("");

        try {
            await logout();

            navigate("/login", { replace: true });
        } catch {
            setError("Unable to sign out. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-[#0d1117]">

            <header className="border-b border-slate-800
                               px-6 py-4 flex items-center
                               justify-between">

                <div className="flex items-center gap-3">
                    <Workflow
                        size={24}
                        className="text-blue-400"
                    />

                    <span className="font-semibold">
                        Cascade
                    </span>
                </div>

                <div className="flex items-center gap-5">

                    <span className="text-sm text-slate-400">
                        {user?.name}
                    </span>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2
                                   text-sm text-slate-400
                                   hover:text-white"
                    >
                        <LogOut size={16} />
                        Sign out
                    </button>

                </div>

            </header>

            <main className="max-w-6xl mx-auto px-6 py-10">

                <h1 className="text-2xl font-semibold">
                    Projects
                </h1>

                <p className="text-sm text-slate-400 mt-2">
                    Manage your infrastructure models.
                </p>

                {error && (
                    <p role="alert" className="text-red-400 mt-4">
                        {error}
                    </p>
                )}

                <div className="mt-8 border border-slate-800
                                rounded-lg py-20 flex flex-col
                                items-center text-center">

                    <FolderOpen
                        size={36}
                        className="text-slate-500 mb-4"
                    />

                    <h2 className="font-medium">
                        No projects yet
                    </h2>

                    <p className="text-sm text-slate-500 mt-2">
                        Your infrastructure projects will appear here.
                    </p>

                </div>

            </main>

        </div>
    );
}