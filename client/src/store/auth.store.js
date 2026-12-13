import { create } from "zustand";

import * as authService from "../services/auth.service";

const useAuthStore = create(set => ({
    user: null,
    initializing: true,

    initialize: async () => {
        try {
            const user = await authService.getCurrentUser();

            set({ user });
        } catch {
            set({ user: null });
        } finally {
            set({ initializing: false });
        }
    },

    register: async credentials => {
        const user = await authService.register(credentials);

        set({ user });

        return user;
    },

    login: async credentials => {
        const user = await authService.login(credentials);

        set({ user });

        return user;
    },

    logout: async () => {
        await authService.logout();

        set({ user: null });
    },

    clearSession: () => set({
        user: null,
        initializing: false
    }),
}));

export default useAuthStore;