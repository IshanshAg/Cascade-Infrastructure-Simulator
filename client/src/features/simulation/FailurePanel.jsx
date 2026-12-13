import { useState } from "react";

import {
    Search,
    RotateCcw,
    AlertTriangle
} from "lucide-react";

import useSimulationStore from "../../store/simulation.store";

import {
    STATUS_CONFIG,
    sameFailureSelection
} from "./simulation.utils";

export default function FailurePanel() {
    const [search, setSearch] = useState("");

    const project = useSimulationStore(state => state.project);
    const result = useSimulationStore(state => state.result);
    const running = useSimulationStore(state => state.running);

    const failedNodeIds = useSimulationStore(
        state => state.failedNodeIds
    );

    const toggleFailure = useSimulationStore(
        state => state.toggleFailure
    );

    const selectAll = useSimulationStore(
        state => state.selectAll
    );

    const clearSelection = useSimulationStore(
        state => state.clearSelection
    );

    const recoverComponent = useSimulationStore(
        state => state.recoverComponent
    );

    const recoverAll = useSimulationStore(
        state => state.recoverAll
    );

    const statuses = new Map(
        (result?.nodes || []).map(node => [
            node.nodeId,
            node.status
        ])
    );

    const pending = !sameFailureSelection(
        failedNodeIds,
        result?.failedNodeIds || []
    );

    const nodes = (project?.nodes || []).filter(node =>
        node.data.label.toLowerCase().includes(
            search.trim().toLowerCase()
        )
    );

    return (
        <aside className="studio-palette">

            <div className="p-4 border-b border-slate-800">

                <div className="flex items-center gap-2">
                    <AlertTriangle aria-hidden="true" size={16} />
                    <h2 className="text-sm font-semibold">
                        Failure selection
                    </h2>
                </div>

                <p className="text-xs text-slate-400 mt-2">
                    Select components to simulate their failure.
                </p>

                <div className="relative mt-4">

                    <Search aria-hidden="true"
                        size={14}
                        className="absolute left-2.5 top-2.5
                                   text-slate-400"
                    />

                    <input
                        className="studio-input pl-8"
                        placeholder="Find component..."
                        aria-label="Search components"
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                    />

                </div>

                <div className="flex justify-between mt-3">

                    <button
                        disabled={running}
                        onClick={selectAll}
                        className="text-xs text-blue-400"
                    >
                        Select all
                    </button>

                    <button
                        disabled={running}
                        onClick={clearSelection}
                        className="text-xs text-slate-400"
                    >
                        Clear
                    </button>

                </div>

            </div>

            <div className="p-3 space-y-2">

                {nodes.map(node => {
                    const status = STATUS_CONFIG[
                        statuses.get(node.id) || "operational"
                    ];

                    return (
                        <label
                            key={node.id}
                            className="failure-item"
                        >
                            <input
                                type="checkbox"
                                disabled={running}
                                checked={
                                    failedNodeIds.includes(node.id)
                                }
                                onChange={() =>
                                    toggleFailure(node.id)
                                }
                            />

                            <div className="min-w-0">

                                <p className="text-xs truncate">
                                    {node.data.label}
                                </p>

                                <p
                                    className="text-[10px] mt-1"
                                    style={{ color: status.color }}
                                >
                                    {status.label}
                                </p>

                            </div>
                        </label>
                    );
                })}

                {nodes.length === 0 && (
                    <p className="text-xs text-slate-400">
                        No matching components.
                    </p>
                )}

            </div>

            <div className="p-4 border-t border-slate-800">

                <p className="text-xs text-slate-400">
                    {failedNodeIds.length} components selected
                </p>

                {pending && (
                    <p className="text-xs text-amber-400 mt-2">
                        Selection changed. Run simulation to apply.
                    </p>
                )}

            </div>

            <div className="p-4 border-t border-slate-800">

                <h3 className="text-sm font-medium mb-3">
                    Recovery controls
                </h3>

                {(result?.nodes || [])
                    .filter(node => node.directFailure)
                    .map(node => (
                        <div
                            key={node.nodeId}
                            className="recovery-item"
                        >
                            <span className="text-xs truncate">
                                {node.label}
                            </span>

                            <button
                                disabled={running || pending}
                                onClick={() =>
                                    recoverComponent(node.nodeId)
                                }
                                className="text-xs text-emerald-400"
                            >
                                Recover
                            </button>

                        </div>
                    ))}

                <button
                    disabled={
                        running ||
                        pending ||
                        !result?.failedNodeIds.length
                    }
                    onClick={recoverAll}
                    className="studio-secondary-button w-full mt-3"
                >
                    <RotateCcw aria-hidden="true" size={14} />
                    Recover all
                </button>

            </div>

        </aside>
    );
}