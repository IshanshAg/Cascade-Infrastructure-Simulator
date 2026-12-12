import { create } from "zustand";

import {
    applyNodeChanges,
    applyEdgeChanges
} from "@xyflow/react";

import {
    createNode,
    createEdge,
    styleEdge,
    serializeGraph,
    validateConnection,
    validateGraphBeforeSave
} from "../features/infrastructure/graph.utils";

import {
    getProject,
    saveGraph
} from "../services/project.service";

const useGraphStore = create((set, get) => ({
    project: null,
    nodes: [],
    edges: [],

    selectedNodeId: null,
    selectedEdgeId: null,

    loading: false,
    saving: false,
    dirty: false,
    error: "",
    revision: 0,
    loadVersion: 0,

    loadProject: async id => {
        const version = get().loadVersion + 1;

        set({
            loadVersion: version,
            loading: true,
            project: null,
            nodes: [],
            edges: [],
            selectedNodeId: null,
            selectedEdgeId: null,
            saving: false,
            dirty: false,
            error: "",
            revision: 0
        });

        try {
            const project = await getProject(id);

            if (get().loadVersion !== version) return;

            set({
                project,
                nodes: project.nodes,
                edges: project.edges.map(styleEdge)
            });
        } catch (error) {
            if (get().loadVersion !== version) return;

            set({
                error: error.response?.data?.error?.message ||
                    "Unable to load infrastructure."
            });
        } finally {
            if (get().loadVersion === version) {
                set({ loading: false });
            }
        }
    },

    onNodesChange: changes => {
        set(state => {
            const nodes = applyNodeChanges(
                changes,
                state.nodes
            );

            const removedIds = new Set(
                changes
                    .filter(change => change.type === "remove")
                    .map(change => change.id)
            );

            const edges = state.edges.filter(
                edge =>
                    !removedIds.has(edge.source) &&
                    !removedIds.has(edge.target)
            );

            const modified = changes.some(
                change =>
                    change.type === "position" ||
                    change.type === "remove" ||
                    change.type === "add" ||
                    change.type === "replace"
            );

            return {
                nodes,
                edges,
                dirty: state.dirty || modified,
                revision: state.revision + Number(modified),

                selectedNodeId: nodes.some(
                    node => node.id === state.selectedNodeId
                ) ? state.selectedNodeId : null,

                selectedEdgeId: edges.some(
                    edge => edge.id === state.selectedEdgeId
                ) ? state.selectedEdgeId : null
            };
        });
    },

    onEdgesChange: changes => {
        set(state => {
            const edges = applyEdgeChanges(
                changes,
                state.edges
            );

            const modified = changes.some(
                change => change.type !== "select"
            );

            return {
                edges,
                dirty: state.dirty || modified,
                revision: state.revision + Number(modified),

                selectedEdgeId: edges.some(
                    edge => edge.id === state.selectedEdgeId
                ) ? state.selectedEdgeId : null
            };
        });
    },

    addNode: (type, position) => {
        if (get().nodes.length >= 100) {
            set({ error: "Maximum component limit reached." });
            return;
        }

        const node = createNode(type, position);

        set(state => ({
            nodes: [...state.nodes, node],
            selectedNodeId: node.id,
            selectedEdgeId: null,
            dirty: true,
            revision: state.revision + 1,
            error: ""
        }));
    },

    onConnect: connection => {
        const { nodes, edges } = get();

        if (!validateConnection(connection, nodes, edges)) {
            return;
        }

        const edge = createEdge(connection);

        set(state => ({
            edges: [...state.edges, edge],
            selectedEdgeId: edge.id,
            selectedNodeId: null,
            dirty: true,
            revision: state.revision + 1
        }));
    },

    selectNode: id => set({
        selectedNodeId: id,
        selectedEdgeId: null
    }),

    selectEdge: id => set({
        selectedNodeId: null,
        selectedEdgeId: id
    }),

    clearSelection: () => set({
        selectedNodeId: null,
        selectedEdgeId: null
    }),

    updateNode: (id, changes) => {
        set(state => ({
            nodes: state.nodes.map(node =>
                node.id === id
                    ? {
                        ...node,
                        data: {
                            ...node.data,
                            ...changes
                        }
                    }
                    : node
            ),
            dirty: true,
            revision: state.revision + 1
        }));
    },

    updateEdge: (id, changes) => {
        set(state => ({
            edges: state.edges.map(edge => {
                if (edge.id !== id) return edge;

                const data = {
                    ...edge.data,
                    ...changes
                };

                if (data.dependencyType !== "redundant") {
                    data.groupId = null;
                }

                return styleEdge({
                    ...edge,
                    data
                });
            }),
            dirty: true,
            revision: state.revision + 1
        }));
    },

    removeNode: id => {
        set(state => ({
            nodes: state.nodes.filter(
                node => node.id !== id
            ),

            edges: state.edges.filter(
                edge =>
                    edge.source !== id &&
                    edge.target !== id
            ),

            selectedNodeId: null,
            selectedEdgeId: null,
            dirty: true,
            revision: state.revision + 1
        }));
    },

    removeEdge: id => {
        set(state => ({
            edges: state.edges.filter(
                edge => edge.id !== id
            ),
            selectedEdgeId: null,
            dirty: true,
            revision: state.revision + 1
        }));
    },

    saveProjectGraph: async () => {
        const {
            project,
            nodes,
            edges,
            saving,
            revision,
            loadVersion
        } = get();

        if (!project || saving) return false;

        const validationError =
            validateGraphBeforeSave(nodes, edges);

        if (validationError) {
            set({ error: validationError });
            return false;
        }

        set({
            saving: true,
            error: ""
        });

        try {
            const graph = serializeGraph(nodes, edges);

            const updatedProject = await saveGraph(
                project._id,
                graph
            );

            if (get().loadVersion !== loadVersion) {
                return false;
            }

            set(state => ({
                project: updatedProject,
                dirty: state.revision !== revision
            }));

            return true;
        } catch (error) {
            if (get().loadVersion === loadVersion) {
                set({
                    error:
                        error.response?.data?.error?.details?.[0]?.message ||
                        error.response?.data?.error?.message ||
                        "Unable to save infrastructure."
                });
            }

            return false;
        } finally {
            if (get().loadVersion === loadVersion) {
                set({ saving: false });
            }
        }
    },

    clearError: () => set({ error: "" }),

    reset: () => set(state => ({
        project: null,
        nodes: [],
        edges: [],
        selectedNodeId: null,
        selectedEdgeId: null,
        loading: false,
        saving: false,
        dirty: false,
        error: "",
        revision: 0,
        loadVersion: state.loadVersion + 1
    }))
}));

export default useGraphStore;