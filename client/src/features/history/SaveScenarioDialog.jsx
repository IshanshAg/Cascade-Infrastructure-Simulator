import { useState } from "react";

import {
    saveScenario
} from "../../services/history.service";

export default function SaveScenarioDialog({
    projectId,
    failedNodeIds,
    onClose,
    onSaved
}) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();

        setSaving(true);
        setError("");

        try {
            const scenario = await saveScenario(
                projectId,
                {
                    name,
                    description,
                    failedNodeIds
                }
            );

            onSaved(scenario);
            onClose();

        } catch (error) {
            setError(
                error.response?.data?.error?.message ||
                "Unable to save scenario."
            );

        } finally {
            setSaving(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-black/70
                        flex items-center justify-center p-4">

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="save-scenario-title"
                className="w-full max-w-md bg-[#161b22]
                           border border-slate-700
                           rounded-lg p-6"
            >
                <h2
                    id="save-scenario-title"
                    className="text-lg font-semibold"
                >
                    Save simulation scenario
                </h2>

                <p className="text-xs text-slate-400 mt-2">
                    Save a snapshot of the current stored
                    infrastructure and its simulated failures.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4 mt-5"
                >
                    <label className="block text-sm">
                        Scenario name

                        <input
                            autoFocus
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

                    <label className="block text-sm">
                        Description

                        <textarea
                            maxLength={500}
                            rows={3}
                            value={description}
                            onChange={event =>
                                setDescription(event.target.value)
                            }
                            className="studio-input mt-2"
                        />
                    </label>

                    <p className="text-xs text-slate-400">
                        {failedNodeIds.length} directly failed
                        components
                    </p>

                    {error && (
                        <p
                            role="alert"
                            className="text-xs text-red-400"
                        >
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            disabled={saving}
                            onClick={onClose}
                            className="studio-secondary-button"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="studio-primary-button"
                        >
                            {saving ? "Saving..." : "Save scenario"}
                        </button>

                    </div>

                </form>

            </section>

        </div>
    );
}