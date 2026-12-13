import {
    ArrowLeft,
    Save,
    Maximize,
    Workflow,
    FlaskConical
} from "lucide-react";

import { useReactFlow } from "@xyflow/react";

import useGraphStore from "../../store/graph.store";

export default function StudioToolbar({
    onBack,
    onSimulate
}) {
    const { fitView } = useReactFlow();

    const project = useGraphStore(state => state.project);
    const dirty = useGraphStore(state => state.dirty);
    const saving = useGraphStore(state => state.saving);

    const saveProjectGraph = useGraphStore(
        state => state.saveProjectGraph
    );

    return (
        <header className="studio-toolbar">

            {/* Left Section */}

            <div className="flex items-center gap-3 min-w-0">

                <button
                    onClick={onBack}
                    title="Back to projects"
                    aria-label="Back to projects"
                    className="studio-icon-button"
                >
                    <ArrowLeft aria-hidden="true" size={19} />
                </button>

                <div className="h-6 w-px bg-slate-700" />

                <Workflow aria-hidden="true"
                    size={21}
                    className="text-blue-400 shrink-0"
                />

                <div className="min-w-0">

                    <h1 className="text-sm font-medium truncate">
                        {project?.name}
                    </h1>

                    <p className="text-xs text-slate-400">
                        Infrastructure Studio
                    </p>

                </div>

            </div>

            {/* Right Section */}

            <div className="flex items-center gap-3">

                {/* Save Status */}

                <span
                    role="status"
                    className={`text-xs ${
                        dirty
                            ? "text-amber-400"
                            : "text-slate-400"
                    }`}
                >
                    {saving
                        ? "Saving..."
                        : dirty
                            ? "Unsaved changes"
                            : "All changes saved"}
                </span>

                {/* Fit View Button */}

                <button
                    onClick={() =>
                        fitView({
                            padding: 0.2,
                            duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 250
                        })
                    }
                    className="studio-secondary-button"
                >
                    <Maximize aria-hidden="true" size={15} />
                    Fit view
                </button>

                {/* Simulate Button */}

                <button
                    onClick={onSimulate}
                    disabled={saving}
                    className="studio-secondary-button"
                >
                    <FlaskConical aria-hidden="true" size={15} />
                    Simulate
                </button>

                {/* Save Graph Button */}

                <button
                    onClick={saveProjectGraph}
                    disabled={!dirty || saving}
                    className="studio-primary-button"
                >
                    <Save aria-hidden="true" size={15} />

                    {saving ? "Saving..." : "Save graph"}

                </button>

            </div>

        </header>
    );
}