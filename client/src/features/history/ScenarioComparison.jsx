import {
    compareScenarios
} from "./history.utils";

export default function ScenarioComparison({
    first,
    second
}) {
    const comparison = compareScenarios(
        first,
        second
    );

    return (
        <section className="analytics-card">

            <h2 className="analytics-card-title">
                Scenario comparison
            </h2>

            {!comparison.sameGraph && (
                <p className="text-xs text-amber-400 mt-3">
                    These scenarios use different infrastructure
                    configurations. Metric differences may reflect
                    topology changes as well as failure selections.
                </p>
            )}

            {first.engineVersion !== second.engineVersion && (
                <p className="text-xs text-amber-400 mt-3">
                    These scenarios use different engine versions.
                </p>
            )}

            <div className="overflow-x-auto mt-4">

                <table className="analytics-table">

                    <thead>
                        <tr>
                            <th>Metric</th>
                            <th>{first.name}</th>
                            <th>{second.name}</th>
                            <th>Change</th>
                        </tr>
                    </thead>

                    <tbody>

                        {comparison.metrics.map(metric => (
                            <tr key={metric.label}>

                                <td>{metric.label}</td>

                                <td>
                                    {metric.first}{metric.unit}
                                </td>

                                <td>
                                    {metric.second}{metric.unit}
                                </td>

                                <td>
                                    {metric.difference > 0
                                        ? "+"
                                        : ""}

                                    {metric.difference}

                                    {metric.unit === "%"
                                        ? " pp"
                                        : ""}
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

        </section>
    );
}