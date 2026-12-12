import * as projectService from "../services/project.service.js";

export const createProject = async (req, res, next) => {
    try {
        const project = await projectService.createProject(
            req.user.id,
            req.body
        );

        res.status(201).json({
            success: true,
            data: { project }
        });
    } catch (error) {
        next(error);
    }
};

export const listProjects = async (req, res, next) => {
    try {
        const projects = await projectService.listProjects(
            req.user.id
        );

        res.status(200).json({
            success: true,
            data: { projects }
        });
    } catch (error) {
        next(error);
    }
};

export const getProject = async (req, res, next) => {
    try {
        const project = await projectService.getProject(
            req.user.id,
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: { project }
        });
    } catch (error) {
        next(error);
    }
};

export const updateProject = async (req, res, next) => {
    try {
        const project = await projectService.updateProject(
            req.user.id,
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            data: { project }
        });
    } catch (error) {
        next(error);
    }
};

export const saveGraph = async (req, res, next) => {
    try {
        const project = await projectService.saveGraph(
            req.user.id,
            req.params.id,
            req.body
        );

        res.status(200).json({
            success: true,
            data: { project }
        });
    } catch (error) {
        next(error);
    }
};

export const deleteProject = async (req, res, next) => {
    try {
        await projectService.deleteProject(
            req.user.id,
            req.params.id
        );

        res.status(200).json({
            success: true,
            data: {
                message: "Project deleted successfully"
            }
        });
    } catch (error) {
        next(error);
    }
};