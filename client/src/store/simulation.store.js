import { create } from "zustand";

import { getProject } from "../services/project.service";

import {
    runSimulation
} from "../services/simulation.service";

import {
    getRecoverySummary
} from "../features/simulation/simulation.utils";


// ============================================
// INITIAL SIMULATION STATE
// ============================================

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


// ============================================
// SIMULATION STORE
// ============================================

const useSimulationStore = create((set, get) => ({

    ...initialState,

    requestVersion: 0,


    // ============================================
    // LOAD PROJECT AND BASELINE SIMULATION
    // ============================================

    loadProject: async projectId => {

        const version = get().requestVersion + 1;

        set({
            ...initialState,
            loading: true,
            requestVersion: version
        });

        try {

            const project = await getProject(projectId);

            if (get().requestVersion !== version) {
                return;
            }

            // Execute baseline simulation

            const result = await runSimulation(
                projectId,
                []
            );

            if (get().requestVersion !== version) {
                return;
            }

            // Preserve complete simulation result,
            // including graphFingerprint

            set({
                project,
                result
            });

        } catch (error) {

            if (get().requestVersion !== version) {
                return;
            }

            set({
                error:
                    error.response?.data?.error?.message ||
                    "Unable to load simulation workspace."
            });

        } finally {

            if (get().requestVersion === version) {

                set({
                    loading: false
                });
            }
        }
    },


    // ============================================
    // TOGGLE COMPONENT FAILURE
    // ============================================

    toggleFailure: id => {

        if (get().running) return;

        set(state => ({

            failedNodeIds:
                state.failedNodeIds.includes(id)

                    ? state.failedNodeIds.filter(
                        item => item !== id
                    )

                    : [...state.failedNodeIds, id]

        }));
    },


    // ============================================
    // SELECT ALL COMPONENTS
    // ============================================

    selectAll: () => {

        if (get().running) return;

        set(state => ({

            failedNodeIds:
                state.project?.nodes.map(
                    node => node.id
                ) || []

        }));
    },


    // ============================================
    // CLEAR FAILURE SELECTION
    // ============================================

    clearSelection: () => {

        if (get().running) return;

        set({
            failedNodeIds: []
        });
    },


    // ============================================
    // EXECUTE FAILURE SIMULATION
    // ============================================

    executeSimulation: async (overrideIds) => {

        const {
            project,
            failedNodeIds,
            result,
            running,
            requestVersion
        } = get();

        if (!project || running) {
            return false;
        }

        const selectedIds = [
            ...(overrideIds ?? failedNodeIds)
        ];

        set({
            running: true,
            error: ""
        });

        try {

            // Execute simulation through backend API

            const nextResult = await runSimulation(
                project._id,
                selectedIds
            );


            // Ignore outdated API responses

            if (
                get().requestVersion !== requestVersion
            ) {
                return false;
            }


            // Identify previous component failures

            const previousFailures = new Set(
                result?.failedNodeIds || []
            );


            // Determine whether this is a recovery

            const isRecovery =
                selectedIds.length < previousFailures.size &&
                selectedIds.every(
                    id => previousFailures.has(id)
                );


            // Store the complete new simulation result.
            // This includes the latest graphFingerprint.

            set({

                failedNodeIds: [...selectedIds],

                previousResult: result,

                result: nextResult,

                recovery: isRecovery
                    ? getRecoverySummary(
                        result,
                        nextResult
                    )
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

                set({
                    running: false
                });
            }
        }
    },


    // ============================================
    // RECOVER INDIVIDUAL COMPONENT
    // ============================================

    recoverComponent: async id => {

        const remaining = (
            get().result?.failedNodeIds || []
        ).filter(
            item => item !== id
        );

        return get().executeSimulation(remaining);
    },


    // ============================================
    // RECOVER ALL COMPONENTS
    // ============================================

    recoverAll: async () => {

        return get().executeSimulation([]);
    },


    // ============================================
    // CLEAR ERROR
    // ============================================

    clearError: () => set({
        error: ""
    }),


    // ============================================
    // RESET SIMULATION WORKSPACE
    // ============================================

    reset: () => set(state => ({

        ...initialState,

        requestVersion: state.requestVersion + 1

    }))

}));


export default useSimulationStore;