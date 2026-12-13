import api from "./api";

export async function runSimulation(projectId, failedNodeIds) {
    const response = await api.post(
        `/projects/${projectId}/simulate`,
        { failedNodeIds }
    );

    return response.data.data;
}

export async function getProjectCycles(projectId) {
    const response = await api.get(
        `/projects/${projectId}/cycles`
    );

    return response.data.data;
}