import {
    Activity,
    AlertTriangle
} from "lucide-react";

import useSimulationStore from "../../store/simulation.store";

import {
    STATUS_CONFIG
} from "./simulation.utils";

export default function PropagationPanel() {
    const result = useSimulationStore(
        state => state.result
    );

    if (!result) return null;

    const labels = new Map(
        result.nodes.map(node => [
            node.nodeId,
            node.label
        ])
    );

    const getReason = reason => {
        const names = (reason.dependencyIds || [])
            .map(id => labels.get(id) || id)
            .join(", ");

        switch (reason.type) {
            case "direct":
                return "Explicitly selected for failure.";

            case "mandatory":
                return `Required dependency unavailable: ${names}`;

            case "optional":
                return `Optional dependency unavailable: ${names}`;

            case "redundant":
                return `Redundancy group "${reason.groupId}" unavailable: ${names}`;

            default:
                return "Dependency affected.";
        }
    };

    return (
        <aside className="studio-properties">

            <div className="p-4 border-b border-slate-800">

                <div className="flex items-center gap-2">
                    <Activity aria-hidden="true" size={16} />

                    <h2 className="text-sm font-semibold">
                        Propagation log
                    </h2>
                </div>

                <p className="text-xs text-slate-400 mt-2">
                    Algorithmic state transitions
                </p>

            </div>

            {result.warnings.map(warning => (
                <div
                    key={warning.code}
                    className="simulation-warning"
                >
                    <AlertTriangle aria-hidden="true" size={16} />

                    <p className="text-xs">
                        {warning.message}
                    </p>
                </div>
            ))}

            {result.cycleAnalysis.hasCycles && (
                <div className="p-3 space-y-2">

                    <p className="text-xs text-amber-400">
                        Detected cycle paths
                    </p>

                    {result.cycleAnalysis.cycles.map(
                        (cycle, index) => (
                            <p
                                key={index}
                                className="text-xs text-slate-400
                                           break-words"
                            >
                                {cycle.map(id =>
                                    labels.get(id) || id
                                ).join(" → ")}
                            </p>
                        )
                    )}

                </div>
            )}

            <div className="p-4">

                {result.propagation.length === 0 ? (
                    <p className="text-xs text-slate-400">
                        No failure propagation detected.
                    </p>
                ) : (
                    <div className="space-y-4">

                        {result.propagation.map(
                            (transition, index) => (
                                <div
                                    key={`${transition.nodeId}-${index}`}
                                    className="propagation-entry"
                                >
                                    <span
                                        className="propagation-number"
                                        style={{
                                            color: STATUS_CONFIG[
                                                transition.to
                                            ].color
                                        }}
                                    >
                                        {index + 1}
                                    </span>

                                    <div className="min-w-0">

                                        <p className="text-xs font-medium
                                                      break-words">
                                            {labels.get(
                                                transition.nodeId
                                            )}
                                        </p>

                                        <p className="text-[10px]
                                                      text-slate-400 mt-1">

                                            {STATUS_CONFIG[
                                                transition.from
                                            ].label}

                                            {" → "}

                                            <span style={{
                                                color: STATUS_CONFIG[
                                                    transition.to
                                                ].color
                                            }}>
                                                {STATUS_CONFIG[
                                                    transition.to
                                                ].label}
                                            </span>

                                        </p>

                                    </div>

                                </div>
                            )
                        )}

                    </div>
                )}

            </div>

            <div className="p-4 border-t border-slate-800">

                <h3 className="text-sm font-medium mb-4">
                    Affected components
                </h3>

                {result.affectedComponents.length === 0 && (
                    <p className="text-xs text-slate-400">
                        All components are operational.
                    </p>
                )}

                {result.affectedComponents.map(node => (
                    <details
                        key={node.nodeId}
                        className="affected-component"
                    >
                        <summary
                            className="text-xs cursor-pointer"
                            style={{
                                color: STATUS_CONFIG[node.status].color
                            }}
                        >
                            {node.label}
                        </summary>

                        <div className="mt-3 space-y-2">

                            {node.reasons.map((reason, index) => (
                                <p
                                    key={index}
                                    className="text-xs text-slate-400
                                               leading-relaxed"
                                >
                                    {getReason(reason)}
                                </p>
                            ))}

                        </div>

                    </details>
                ))}

            </div>

        </aside>
    );
}