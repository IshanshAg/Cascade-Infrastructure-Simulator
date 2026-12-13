import { useCallback } from "react";

import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    BackgroundVariant,
    useReactFlow
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import InfrastructureNode from "./InfrastructureNode";

import {
    COMPONENT_TYPES
} from "./componentTypes";

import {
    validateConnection
} from "./graph.utils";

import useGraphStore from "../../store/graph.store";

const nodeTypes = Object.fromEntries(
    Object.keys(COMPONENT_TYPES).map(type => [
        type,
        InfrastructureNode
    ])
);

export default function GraphCanvas() {
    const { screenToFlowPosition } = useReactFlow();

    const nodes = useGraphStore(state => state.nodes);
    const edges = useGraphStore(state => state.edges);

    const onNodesChange = useGraphStore(
        state => state.onNodesChange
    );

    const onEdgesChange = useGraphStore(
        state => state.onEdgesChange
    );

    const onConnect = useGraphStore(
        state => state.onConnect
    );

    const addNode = useGraphStore(state => state.addNode);

    const selectNode = useGraphStore(
        state => state.selectNode
    );

    const selectEdge = useGraphStore(
        state => state.selectEdge
    );

    const clearSelection = useGraphStore(
        state => state.clearSelection
    );

    const handleDragOver = useCallback(event => {
        event.preventDefault();

        event.dataTransfer.dropEffect = "move";
    }, []);

    const handleDrop = useCallback(event => {
        event.preventDefault();

        const type = event.dataTransfer.getData(
            "application/cascade-component"
        );

        if (!Object.hasOwn(COMPONENT_TYPES, type)) {
            return;
        }

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY
        });

        addNode(type, position);
    }, [screenToFlowPosition, addNode]);

    const isValidConnection = useCallback(
        connection => validateConnection(
            connection,
            nodes,
            edges
        ),
        [nodes, edges]
    );

    return (
        <div className="studio-canvas">

            <ReactFlow
                nodes={nodes.map(node => ({ ...node, ariaLabel: node.data.label }))}
                edges={edges}
                nodeTypes={nodeTypes}

                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}

                onDragOver={handleDragOver}
                onDrop={handleDrop}

                onNodeClick={(_, node) =>
                    selectNode(node.id)
                }

                onEdgeClick={(_, edge) =>
                    selectEdge(edge.id)
                }

                onPaneClick={clearSelection}

                isValidConnection={isValidConnection}

                colorMode="dark"
                fitView
                fitViewOptions={{ padding: 0.2 }}

                minZoom={0.2}
                maxZoom={2}

                snapToGrid
                snapGrid={[15, 15]}

                deleteKeyCode={["Delete", "Backspace"]}
                edgesReconnectable={false}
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
                        COMPONENT_TYPES[node.type]?.color ||
                        "#64748b"
                    }
                    maskColor="rgba(13, 17, 23, 0.75)"
                />

            </ReactFlow>

            {nodes.length === 0 && (
                <div className="canvas-empty">

                    <h3 className="text-sm font-medium">
                        Start building your infrastructure
                    </h3>

                    <p className="text-xs text-slate-400 mt-2">
                        Add a component from the left panel.
                    </p>

                </div>
            )}

        </div>
    );
}