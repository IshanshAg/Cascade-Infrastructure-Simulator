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

            <p className="text-xs text-slate-500 mt-2">
                Ranked by the impact of each component
                failing independently.
            </p>

            <div className="overflow-x-auto mt-4">

                <table className="analytics-table">

                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Component</th>
                            <th>Blast radius</th>
                            <th>Cascading impact</th>
                            <th>Availability</th>
                            <th>SPOF</th>
                            <th>Risk</th>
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
                                                  text-slate-500">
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
                    <p className="text-xs text-slate-500 py-4">
                        No components to analyze.
                    </p>
                )}

            </div>

        </section>
    );
}