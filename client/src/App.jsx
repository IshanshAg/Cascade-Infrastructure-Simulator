import { useEffect, useState } from "react";
import { Workflow } from "lucide-react";
import api from "./services/api";

function App() {
    const [status, setStatus] = useState("Checking...");
    const [database, setDatabase] = useState("Checking...");

    useEffect(() => {
        const checkHealth = async () => {
            try {
                const response = await api.get("/health");

                setStatus(response.data.status);
                setDatabase(response.data.database);
            } catch (error) {
                setStatus(
                    error.response?.data?.status || "unreachable"
                );

                setDatabase(
                    error.response?.data?.database || "unknown"
                );
            }
        };

        checkHealth();
    }, []);

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <div className="w-full max-w-md">
                <div className="flex items-center gap-3 mb-3">
                    <Workflow size={32} />
                    <h1 className="text-3xl font-semibold">
                        Cascade
                    </h1>
                </div>

                <p className="text-slate-400 text-sm">
                    Infrastructure Failure & Dependency Impact Simulator
                </p>

                <div className="mt-8 border border-slate-700 rounded-lg p-5">
                    <h2 className="font-medium mb-4">
                        System Status
                    </h2>

                    <div className="flex justify-between mb-3 text-sm">
                        <span>Backend API</span>

                        <span className={
                            status === "operational"
                                ? "text-green-400"
                                : "text-slate-400"
                        }>
                            {status}
                        </span>
                    </div>

                    <div className="flex justify-between text-sm">
                        <span>MongoDB</span>

                        <span className={
                            database === "connected"
                                ? "text-green-400"
                                : "text-slate-400"
                        }>
                            {database}
                        </span>
                    </div>
                </div>

                <p className="mt-5 text-xs text-slate-500">
                    Development environment
                </p>
            </div>
        </main>
    );
}

export default App;