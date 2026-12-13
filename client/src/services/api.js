import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "/api/v1",
    withCredentials: true,
    timeout: 10000
});

api.interceptors.response.use(
    response => response,

    error => {
        const status = error.response?.status;

        const url = error.config?.url || "";

        const isAuthRequest =
            url.startsWith("/auth/");

        if (
            status === 401 &&
            !isAuthRequest
        ) {
            window.dispatchEvent(
                new Event("cascade:session-expired")
            );
        }

        return Promise.reject(error);
    }
);

export default api;