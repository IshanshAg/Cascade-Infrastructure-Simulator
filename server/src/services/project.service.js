import Project from "../models/Project.js";
import Simulation from "../models/Simulation.js";
import AppError from "../utils/AppError.js";

const projectNotFound = () => {
    return new AppError(
        "Project not found",
        404,
        "PROJECT_NOT_FOUND"
    );
};

export const createProject = async (ownerId, data) => {
    return Project.create({
        ownerId,
        name: data.name,
        description: data.description,
        nodes: [],
        edges: []
    });
};

export const listProjects = async ownerId => {
    return Project.aggregate([
        {
            $match: {
                ownerId: Project.schema.path("ownerId").cast(ownerId)
            }
        },
        {
            $sort: {
                updatedAt: -1
            }
        },
        {
            $project: {
                name: 1,
                description: 1,
                createdAt: 1,
                updatedAt: 1,

                nodeCount: {
                    $size: "$nodes"
                },

                edgeCount: {
                    $size: "$edges"
                }
            }
        }
    ]);
};

export const getProject = async (ownerId, projectId) => {
    const project = await Project.findOne({
        _id: projectId,
        ownerId
    });

    if (!project) {
        throw projectNotFound();
    }

    return project;
};

export const updateProject = async (
    ownerId,
    projectId,
    data
) => {
    const project = await Project.findOneAndUpdate(
        {
            _id: projectId,
            ownerId
        },
        {
            $set: data
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!project) {
        throw projectNotFound();
    }

    return project;
};

export const saveGraph = async (
    ownerId,
    projectId,
    graph
) => {
    const project = await Project.findOneAndUpdate(
        {
            _id: projectId,
            ownerId
        },
        {
            $set: {
                nodes: graph.nodes,
                edges: graph.edges
            }
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!project) {
        throw projectNotFound();
    }

    return project;
};

export const deleteProject = async (
    ownerId,
    projectId
) => {
    const project = await getProject(ownerId, projectId);

    await Simulation.deleteMany({
        projectId: project._id
    });

    const result = await Project.deleteOne({
        _id: projectId,
        ownerId
    });

    if (result.deletedCount === 0) {
        throw projectNotFound();
    }
};