const RISK_COLORS = {
    critical: "text-red-400",
    high: "text-orange-400",
    moderate: "text-amber-400",
    low: "text-emerald-400"
};

export default function CriticalNodesTable({ nodes }) {
    return (
        <section className="analytics-card">

            <h2 className="analytics-card-title">
                Critical component ranking
            </h2>

            <p className="text-xs text-slate-400 mt-2">
                Ranked by the impact of each component
                failing independently.
            </p>

            <div className="overflow-x-auto mt-4" tabIndex={0} role="region" aria-label="Critical component ranking">

                <table className="analytics-table">

                    <thead>
                        <tr>
                            <th scope="col">Rank</th>
                            <th scope="col">Component</th>
                            <th scope="col">Blast radius</th>
                            <th scope="col">Cascading impact</th>
                            <th scope="col">Availability</th>
                            <th scope="col">SPOF</th>
                            <th scope="col">Risk</th>
                        </tr>
                    </thead>

                    <tbody>

                        {nodes.map(node => (
                            <tr key={node.nodeId}>

                                <td>{node.rank}</td>

                                <td>
                                    <p className="font-medium">
                                        {node.label}
                                    </p>

                                    <p className="text-xs
                                                  text-slate-400">
                                        {node.componentType}
                                    </p>
                                </td>

                                <td>{node.blastRadius}%</td>

                                <td>
                                    {node.cascadingFailures}
                                </td>

                                <td>
                                    {node.availabilityRate}%
                                </td>

                                <td>
                                    {node.isSinglePointOfFailure
                                        ? "Yes"
                                        : "No"}
                                </td>

                                <td className={
                                    RISK_COLORS[node.riskLevel]
                                }>
                                    {node.riskLevel}
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

                {nodes.length === 0 && (
                    <p className="text-xs text-slate-400 py-4">
                        No components to analyze.
                    </p>
                )}

            </div>

        </section>
    );
}