import api from "./api";

export async function saveScenario(projectId, payload) {
    const response = await api.post(
        `/projects/${projectId}/simulations`,
        payload
    );

    return response.data.data;
}

export async function getHistory(
    projectId,
    page = 1,
    limit = 10
) {
    const response = await api.get(
        `/projects/${projectId}/simulations`,
        {
            params: { page, limit }
        }
    );

    return response.data.data;
}

export async function getScenario(
    projectId,
    simulationId
) {
    const response = await api.get(
        `/projects/${projectId}/simulations/${simulationId}`
    );

    return response.data.data;
}

export async function deleteScenario(
    projectId,
    simulationId
) {
    const response = await api.delete(
        `/projects/${projectId}/simulations/${simulationId}`
    );

    return response.data.data;
}