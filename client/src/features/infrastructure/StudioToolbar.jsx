import {
    ArrowLeft,
    Save,
    Maximize,
    Workflow
} from "lucide-react";

import { useReactFlow } from "@xyflow/react";

import useGraphStore from "../../store/graph.store";

export default function StudioToolbar({ onBack }) {
    const { fitView } = useReactFlow();

    const project = useGraphStore(state => state.project);
    const dirty = useGraphStore(state => state.dirty);
    const saving = useGraphStore(state => state.saving);

    const saveProjectGraph = useGraphStore(
        state => state.saveProjectGraph
    );

    return (
        <header className="studio-toolbar">

            <div className="flex items-center gap-3 min-w-0">

                <button
                    onClick={onBack}
                    title="Back to projects"
                    aria-label="Back to projects"
                    className="studio-icon-button"
                >
                    <ArrowLeft size={19} />
                </button>

                <div className="h-6 w-px bg-slate-700" />

                <Workflow
                    size={21}
                    className="text-blue-400 shrink-0"
                />

                <div className="min-w-0">

                    <h1 className="text-sm font-medium truncate">
                        {project?.name}
                    </h1>

                    <p className="text-xs text-slate-500">
                        Infrastructure Studio
                    </p>

                </div>

            </div>

            <div className="flex items-center gap-3">

                <span
                    role="status"
                    className={`text-xs ${
                        dirty
                            ? "text-amber-400"
                            : "text-slate-500"
                    }`}
                >
                    {saving
                        ? "Saving..."
                        : dirty
                            ? "Unsaved changes"
                            : "All changes saved"}
                </span>

                <button
                    onClick={() =>
                        fitView({
                            padding: 0.2,
                            duration: 250
                        })
                    }
                    className="studio-secondary-button"
                >
                    <Maximize size={15} />
                    Fit view
                </button>

                <button
                    onClick={saveProjectGraph}
                    disabled={!dirty || saving}
                    className="studio-primary-button"
                >
                    <Save size={15} />

                    {saving ? "Saving..." : "Save graph"}

                </button>

            </div>

        </header>
    );
}