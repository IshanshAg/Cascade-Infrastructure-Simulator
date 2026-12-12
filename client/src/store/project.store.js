import { create } from "zustand";
import * as projectService from "../services/project.service";

const toSummary = project => ({
    _id: project._id,
    name: project.name,
    description: project.description,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
    nodeCount: project.nodes?.length ?? 0,
    edgeCount: project.edges?.length ?? 0
});

const useProjectStore = create(set => ({
    projects: [],
    loading: false,
    error: "",

    fetchProjects: async () => {
        set({ loading: true, error: "" });

        try {
            const projects = await projectService.listProjects();

            set({ projects });
        } catch (error) {
            set({
                projects: [],
                error: error.response?.data?.error?.message ||
                    "Unable to load projects."
            });
        } finally {
            set({ loading: false });
        }
    },

    createProject: async data => {
        const project = await projectService.createProject(data);

        set(state => ({
            projects: [
                toSummary(project),
                ...state.projects
            ]
        }));

        return project;
    },

    updateProject: async (id, data) => {
        const project = await projectService.updateProject(
            id,
            data
        );

        set(state => ({
            projects: [
                toSummary(project),
                ...state.projects.filter(
                    item => item._id !== id
                )
            ]
        }));

        return project;
    },

    deleteProject: async id => {
        await projectService.deleteProject(id);

        set(state => ({
            projects: state.projects.filter(
                project => project._id !== id
            )
        }));
    },

    reset: () => set({
        projects: [],
        loading: false,
        error: ""
    })
}));

export default useProjectStore;