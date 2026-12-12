import { z } from "zod";

export const NODE_TYPES = [
    "frontend",
    "apiGateway",
    "backend",
    "database",
    "authentication",
    "cache",
    "loadBalancer",
    "messageQueue",
    "objectStorage",
    "externalApi",
    "payment",
    "custom"
];

const idSchema = z.string().trim().min(1).max(100);

const nodeSchema = z.object({
    id: idSchema,

    type: z.enum(NODE_TYPES),

    data: z.object({
        label: z.string().trim().min(1).max(100),
        description: z.string().max(500).default("")
    }).strict(),

    position: z.object({
        x: z.number().finite(),
        y: z.number().finite()
    }).strict()
}).strict();

const edgeSchema = z.object({
    id: idSchema,

    source: idSchema,

    target: idSchema,

    data: z.object({
        dependencyType: z.enum([
            "mandatory",
            "optional",
            "redundant"
        ]).default("mandatory"),

        groupId: idSchema.nullable().default(null)
    }).strict()
}).strict();

export const graphSchema = z.object({
    nodes: z.array(nodeSchema).max(100),

    edges: z.array(edgeSchema).max(500)
}).strict().superRefine((graph, ctx) => {
    const nodeIds = new Set();
    const edgeIds = new Set();
    const connections = new Set();

    graph.nodes.forEach((node, index) => {
        if (nodeIds.has(node.id)) {
            ctx.addIssue({
                code: "custom",
                path: ["nodes", index, "id"],
                message: `Duplicate node ID: ${node.id}`
            });
        }

        nodeIds.add(node.id);
    });

    graph.edges.forEach((edge, index) => {
        const addError = (field, message) => {
            ctx.addIssue({
                code: "custom",
                path: ["edges", index, ...field],
                message
            });
        };

        if (edgeIds.has(edge.id)) {
            addError(["id"], "Duplicate edge ID");
        }

        edgeIds.add(edge.id);

        if (!nodeIds.has(edge.source)) {
            addError(["source"], "Source node does not exist");
        }

        if (!nodeIds.has(edge.target)) {
            addError(["target"], "Target node does not exist");
        }

        if (edge.source === edge.target) {
            addError(["target"], "Self-loops are not allowed");
        }

        const connection = JSON.stringify([
            edge.source,
            edge.target
        ]);

        if (connections.has(connection)) {
            addError([], "Duplicate dependency connection");
        }

        connections.add(connection);

        const { dependencyType, groupId } = edge.data;

        if (dependencyType === "redundant" && !groupId) {
            addError(
                ["data", "groupId"],
                "Redundant dependencies require a group ID"
            );
        }

        if (dependencyType !== "redundant" && groupId !== null) {
            addError(
                ["data", "groupId"],
                "Only redundant dependencies can have a group ID"
            );
        }
    });
});