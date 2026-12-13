import { useEffect } from "react";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import {
    ReactFlowProvider,
    useReactFlow
} from "@xyflow/react";

import {
    Network,
    GitBranch,
    X
} from "lucide-react";

import ComponentPalette from
    "../features/infrastructure/ComponentPalette";

import GraphCanvas from
    "../features/infrastructure/GraphCanvas";

import PropertiesPanel from
    "../features/infrastructure/PropertiesPanel";

import StudioToolbar from
    "../features/infrastructure/StudioToolbar";

import useGraphStore from "../store/graph.store";

import "../features/infrastructure/studio.css";


function StudioWorkspace() {

    const { id } = useParams();

    const navigate = useNavigate();

    const { screenToFlowPosition } = useReactFlow();


    // ============================================
    // GRAPH STORE STATE
    // ============================================

    const project = useGraphStore(state => state.project);

    const nodes = useGraphStore(state => state.nodes);

    const edges = useGraphStore(state => state.edges);

    const loading = useGraphStore(state => state.loading);

    const dirty = useGraphStore(state => state.dirty);

    const error = useGraphStore(state => state.error);


    // ============================================
    // GRAPH STORE ACTIONS
    // ============================================

    const loadProject = useGraphStore(
        state => state.loadProject
    );

    const addNode = useGraphStore(
        state => state.addNode
    );

    const clearError = useGraphStore(
        state => state.clearError
    );

    const reset = useGraphStore(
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
    // UNSAVED CHANGES PROTECTION
    // ============================================

    useEffect(() => {

        const handleBeforeUnload = event => {

            if (!dirty) return;

            event.preventDefault();

            event.returnValue = "";
        };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {

            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };

    }, [dirty]);


    // ============================================
    // BACK TO DASHBOARD
    // ============================================

    const handleBack = () => {

        if (
            dirty &&
            !window.confirm(
                "You have unsaved changes. Leave without saving?"
            )
        ) {
            return;
        }

        navigate("/dashboard");
    };


    // ============================================
    // HANDLE SIMULATION
    // ============================================

    const handleSimulate = async () => {

        const state = useGraphStore.getState();

        // Prevent simulation while saving
        if (state.saving) return;

        // Check for unsaved infrastructure changes
        if (state.dirty) {

            const confirmed = window.confirm(
                "Save infrastructure changes before simulation?"
            );

            if (!confirmed) return;

            // Save the latest infrastructure graph
            const saved = await state.saveProjectGraph();

            if (!saved) return;

            // Retrieve the latest graph state
            const latest = useGraphStore.getState();

            // Prevent navigation if changes remain
            // or the active project has changed
            if (
                latest.dirty ||
                latest.project?._id !== id
            ) {
                return;
            }
        }

        // Navigate to simulation workspace
        navigate(`/projects/${id}/simulation`);
    };


    // ============================================
    // ADD INFRASTRUCTURE COMPONENT
    // ============================================

    const handleAddComponent = type => {

        const canvas = document.querySelector(
            ".studio-canvas"
        );

        if (!canvas) return;

        const bounds = canvas.getBoundingClientRect();

        const position = screenToFlowPosition({
            x: bounds.left + bounds.width / 2 - 95,
            y: bounds.top + bounds.height / 2 - 30
        });

        const offset = (nodes.length % 6) * 20;

        addNode(type, {
            x: position.x + offset,
            y: position.y + offset
        });
    };


    // ============================================
    // LOADING STATE
    // ============================================

    if (loading) {

        return (
            <div role="status"
                className="min-h-screen flex items-center
                           justify-center text-sm text-slate-400"
            >
                Loading infrastructure...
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
                    onClick={() => navigate("/dashboard")}
                    className="text-sm text-blue-400"
                >
                    Back to projects
                </button>

            </div>
        );
    }


    // ============================================
    // INFRASTRUCTURE STUDIO LAYOUT
    // ============================================

    return (
        <div className="studio-layout">

            {/* Studio Toolbar */}

            <StudioToolbar
                onBack={handleBack}
                onSimulate={handleSimulate}
            />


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


            {/* Main Workspace */}

            <div className="studio-workspace">

                {/* Component Palette */}

                <ComponentPalette
                    onAdd={handleAddComponent}
                />

                {/* Infrastructure Canvas */}

                <GraphCanvas />

                {/* Component Properties */}

                <PropertiesPanel />

            </div>


            {/* Studio Footer */}

            <footer className="studio-footer">

                <div className="flex items-center gap-5">

                    <span className="flex items-center gap-2">

                        <Network aria-hidden="true" size={13} />

                        {nodes.length}/100 components

                    </span>

                    <span className="flex items-center gap-2">

                        <GitBranch aria-hidden="true" size={13} />

                        {edges.length}/500 dependencies

                    </span>

                </div>

                <span>
                    Cascade Infrastructure Studio
                </span>

            </footer>

        </div>
    );
}


// ============================================
// REACT FLOW PROVIDER
// ============================================

export default function Studio() {

    return (
        <ReactFlowProvider>

            <StudioWorkspace />

        </ReactFlowProvider>
    );
}