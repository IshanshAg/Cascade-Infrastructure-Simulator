import { useMemo } from "react";

import {
    ReactFlow,
    Background,
    BackgroundVariant,
    Controls,
    MiniMap
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import SimulationNode from "./SimulationNode";

import useSimulationStore from "../../store/simulation.store";

import {
    createSimulationNodes,
    createSimulationEdges,
    STATUS_CONFIG
} from "./simulation.utils";

import {
    styleEdge
} from "../infrastructure/graph.utils";

const nodeTypes = {
    simulation: SimulationNode
};

export default function SimulationCanvas() {
    const project = useSimulationStore(
        state => state.project
    );

    const result = useSimulationStore(
        state => state.result
    );

    const failedNodeIds = useSimulationStore(
        state => state.failedNodeIds
    );

    const toggleFailure = useSimulationStore(
        state => state.toggleFailure
    );

    const nodes = useMemo(() =>
        createSimulationNodes(
            project?.nodes || [],
            result,
            failedNodeIds
        ),
        [project, result, failedNodeIds]
    );

    const edges = useMemo(() =>
        createSimulationEdges(
            (project?.edges || []).map(styleEdge),
            result
        ),
        [project, result]
    );

    return (
        <div className="studio-canvas">

            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}

                nodesFocusable={false}
                nodesDraggable={false}
                nodesConnectable={false}
                edgesReconnectable={false}
                elementsSelectable={false}
                deleteKeyCode={null}

                onNodeClick={(_, node) =>
                    toggleFailure(node.id)
                }

                colorMode="dark"
                fitView
                fitViewOptions={{ padding: 0.2 }}

                minZoom={0.2}
                maxZoom={2}
            >

                <Background
                    variant={BackgroundVariant.Dots}
                    gap={20}
                    size={1}
                    color="#334155"
                />

                <Controls
                    position="bottom-left"
                    showInteractive={false}
                />

                <MiniMap
                    position="bottom-right"
                    pannable
                    zoomable
                    nodeColor={node =>
                        STATUS_CONFIG[node.data.status]?.color ||
                        "#64748b"
                    }
                />

            </ReactFlow>

            {nodes.length === 0 && (
                <div className="canvas-empty">
                    <p className="text-sm">
                        No infrastructure components found.
                    </p>

                    <p className="text-xs mt-2">
                        Add components in the Infrastructure Studio.
                    </p>
                </div>
            )}

        </div>
    );
}