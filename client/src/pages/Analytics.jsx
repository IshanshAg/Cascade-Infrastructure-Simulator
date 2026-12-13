import { useEffect, useState } from "react";

import {
    useParams,
    useNavigate
} from "react-router-dom";

import {
    ArrowLeft,
    RefreshCw
} from "lucide-react";

import {
    getAnalytics
} from "../services/analytics.service";

import ResilienceScore from
    "../features/analytics/ResilienceScore";

import AnalyticsCharts from
    "../features/analytics/AnalyticsCharts";

import CriticalNodesTable from
    "../features/analytics/CriticalNodesTable";

import "../features/analytics/analytics.css";

export default function Analytics() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let active = true;

        async function load() {
            setLoading(true);
            setError("");
            setAnalytics(null);

            try {
                const data = await getAnalytics(id);

                if (active) {
                    setAnalytics(data);
                }

            } catch (error) {
                if (active) {
                    setError(
                        error.response?.data?.error?.message ||
                        "Unable to load analytics."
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

    }, [id, revision]);

    const overview = analytics ? [
        {
            label: "Components",
            value: analytics.overview.totalComponents
        },
        {
            label: "Dependencies",
            value: analytics.overview.totalDependencies
        },
        {
            label: "Single points of failure",
            value:
                analytics.resilience.singlePointsOfFailure
        },
        {
            label: "Detected cycle paths",
            value:
                analytics.overview.circularDependencies
        }
    ] : [];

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
                        <h1 className="text-lg font-semibold">
                            Infrastructure Analytics
                        </h1>

                        <p className="text-xs text-slate-400">
                            {analytics?.projectName}
                        </p>
                    </div>

                </div>

                <button
                    disabled={loading}
                    onClick={() =>
                        setRevision(value => value + 1)
                    }
                    className="analytics-button"
                >
                    <RefreshCw aria-hidden="true" size={15} />
                    Refresh
                </button>

            </header>

            <div className="analytics-content">

                {loading && (
                    <p role="status" className="text-sm text-slate-400">
                        Analyzing infrastructure...
                    </p>
                )}

                {error && (
                    <p role="alert" className="text-red-400">
                        {error}
                    </p>
                )}

                {analytics && (
                    <>
                        <div className="analytics-overview">

                            {overview.map(item => (
                                <section
                                    key={item.label}
                                    className="analytics-card"
                                >
                                    <p className="text-xs
                                                  text-slate-400">
                                        {item.label}
                                    </p>

                                    <p className="text-2xl
                                                  font-semibold mt-2">
                                        {item.value}
                                    </p>
                                </section>
                            ))}

                        </div>

                        <div className="analytics-main-grid">

                            <ResilienceScore
                                resilience={
                                    analytics.resilience
                                }
                            />

                            <div className="space-y-4">
                                <AnalyticsCharts
                                    analytics={analytics}
                                />
                            </div>

                        </div>

                        <CriticalNodesTable
                            nodes={analytics.criticalNodes}
                        />

                        <p className="text-xs text-slate-400">
                            Analysis completed in
                            {" "}{analytics.durationMs} ms.
                        </p>
                    </>
                )}

            </div>

        </main>
    );
}