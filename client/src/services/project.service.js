import api from "./api";

export const listProjects = async () => {
    const response = await api.get("/projects");

    return response.data.data.projects;
};

export const createProject = async data => {
    const response = await api.post("/projects", data);

    return response.data.data.project;
};

export const getProject = async id => {
    const response = await api.get(`/projects/${id}`);

    return response.data.data.project;
};

export const updateProject = async (id, data) => {
    const response = await api.patch(
        `/projects/${id}`,
        data
    );

    return response.data.data.project;
};

export const deleteProject = async id => {
    await api.delete(`/projects/${id}`);
};

export const saveGraph = async (id, graph) => {
    const response = await api.put(
        `/projects/${id}/graph`,
        graph
    );

    return response.data.data.project;
};