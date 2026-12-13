import { useEffect } from "react";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import { ReactFlowProvider } from "@xyflow/react";

import { X } from "lucide-react";

import useSimulationStore from "../store/simulation.store";

import SimulationToolbar from
    "../features/simulation/SimulationToolbar";

import SimulationMetrics from
    "../features/simulation/SimulationMetrics";

import SimulationCanvas from
    "../features/simulation/SimulationCanvas";

import FailurePanel from
    "../features/simulation/FailurePanel";

import PropagationPanel from
    "../features/simulation/PropagationPanel";

import {
    STATUS_CONFIG,
    sameFailureSelection
} from "../features/simulation/simulation.utils";

import "../features/infrastructure/studio.css";
import "../features/simulation/simulation.css";

function SimulationWorkspace() {
    const { id } = useParams();
    const navigate = useNavigate();

    const project = useSimulationStore(state => state.project);
    const result = useSimulationStore(state => state.result);
    const loading = useSimulationStore(state => state.loading);
    const running = useSimulationStore(state => state.running);
    const error = useSimulationStore(state => state.error);

    const failedNodeIds = useSimulationStore(
        state => state.failedNodeIds
    );

    const loadProject = useSimulationStore(
        state => state.loadProject
    );

    const clearError = useSimulationStore(
        state => state.clearError
    );

    const reset = useSimulationStore(
        state => state.reset
    );

    useEffect(() => {
        loadProject(id);

        return () => reset();
    }, [id, loadProject, reset]);

    const pending = !sameFailureSelection(
        failedNodeIds,
        result?.failedNodeIds || []
    );

    if (loading) {
        return (
            <div className="min-h-screen flex items-center
                            justify-center text-sm text-slate-400">
                Loading simulation workspace...
            </div>
        );
    }

    if (!project || project._id !== id) {
        return (
            <div className="min-h-screen flex flex-col
                            items-center justify-center gap-4">

                <p className="text-sm text-red-400">
                    {error || "Project unavailable."}
                </p>

                <button
                    onClick={() => loadProject(id)}
                    className="text-sm text-blue-400"
                >
                    Retry
                </button>

                <button
                    onClick={() => navigate("/dashboard")}
                    className="text-sm text-slate-400"
                >
                    Back to projects
                </button>

            </div>
        );
    }

    return (
        <div className="studio-layout">

            <SimulationToolbar
                onBack={() =>
                    navigate(`/projects/${id}/studio`)
                }
            />

            {error && (
                <div
                    role="alert"
                    className="flex justify-between items-center
                               bg-red-950/40 border-b border-red-900
                               px-4 py-2 text-xs text-red-300"
                >
                    <span>{error}</span>

                    <button
                        onClick={clearError}
                        aria-label="Dismiss error"
                    >
                        <X size={15} />
                    </button>

                </div>
            )}

            <SimulationMetrics />

            <div className="studio-workspace simulation-workspace">

                <FailurePanel />

                <SimulationCanvas />

                <PropagationPanel />

            </div>

            <footer className="studio-footer">

                <div className="simulation-legend">

                    {Object.entries(STATUS_CONFIG).map(
                        ([key, status]) => (
                            <div
                                key={key}
                                className="simulation-legend-item"
                            >
                                <span
                                    className="simulation-status-dot"
                                    style={{
                                        backgroundColor: status.color
                                    }}
                                />

                                <span>{status.label}</span>

                            </div>
                        )
                    )}

                </div>

                <span role="status">
                    {running
                        ? "Executing simulation..."
                        : pending
                            ? "Unapplied failure selection"
                            : "Simulation ready"}
                </span>

            </footer>

        </div>
    );
}

export default function Simulation() {
    return (
        <ReactFlowProvider>
            <SimulationWorkspace />
        </ReactFlowProvider>
    );
}