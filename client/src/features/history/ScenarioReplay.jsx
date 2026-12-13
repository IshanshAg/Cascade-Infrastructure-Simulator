import { useMemo } from "react";

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap
} from "@xyflow/react";

import SimulationNode from
    "../simulation/SimulationNode";

import {
    createSimulationNodes,
    createSimulationEdges,
    STATUS_CONFIG
} from "../simulation/simulation.utils";

import {
    styleEdge
} from "../infrastructure/graph.utils";

import "@xyflow/react/dist/style.css";

import "../infrastructure/studio.css";
import "../simulation/simulation.css";

const nodeTypes = {
    simulation: SimulationNode
};

export default function ScenarioReplay({ scenario }) {
    const nodes = useMemo(() =>
        createSimulationNodes(
            scenario.graphSnapshot.nodes,
            scenario.result,
            []
        ),
        [scenario]
    );

    const edges = useMemo(() =>
        createSimulationEdges(
            scenario.graphSnapshot.edges.map(styleEdge),
            scenario.result
        ),
        [scenario]
    );

    const metrics = scenario.result.metrics;

    return (
        <section className="analytics-card">

            <h2 className="analytics-card-title">
                {scenario.name}
            </h2>

            <p className="text-xs text-slate-400 mt-2">
                Historical snapshot · Read-only
            </p>

            <div className="grid grid-cols-2 md:grid-cols-4
                            gap-4 my-4">

                {[
                    ["Blast radius", `${metrics.blastRadius}%`],
                    ["Availability", `${metrics.availabilityRate}%`],
                    ["Direct failures", metrics.failed],
                    ["Cascading impact", metrics.cascadingFailures]
                ].map(([label, value]) => (
                    <div key={label}>
                        <p className="text-xs text-slate-400">
                            {label}
                        </p>

                        <p className="text-xl mt-1">
                            {value}
                        </p>
                    </div>
                ))}

            </div>

            <div
                className="border border-slate-700 rounded-md"
                style={{ height: 480 }}
            >
                <ReactFlow
                    key={scenario._id}
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    nodesDraggable={false}
                    nodesConnectable={false}
                    elementsSelectable={false}
                    edgesReconnectable={false}
                    deleteKeyCode={null}
                    colorMode="dark"
                    fitView
                >
                    <Background />

                    <Controls showInteractive={false} />

                    <MiniMap
                        nodeColor={node =>
                            STATUS_CONFIG[node.data.status]?.color ||
                            "#64748b"
                        }
                    />

                </ReactFlow>

            </div>

            <details className="mt-3 text-sm">
                <summary>View saved component statuses</summary>
                <ul>{nodes.map(node => (
                    <li key={node.id}>{node.data.label}: {STATUS_CONFIG[node.data.status]?.label || "Unknown"}</li>
                ))}</ul>
            </details>

            <p className="text-xs text-slate-400 mt-3">
                This replay displays the original stored
                simulation without modifying the current project.
            </p>

        </section>
    );
}