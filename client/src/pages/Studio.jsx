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

    const project = useGraphStore(state => state.project);
    const nodes = useGraphStore(state => state.nodes);
    const edges = useGraphStore(state => state.edges);

    const loading = useGraphStore(state => state.loading);
    const dirty = useGraphStore(state => state.dirty);
    const error = useGraphStore(state => state.error);

    const loadProject = useGraphStore(
        state => state.loadProject
    );

    const addNode = useGraphStore(state => state.addNode);

    const clearError = useGraphStore(
        state => state.clearError
    );

    const reset = useGraphStore(state => state.reset);

    useEffect(() => {
        loadProject(id);

        return () => reset();
    }, [id, loadProject, reset]);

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

    if (loading) {
        return (
            <div className="min-h-screen flex items-center
                            justify-center text-sm text-slate-400">
                Loading infrastructure...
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
                    onClick={() => navigate("/dashboard")}
                    className="text-sm text-blue-400"
                >
                    Back to projects
                </button>

            </div>
        );
    }

    return (
        <div className="studio-layout">

            <StudioToolbar onBack={handleBack} />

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

            <div className="studio-workspace">

                <ComponentPalette
                    onAdd={handleAddComponent}
                />

                <GraphCanvas />

                <PropertiesPanel />

            </div>

            <footer className="studio-footer">

                <div className="flex items-center gap-5">

                    <span className="flex items-center gap-2">
                        <Network size={13} />
                        {nodes.length}/100 components
                    </span>

                    <span className="flex items-center gap-2">
                        <GitBranch size={13} />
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

export default function Studio() {
    return (
        <ReactFlowProvider>
            <StudioWorkspace />
        </ReactFlowProvider>
    );
}