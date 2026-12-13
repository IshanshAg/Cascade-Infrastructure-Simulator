import { create } from "zustand";

import { getProject } from "../services/project.service";

import {
    runSimulation
} from "../services/simulation.service";

import {
    getRecoverySummary
} from "../features/simulation/simulation.utils";

const initialState = {
    project: null,
    failedNodeIds: [],
    result: null,
    previousResult: null,
    recovery: null,
    loading: false,
    running: false,
    error: ""
};

const useSimulationStore = create((set, get) => ({
    ...initialState,

    requestVersion: 0,

    loadProject: async projectId => {
        const version = get().requestVersion + 1;

        set({
            ...initialState,
            loading: true,
            requestVersion: version
        });

        try {
            const project = await getProject(projectId);

            const result = await runSimulation(
                projectId,
                []
            );

            if (get().requestVersion !== version) return;

            set({
                project,
                result
            });

        } catch (error) {
            if (get().requestVersion !== version) return;

            set({
                error: error.response?.data?.error?.message ||
                    "Unable to load simulation workspace."
            });

        } finally {
            if (get().requestVersion === version) {
                set({ loading: false });
            }
        }
    },

    toggleFailure: id => {
        if (get().running) return;

        set(state => ({
            failedNodeIds: state.failedNodeIds.includes(id)
                ? state.failedNodeIds.filter(item => item !== id)
                : [...state.failedNodeIds, id]
        }));
    },

    selectAll: () => {
        if (get().running) return;

        set(state => ({
            failedNodeIds:
                state.project?.nodes.map(node => node.id) || []
        }));
    },

    clearSelection: () => {
        if (get().running) return;

        set({ failedNodeIds: [] });
    },

    executeSimulation: async (overrideIds) => {
        const {
            project,
            failedNodeIds,
            result,
            running,
            requestVersion
        } = get();

        if (!project || running) return false;

        const selectedIds = overrideIds ?? failedNodeIds;

        set({
            running: true,
            error: ""
        });

        try {
            const nextResult = await runSimulation(
                project._id,
                selectedIds
            );

            if (
                get().requestVersion !== requestVersion
            ) {
                return false;
            }

            const previousFailures = new Set(
                result?.failedNodeIds || []
            );

            const isRecovery =
                selectedIds.length < previousFailures.size &&
                selectedIds.every(id => previousFailures.has(id));

            set({
                failedNodeIds: [...selectedIds],
                previousResult: result,
                result: nextResult,
                recovery: isRecovery
                    ? getRecoverySummary(result, nextResult)
                    : null
            });

            return true;

        } catch (error) {
            if (
                get().requestVersion === requestVersion
            ) {
                set({
                    error:
                        error.response?.data?.error?.message ||
                        "Simulation execution failed."
                });
            }

            return false;

        } finally {
            if (
                get().requestVersion === requestVersion
            ) {
                set({ running: false });
            }
        }
    },

    recoverComponent: async id => {
        const remaining = (
            get().result?.failedNodeIds || []
        ).filter(item => item !== id);

        return get().executeSimulation(remaining);
    },

    recoverAll: async () => {
        return get().executeSimulation([]);
    },

    clearError: () => set({ error: "" }),

    reset: () => set(state => ({
        ...initialState,
        requestVersion: state.requestVersion + 1
    }))
}));

export default useSimulationStore;