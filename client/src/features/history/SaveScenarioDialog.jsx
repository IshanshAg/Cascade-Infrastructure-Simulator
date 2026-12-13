import AccessibleDialog from "../../components/AccessibleDialog";
import { useRef, useState } from "react";

import {
    saveScenario
} from "../../services/history.service";


export default function SaveScenarioDialog({
    projectId,
    failedNodeIds,
    graphFingerprint,
    onClose,
    onSaved
}) {

    // ============================================
    // LOCAL COMPONENT STATE
    // ============================================

    const [name, setName] = useState("");

    const [description, setDescription] = useState("");

    const [saving, setSaving] = useState(false);

    const dismissed = useRef(false);
    function dismiss() {
        dismissed.current = true;
        onClose();
    }

    const [error, setError] = useState("");

    const [stale, setStale] = useState(false);


    // ============================================
    // HANDLE SCENARIO SAVING
    // ============================================

    async function handleSubmit(event) {

        event.preventDefault();

        if (saving || stale || !name.trim()) {
            return;
        }

        setSaving(true);

        setError("");

        try {

            const scenario = await saveScenario(
                projectId,
                {
                    name,
                    description,
                    failedNodeIds,
                    graphFingerprint
                }
            );

            if (!dismissed.current) onSaved(scenario);

            if (!dismissed.current) onClose();

        } catch (error) {

            // Handle outdated simulation results

            if (
                error.response?.data?.error?.code ===
                "STALE_SIMULATION"
            ) {

                setStale(true);

                setError(
                    "Infrastructure changed. Refresh the project and run the simulation again."
                );

                return;
            }

            // Handle other API errors

            setError(
                error.response?.data?.error?.message ||
                "Unable to save scenario."
            );

        } finally {

            setSaving(false);
        }
    }


    // ============================================
    // SAVE SCENARIO DIALOG
    // ============================================

    return (

        <AccessibleDialog titleId="save-scenario-title" onClose={dismiss} busy={saving}>

                {/* Dialog Title */}

                <h2
                    id="save-scenario-title"
                    className="text-lg font-semibold"
                >
                    Save simulation scenario
                </h2>


                {/* Dialog Description */}

                <p className="text-xs text-slate-400 mt-2">
                    Save a snapshot of the current stored
                    infrastructure and its simulated failures.
                </p>


                {/* Scenario Form */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 mt-5"
                >

                    {/* Scenario Name */}

                    <label className="block text-sm">

                        Scenario name

                        <input id="scenario-name" name="name"
                            data-initial-focus
                            required
                            maxLength={100}
                            value={name}
                            onChange={event =>
                                setName(event.target.value)
                            }
                            className="studio-input mt-2"
                            placeholder="Database cluster outage"
                        />

                    </label>


                    {/* Scenario Description */}

                    <label className="block text-sm">

                        Description

                        <textarea id="scenario-description" name="description"
                            maxLength={500}
                            rows={3}
                            value={description}
                            onChange={event =>
                                setDescription(event.target.value)
                            }
                            className="studio-input mt-2"
                        />

                    </label>


                    {/* Failed Component Count */}

                    <p className="text-xs text-slate-400">

                        {failedNodeIds.length} directly failed
                        components

                    </p>


                    {/* Error Notification */}

                    {error && (

                        <p
                            role="alert"
                            className="text-xs text-red-400"
                        >
                            {error}
                        </p>

                    )}


                    {/* Dialog Actions */}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            
                            onClick={dismiss}
                            className="studio-secondary-button"
                        >
                            {saving ? "Close" : "Cancel"}
                        </button>


                        <button
                            type="submit"
                            disabled={
                                saving ||
                                stale ||
                                !name.trim()
                            }
                            className="studio-primary-button"
                        >
                            {saving
                                ? "Saving..."
                                : "Save scenario"}
                        </button>

                    </div>

                </form>

            </AccessibleDialog>
    );
}