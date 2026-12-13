import { useEffect, useState } from "react";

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

import SaveScenarioDialog from
    "../features/history/SaveScenarioDialog";

import {
    STATUS_CONFIG,
    sameFailureSelection
} from "../features/simulation/simulation.utils";

import "../features/infrastructure/studio.css";
import "../features/simulation/simulation.css";


function SimulationWorkspace() {

    const { id } = useParams();

    const navigate = useNavigate();


    // ============================================
    // SIMULATION STORE STATE
    // ============================================

    const project = useSimulationStore(
        state => state.project
    );

    const result = useSimulationStore(
        state => state.result
    );

    const loading = useSimulationStore(
        state => state.loading
    );

    const running = useSimulationStore(
        state => state.running
    );

    const error = useSimulationStore(
        state => state.error
    );

    const failedNodeIds = useSimulationStore(
        state => state.failedNodeIds
    );


    // ============================================
    // LOCAL COMPONENT STATE
    // ============================================

    const [saveDialogOpen, setSaveDialogOpen] =
        useState(false);

    const [notice, setNotice] = useState("");


    // ============================================
    // SIMULATION STORE ACTIONS
    // ============================================

    const loadProject = useSimulationStore(
        state => state.loadProject
    );

    const clearError = useSimulationStore(
        state => state.clearError
    );

    const reset = useSimulationStore(
        state => state.reset
    );


    // ============================================
    // LOAD PROJECT
    // ============================================

    useEffect(() => {

        loadProject(id);

        return () => reset();

    }, [id, loadProject, reset]);


    // ============================================
    // CHECK FOR UNAPPLIED FAILURE SELECTIONS
    // ============================================

    const pending = !sameFailureSelection(
        failedNodeIds,
        result?.failedNodeIds || []
    );


    // ============================================
    // VALIDATE SCENARIO SAVE ELIGIBILITY
    // ============================================

    const canSave =
        Boolean(result) &&
        Array.isArray(result.failedNodeIds) &&
        /^[a-f0-9]{64}$/.test(
            result.graphFingerprint ?? ""
        ) &&
        !pending &&
        !running;


    // ============================================
    // LOADING STATE
    // ============================================

    if (loading) {

        return (

            <div role="status"
                className="min-h-screen flex items-center
                           justify-center text-sm text-slate-400"
            >
                Loading simulation workspace...
            </div>

        );
    }


    // ============================================
    // PROJECT ERROR STATE
    // ============================================

    if (!project || project._id !== id) {

        return (

            <div
                className="min-h-screen flex flex-col
                           items-center justify-center gap-4"
            >

                <p role="alert" className="text-sm text-red-400">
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


    // ============================================
    // SIMULATION WORKSPACE LAYOUT
    // ============================================

    return (

        <div className="studio-layout">

            {/* Simulation Toolbar */}

            <SimulationToolbar

                onBack={() =>
                    navigate(`/projects/${id}/studio`)
                }

                onAnalytics={() =>
                    navigate(`/projects/${id}/analytics`)
                }

                onHistory={() =>
                    navigate(`/projects/${id}/history`)
                }

                onSave={() => {

                    if (canSave) {
                        setSaveDialogOpen(true);
                    }

                }}

                canSave={canSave}
            />


            {/* Success Notification */}

            {notice && (

                <div
                    role="status"
                    className="px-4 py-2 text-xs text-emerald-400
                               bg-emerald-950/30"
                >

                    {notice}

                    <button
                        onClick={() => {
                            setNotice("");
                            document.querySelector(".studio-toolbar [aria-haspopup]")?.focus();
                        }}
                        className="ml-4 text-slate-400"
                    >
                        Dismiss
                    </button>

                </div>

            )}


            {/* Save Scenario Dialog */}

            {saveDialogOpen && canSave && (

                <SaveScenarioDialog

                    projectId={id}

                    failedNodeIds={result.failedNodeIds}

                    graphFingerprint={result.graphFingerprint}

                    onClose={() =>
                        setSaveDialogOpen(false)
                    }

                    onSaved={scenario => {

                        setNotice(
                            `Scenario "${scenario.name}" saved successfully.`
                        );

                    }}
                />

            )}


            {/* Error Notification */}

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
                        <X aria-hidden="true" size={15} />
                    </button>

                </div>

            )}


            {/* Simulation Metrics */}

            <SimulationMetrics />


            {/* Main Simulation Workspace */}

            <div className="studio-workspace simulation-workspace">

                {/* Failure Selection Panel */}

                <FailurePanel />

                {/* Infrastructure Simulation Canvas */}

                <SimulationCanvas />

                {/* Failure Propagation Panel */}

                <PropagationPanel />

            </div>


            {/* Simulation Footer */}

            <footer className="studio-footer">

                {/* Component Status Legend */}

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

                                <span>
                                    {status.label}
                                </span>

                            </div>

                        )
                    )}

                </div>


                {/* Simulation Execution Status */}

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


// ============================================
// REACT FLOW PROVIDER
// ============================================

export default function Simulation() {

    const { id } = useParams();

    return (

        <ReactFlowProvider>

            <SimulationWorkspace key={id} />

        </ReactFlowProvider>

    );
}