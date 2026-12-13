import {
    Settings2,
    Trash2,
    GitBranch
} from "lucide-react";

import useGraphStore from "../../store/graph.store";

import {
    COMPONENT_TYPES,
    DEPENDENCY_TYPES
} from "./componentTypes";

export default function PropertiesPanel() {
    const nodes = useGraphStore(state => state.nodes);
    const edges = useGraphStore(state => state.edges);

    const selectedNodeId = useGraphStore(
        state => state.selectedNodeId
    );

    const selectedEdgeId = useGraphStore(
        state => state.selectedEdgeId
    );

    const updateNode = useGraphStore(
        state => state.updateNode
    );

    const updateEdge = useGraphStore(
        state => state.updateEdge
    );

    const removeNode = useGraphStore(
        state => state.removeNode
    );

    const removeEdge = useGraphStore(
        state => state.removeEdge
    );

    const node = nodes.find(
        item => item.id === selectedNodeId
    );

    const edge = edges.find(
        item => item.id === selectedEdgeId
    );

    const getNodeLabel = id =>
        nodes.find(item => item.id === id)?.data.label || id;

    return (
        <aside className="studio-properties">

            <div className="p-4 border-b border-slate-800">

                <div className="flex items-center gap-2">
                    <Settings2 aria-hidden="true" size={16} />
                    <h2 className="text-sm font-semibold">
                        Properties
                    </h2>
                </div>

            </div>

            {node ? (
                <div className="p-4 space-y-5">

                    <p className="text-xs text-slate-400">
                        Component configuration
                    </p>

                    <div className="space-y-2">

                        <label
                            htmlFor="node-label"
                            className="studio-label"
                        >
                            Component name
                        </label>

                        <input
                            id="node-label" name="node-label"
                            className="studio-input"
                            value={node.data.label}
                            maxLength={100}
                            onChange={event =>
                                updateNode(node.id, {
                                    label: event.target.value
                                })
                            }
                        />

                    </div>

                    <div className="space-y-2">

                        <span className="studio-label">
                            Component type
                        </span>

                        <div className="studio-input text-slate-400">
                            {COMPONENT_TYPES[node.type]?.label}
                        </div>

                    </div>

                    <div className="space-y-2">

                        <label
                            htmlFor="node-description"
                            className="studio-label"
                        >
                            Description
                        </label>

                        <textarea
                            id="node-description" name="node-description"
                            className="studio-input resize-y"
                            rows={4}
                            maxLength={500}
                            value={node.data.description || ""}
                            onChange={event =>
                                updateNode(node.id, {
                                    description: event.target.value
                                })
                            }
                        />

                    </div>

                    <div className="border-t border-slate-800 pt-4">

                        <p className="studio-label">
                            Dependencies
                        </p>

                        <div className="text-xs text-slate-400
                                        space-y-2 mt-3">

                            <p>
                                Depends on: {
                                    edges.filter(
                                        item => item.source === node.id
                                    ).length
                                }
                            </p>

                            <p>
                                Dependent components: {
                                    edges.filter(
                                        item => item.target === node.id
                                    ).length
                                }
                            </p>

                        </div>

                    </div>

                    <button
                        className="studio-delete-button"
                        onClick={() => {
                            removeNode(node.id);
                            document.querySelector(".studio-palette summary, .studio-palette input")?.focus();
                        }}
                    >
                        <Trash2 aria-hidden="true" size={15} />
                        Delete component
                    </button>

                </div>
            ) : edge ? (
                <div className="p-4 space-y-5">

                    <div className="flex items-center gap-2
                                    text-slate-400 text-xs">

                        <GitBranch aria-hidden="true" size={15} />
                        Dependency configuration

                    </div>

                    <div className="space-y-2">

                        <p className="studio-label">Source</p>

                        <div className="studio-input">
                            {getNodeLabel(edge.source)}
                        </div>

                    </div>

                    <div className="space-y-2">

                        <p className="studio-label">
                            Depends on
                        </p>

                        <div className="studio-input">
                            {getNodeLabel(edge.target)}
                        </div>

                    </div>

                    <div className="space-y-2">

                        <label
                            htmlFor="dependency-type"
                            className="studio-label"
                        >
                            Dependency type
                        </label>

                        <select
                            id="dependency-type" name="dependency-type"
                            className="studio-input"
                            value={edge.data.dependencyType}
                            onChange={event =>
                                updateEdge(edge.id, {
                                    dependencyType:
                                        event.target.value
                                })
                            }
                        >
                            {Object.entries(
                                DEPENDENCY_TYPES
                            ).map(([value, dependency]) => (
                                <option
                                    key={value}
                                    value={value}
                                >
                                    {dependency.label}
                                </option>
                            ))}
                        </select>

                    </div>

                    {edge.data.dependencyType === "redundant" && (
                        <div className="space-y-2">

                            <label
                                htmlFor="dependency-group"
                                className="studio-label"
                            >
                                Redundancy group
                            </label>

                            <input
                                id="dependency-group" name="dependency-group"
                                className="studio-input"
                                placeholder="e.g. database-cluster"
                                maxLength={100}
                                value={edge.data.groupId || ""}
                                onChange={event =>
                                    updateEdge(edge.id, {
                                        groupId: event.target.value
                                    })
                                }
                            />

                            <p className="text-xs text-slate-400">
                                Use the same group ID for alternative
                                dependencies of the same component.
                            </p>

                        </div>
                    )}

                    <div className="text-xs text-slate-400
                                    leading-relaxed">

                        {edge.data.dependencyType === "mandatory" &&
                            "The source requires this dependency to remain available."}

                        {edge.data.dependencyType === "optional" &&
                            "Failure of this dependency degrades the source component."}

                        {edge.data.dependencyType === "redundant" &&
                            "The source requires at least one available dependency in this group."}

                    </div>

                    <button
                        className="studio-delete-button"
                        onClick={() => {
                            removeEdge(edge.id);
                            document.querySelector(".studio-palette summary, .studio-palette input")?.focus();
                        }}
                    >
                        <Trash2 aria-hidden="true" size={15} />
                        Delete dependency
                    </button>

                </div>
            ) : (
                <div className="p-6 text-center">

                    <Settings2 aria-hidden="true"
                        size={30}
                        className="mx-auto text-slate-400"
                    />

                    <p className="text-sm text-slate-400 mt-4">
                        Nothing selected
                    </p>

                    <p className="text-xs text-slate-400 mt-2">
                        Select a component or dependency
                        to configure its properties.
                    </p>

                </div>
            )}

        </aside>
    );
}