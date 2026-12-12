import { MarkerType } from "@xyflow/react";

import {
    COMPONENT_TYPES,
    DEPENDENCY_TYPES
} from "./componentTypes";

export const createNode = (type, position) => ({
    id: crypto.randomUUID(),
    type,
    position,
    data: {
        label: COMPONENT_TYPES[type].label,
        description: ""
    }
});

export const styleEdge = edge => {
    const dependency =
        DEPENDENCY_TYPES[edge.data?.dependencyType] ||
        DEPENDENCY_TYPES.mandatory;

    return {
        ...edge,
        type: "smoothstep",
        label: dependency.label,
        animated: false,
        style: {
            stroke: dependency.color,
            strokeWidth: 1.6,
            strokeDasharray: dependency.dash
        },
        labelStyle: {
            fill: dependency.color,
            fontSize: 10
        },
        labelBgStyle: {
            fill: "#0d1117"
        },
        markerEnd: {
            type: MarkerType.ArrowClosed,
            color: dependency.color
        }
    };
};

export const createEdge = connection => {
    return styleEdge({
        id: crypto.randomUUID(),
        source: connection.source,
        target: connection.target,
        data: {
            dependencyType: "mandatory",
            groupId: null
        }
    });
};

export const serializeGraph = (nodes, edges) => ({
    nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: {
            x: node.position.x,
            y: node.position.y
        },
        data: {
            label: node.data.label.trim(),
            description: node.data.description || ""
        }
    })),

    edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        data: {
            dependencyType:
                edge.data?.dependencyType || "mandatory",

            groupId:
                edge.data?.dependencyType === "redundant"
                    ? edge.data.groupId?.trim() || null
                    : null
        }
    }))
});

export const validateConnection = (
    connection,
    nodes,
    edges
) => {
    const { source, target } = connection;

    if (!source || !target || source === target) {
        return false;
    }

    if (edges.length >= 500) {
        return false;
    }

    const sourceExists = nodes.some(
        node => node.id === source
    );

    const targetExists = nodes.some(
        node => node.id === target
    );

    if (!sourceExists || !targetExists) {
        return false;
    }

    return !edges.some(
        edge =>
            edge.source === source &&
            edge.target === target
    );
};

export const validateGraphBeforeSave = (nodes, edges) => {
    if (nodes.length > 100) {
        return "A project cannot exceed 100 components.";
    }

    if (edges.length > 500) {
        return "A project cannot exceed 500 dependencies.";
    }

    if (nodes.some(node => !node.data.label.trim())) {
        return "Every component must have a name.";
    }

    const invalidRedundancy = edges.some(
        edge =>
            edge.data?.dependencyType === "redundant" &&
            !edge.data.groupId?.trim()
    );

    if (invalidRedundancy) {
        return "Every redundant dependency requires a group ID.";
    }

    return null;
};