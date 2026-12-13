import api from "./api";

export async function getAnalytics(projectId) {
    const response = await api.get(
        `/projects/${projectId}/analytics`
    );

    return response.data.data;
}

export async function getCriticalNodes(projectId) {
    const response = await api.get(
        `/projects/${projectId}/critical-nodes`
    );

    return response.data.data;
}