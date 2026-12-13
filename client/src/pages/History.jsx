import { useEffect, useRef, useState } from "react";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import {
    ArrowLeft,
    Trash2,
    Eye
} from "lucide-react";

import {
    getHistory,
    getScenario,
    deleteScenario
} from "../services/history.service";

import ScenarioReplay from
    "../features/history/ScenarioReplay";

import ScenarioComparison from
    "../features/history/ScenarioComparison";

import "../features/analytics/analytics.css";

export default function History() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [history, setHistory] = useState(null);
    const [page, setPage] = useState(1);
    const [revision, setRevision] = useState(0);

    const [selected, setSelected] = useState([]);
    const [replay, setReplay] = useState(null);
    const [comparison, setComparison] = useState(null);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const activeRequest = useRef({ version: 0 });

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            setError("");
            setHistory(null);

            try {
                const data = await getHistory(id, page);

                if (active) {
                    setHistory(data);
                }

            } catch (error) {
                if (active) {
                    setError(
                        error.response?.data?.error?.message ||
                        "Unable to load simulation history."
                    );
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        load();

        return () => {
            active = false;
        };

    }, [id, page, revision]);

    useEffect(() => {
        const request = activeRequest.current;

        return () => {
            request.version++;
        };
    }, []);

    useEffect(() => {
        if (replay) document.getElementById("replay-section")?.focus();
    }, [replay]);

    useEffect(() => {
        if (comparison) document.getElementById("comparison-section")?.focus();
    }, [comparison]);

    function toggleSelection(simulationId) {
        setComparison(null);

        setSelected(current => {
            if (current.includes(simulationId)) {
                return current.filter(
                    item => item !== simulationId
                );
            }

            if (current.length >= 2) {
                return current;
            }

            return [...current, simulationId];
        });
    }

    async function handleReplay(simulationId) {
        const version = ++activeRequest.current.version;

        setBusy(true);
        setError("");

        try {
            const scenario = await getScenario(
                id,
                simulationId
            );

            if (activeRequest.current.version === version) {
                setReplay(scenario);
            }

        } catch (error) {
            if (activeRequest.current.version === version) {
                setError(
                    error.response?.data?.error?.message ||
                    "Unable to open scenario."
                );
            }

        } finally {
            if (activeRequest.current.version === version) {
                setBusy(false);
            }
        }
    }

    async function handleCompare() {
        if (selected.length !== 2) return;

        const version = ++activeRequest.current.version;

        setBusy(true);
        setError("");

        try {
            const results = await Promise.all(
                selected.map(simulationId =>
                    getScenario(id, simulationId)
                )
            );

            if (activeRequest.current.version === version) {
                setComparison(results);
            }

        } catch (error) {
            if (activeRequest.current.version === version) {
                setError(
                    error.response?.data?.error?.message ||
                    "Unable to compare scenarios."
                );
            }

        } finally {
            if (activeRequest.current.version === version) {
                setBusy(false);
            }
        }
    }

    async function handleDelete(simulationId) {
        const confirmed = window.confirm(
            "Permanently delete this saved scenario?"
        );

        if (!confirmed) return;

        const version = ++activeRequest.current.version;

        setBusy(true);
        setError("");

        try {
            await deleteScenario(id, simulationId);

            if (activeRequest.current.version !== version) return;

            document.querySelector("h1")?.focus();
            setSelected(current =>
                current.filter(
                    item => item !== simulationId
                )
            );

            setReplay(current =>
                current?._id === simulationId
                    ? null
                    : current
            );

            setComparison(null);

            if (
                history?.simulations.length === 1 &&
                page > 1
            ) {
                setPage(value => value - 1);
            } else {
                setRevision(value => value + 1);
            }

        } catch (error) {
            if (activeRequest.current.version === version) {
                setError(
                    error.response?.data?.error?.message ||
                    "Unable to delete scenario."
                );
            }

        } finally {
            if (activeRequest.current.version === version) {
                setBusy(false);
            }
        }
    }

    return (
        <main className="analytics-page">

            <header className="analytics-header">

                <div className="flex items-center gap-3">

                    <button
                        aria-label="Back to simulation"
                        onClick={() =>
                            navigate(`/projects/${id}/simulation`)
                        }
                    >
                        <ArrowLeft aria-hidden="true" size={20} />
                    </button>

                    <div>
                        <h1 tabIndex={-1} className="text-lg font-semibold">
                            Simulation History
                        </h1>

                        <p className="text-xs text-slate-400">
                            Saved infrastructure scenarios
                        </p>
                    </div>

                </div>

                <button
                    disabled={
                        selected.length !== 2 ||
                        busy ||
                        loading
                    }
                    onClick={handleCompare}
                    className="analytics-button"
                >
                    Compare selected ({selected.length}/2)
                </button>

            </header>

            <div className="analytics-content">
                <span role="status" className="sr-only">{busy && "Processing scenario…"}</span>

                {error && (
                    <p role="alert" className="text-red-400">
                        {error}
                    </p>
                )}

                {loading && (
                    <p role="status" className="text-sm text-slate-400">
                        Loading simulation history...
                    </p>
                )}

                {history && (
                    <section className="analytics-card">

                        <h2 className="analytics-card-title">
                            Saved scenarios
                        </h2>

                        <div className="overflow-x-auto mt-4" tabIndex={0} role="region" aria-label="Simulation history">

                            <table className="analytics-table">

                                <thead>
                                    <tr>
                                        <th scope="col">Select</th>
                                        <th scope="col">Scenario</th>
                                        <th scope="col">Blast radius</th>
                                        <th scope="col">Availability</th>
                                        <th scope="col">Created</th>
                                        <th scope="col">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {history.simulations.map(
                                        scenario => (
                                            <tr key={scenario._id}>

                                                <td>
                                                    <input
                                                        type="checkbox"
                                                        aria-label={
                                                            `Select ${scenario.name}`
                                                        }
                                                        checked={
                                                            selected.includes(
                                                                scenario._id
                                                            )
                                                        }
                                                        disabled={
                                                            busy ||
                                                            (
                                                                selected.length === 2 &&
                                                                !selected.includes(
                                                                    scenario._id
                                                                )
                                                            )
                                                        }
                                                        onChange={() =>
                                                            toggleSelection(
                                                                scenario._id
                                                            )
                                                        }
                                                    />
                                                </td>

                                                <td>
                                                    <p>
                                                        {scenario.name}
                                                    </p>

                                                    <p className="text-xs
                                                                  text-slate-400">
                                                        {scenario.description}
                                                    </p>
                                                </td>

                                                <td>
                                                    {scenario.result.metrics.blastRadius}%
                                                </td>

                                                <td>
                                                    {scenario.result.metrics.availabilityRate}%
                                                </td>

                                                <td>
                                                    {new Date(
                                                        scenario.createdAt
                                                    ).toLocaleString()}
                                                </td>

                                                <td>
                                                    <div className="flex gap-3">

                                                        <button
                                                            disabled={busy}
                                                            aria-label={
                                                                `Replay ${scenario.name}`
                                                            }
                                                            onClick={() =>
                                                                handleReplay(
                                                                    scenario._id
                                                                )
                                                            }
                                                        >
                                                            <Eye aria-hidden="true" size={16} />
                                                        </button>

                                                        <button
                                                            disabled={busy}
                                                            aria-label={
                                                                `Delete ${scenario.name}`
                                                            }
                                                            onClick={() =>
                                                                handleDelete(
                                                                    scenario._id
                                                                )
                                                            }
                                                            className="text-red-400"
                                                        >
                                                            <Trash2 aria-hidden="true" size={16} />
                                                        </button>

                                                    </div>
                                                </td>

                                            </tr>
                                        )
                                    )}

                                </tbody>

                            </table>

                        </div>

                        {history.simulations.length === 0 && (
                            <p className="text-sm text-slate-400 py-8">
                                No saved scenarios yet.
                                Save a simulation from the Simulation Lab.
                            </p>
                        )}

                        <div className="flex justify-between
                                        items-center mt-4">

                            <button
                                disabled={page <= 1 || busy}
                                onClick={() =>
                                    setPage(value => value - 1)
                                }
                                className="analytics-button"
                            >
                                Previous
                            </button>

                            <span className="text-xs text-slate-400">
                                Page {page} of
                                {" "}
                                {Math.max(
                                    1,
                                    history.pagination.totalPages
                                )}
                            </span>

                            <button
                                disabled={
                                    busy ||
                                    page >= history.pagination.totalPages
                                }
                                onClick={() =>
                                    setPage(value => value + 1)
                                }
                                className="analytics-button"
                            >
                                Next
                            </button>

                        </div>

                    </section>
                )}

                {comparison && (
                    <div id="comparison-section" tabIndex={-1} role="region" aria-label="Scenario comparison">
                    <ScenarioComparison
                        first={comparison[0]}
                        second={comparison[1]}
                    />
                    </div>
                )}

                {replay && (
                    <div id="replay-section" tabIndex={-1} role="region" aria-label="Scenario replay">
                        <ScenarioReplay scenario={replay} />
                    </div>
                )}

            </div>

        </main>
    );
}