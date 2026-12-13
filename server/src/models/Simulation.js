import mongoose from "mongoose";

const simulationSchema = new mongoose.Schema(
    {
        projectId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Project",
            required: true
        },

        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        },

        graphSnapshot: {
            nodes: {
                type: [mongoose.Schema.Types.Mixed],
                required: true
            },

            edges: {
                type: [mongoose.Schema.Types.Mixed],
                required: true
            }
        },

        failedNodeIds: {
            type: [String],
            default: []
        },

        result: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        engineVersion: {
            type: String,
            default: "1.0.0"
        }
    },
    {
        timestamps: true
    }
);

simulationSchema.index({
    projectId: 1,
    createdAt: -1,
    _id: -1
});

const Simulation = mongoose.model(
    "Simulation",
    simulationSchema
);

export default Simulation;