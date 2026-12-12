import api from "./api";

export const register = async credentials => {
    const response = await api.post(
        "/auth/register",
        credentials
    );

    return response.data.data.user;
};

export const login = async credentials => {
    const response = await api.post(
        "/auth/login",
        credentials
    );

    return response.data.data.user;
};

export const logout = async () => {
    await api.post("/auth/logout");
};

export const getCurrentUser = async () => {
    const response = await api.get("/auth/me");

    return response.data.data.user;
};