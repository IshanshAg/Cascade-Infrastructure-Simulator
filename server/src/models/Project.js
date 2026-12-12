import mongoose from "mongoose";

const nodeSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true
        },

        type: {
            type: String,
            required: true,
            enum: [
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
            ]
        },

        data: {
            label: {
                type: String,
                required: true,
                trim: true,
                maxlength: 100
            },

            description: {
                type: String,
                default: "",
                maxlength: 500
            }
        },

        position: {
            x: {
                type: Number,
                required: true
            },

            y: {
                type: Number,
                required: true
            }
        }
    },
    { _id: false }
);

const edgeSchema = new mongoose.Schema(
    {
        id: {
            type: String,
            required: true
        },

        source: {
            type: String,
            required: true
        },

        target: {
            type: String,
            required: true
        },

        data: {
            dependencyType: {
                type: String,
                enum: ["mandatory", "optional", "redundant"],
                default: "mandatory"
            },

            groupId: {
                type: String,
                default: null
            }
        }
    },
    { _id: false }
);

const projectSchema = new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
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
            default: "",
            maxlength: 500
        },

        nodes: {
            type: [nodeSchema],
            default: [],
            validate: {
                validator: nodes => nodes.length <= 100,
                message: "A project cannot exceed 100 nodes"
            }
        },

        edges: {
            type: [edgeSchema],
            default: [],
            validate: {
                validator: edges => edges.length <= 500,
                message: "A project cannot exceed 500 edges"
            }
        }
    },
    {
        timestamps: true
    }
);

projectSchema.index({
    ownerId: 1,
    updatedAt: -1
});

const Project = mongoose.model("Project", projectSchema);

export default Project;