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
            required: true,
            validate: {
                validator: ids => ids.length > 0,
                message: "At least one failed node is required"
            }
        },

        result: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        }
    },
    {
        timestamps: true
    }
);

simulationSchema.index({
    projectId: 1,
    createdAt: -1
});

const Simulation = mongoose.model(
    "Simulation",
    simulationSchema
);

export default Simulation;