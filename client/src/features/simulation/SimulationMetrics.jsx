import useSimulationStore from "../../store/simulation.store";

export default function SimulationMetrics() {
    const result = useSimulationStore(
        state => state.result
    );

    const recovery = useSimulationStore(
        state => state.recovery
    );

    if (!result) return null;

    const metrics = result.metrics;

    const items = [
        {
            label: "Blast radius",
            value: `${metrics.blastRadius}%`,
            color: "text-orange-400"
        },
        {
            label: "Availability",
            value: `${metrics.availabilityRate}%`,
            color: "text-emerald-400"
        },
        {
            label: "Direct failures",
            value: metrics.failed,
            color: "text-red-400"
        },
        {
            label: "Cascading impact",
            value: metrics.cascadingFailures,
            color: "text-orange-400"
        },
        {
            label: "Degraded",
            value: metrics.degraded,
            color: "text-amber-400"
        },
        {
            label: "Engine execution",
            value: `${result.durationMs} ms`,
            color: "text-slate-300"
        }
    ];

    return (
        <section className="simulation-metrics-section">

            <div className="simulation-metrics">

                {items.map(item => (
                    <div
                        key={item.label}
                        className="simulation-metric"
                    >
                        <p className="text-xs text-slate-400">
                            {item.label}
                        </p>

                        <p className={`text-xl font-semibold
                                       mt-2 ${item.color}`}>
                            {item.value}
                        </p>
                    </div>
                ))}

            </div>

            {recovery && (
                <div className="recovery-summary">

                    <span>
                        {recovery.improvedComponents.length}
                        {" components improved"}
                    </span>

                    <span>
                        Blast radius reduction:
                        {" "}{recovery.blastRadiusReduction} pp
                    </span>

                    <span>
                        Availability gain:
                        {" "}{recovery.availabilityGain} pp
                    </span>

                </div>
            )}

        </section>
    );
}