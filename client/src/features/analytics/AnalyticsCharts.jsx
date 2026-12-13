import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend
} from "recharts";

const COLORS = {
    mandatory: "#3b82f6",
    optional: "#eab308",
    redundant: "#22c55e",

    critical: "#ef4444",
    high: "#f97316",
    moderate: "#eab308",
    low: "#22c55e"
};

const tooltipStyle = {
    backgroundColor: "#161b22",
    border: "1px solid #30363d",
    borderRadius: "6px",
    fontSize: "12px"
};

function DistributionChart({ title, distribution }) {
    const data = Object.entries(distribution)
        .filter(([, value]) => value > 0)
        .map(([name, value]) => ({
            name,
            value
        }));

    return (
        <section className="analytics-card">

            <h2 className="analytics-card-title">
                {title}
            </h2>

            {data.length === 0 ? (
                <div className="h-60 flex items-center
                                justify-center text-xs
                                text-slate-400">
                    No data available.
                </div>
            ) : (
                <ResponsiveContainer
                    width="100%"
                    height={240}
                >
                    <PieChart>

                        <Pie isAnimationActive={false}
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={2}
                            stroke="none"
                        >
                            {data.map(item => (
                                <Cell
                                    key={item.name}
                                    fill={
                                        COLORS[item.name] ||
                                        "#64748b"
                                    }
                                />
                            ))}
                        </Pie>

                        <Tooltip
                            contentStyle={tooltipStyle}
                        />

                        <Legend
                            wrapperStyle={{
                                fontSize: "12px"
                            }}
                        />

                    </PieChart>
                </ResponsiveContainer>
            )}

            {data.length > 0 && (
                <details className="mt-3 text-sm">
                    <summary>View {title.toLowerCase()} values</summary>
                    <ul>{data.map(item => (
                        <li key={item.name}>{item.name}: {item.value}</li>
                    ))}</ul>
                </details>
            )}
        </section>
    );
}

export default function AnalyticsCharts({ analytics }) {
    const ranking = analytics.criticalNodes.slice(0, 10);

    return (
        <>
            <section className="analytics-card">

                <h2 className="analytics-card-title">
                    Top component failure impacts
                </h2>

                {ranking.length === 0 ? (
                    <p className="text-xs text-slate-400 py-8">
                        No infrastructure components.
                    </p>
                ) : (
                    <ResponsiveContainer
                        width="100%"
                        height={Math.max(
                            280,
                            ranking.length * 36
                        )}
                    >
                        <BarChart
                            data={ranking}
                            layout="vertical"
                            margin={{
                                left: 10,
                                right: 15
                            }}
                        >
                            <CartesianGrid
                                stroke="#30363d"
                                strokeDasharray="3 3"
                                horizontal={false}
                            />

                            <XAxis
                                type="number"
                                domain={[0, 100]}
                                tickFormatter={v => `${v}%`}
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 11
                                }}
                            />

                            <YAxis
                                type="category"
                                dataKey="label"
                                width={125}
                                tick={{
                                    fill: "#94a3b8",
                                    fontSize: 11
                                }}
                            />

                            <Tooltip
                                contentStyle={tooltipStyle}
                                formatter={value => [
                                    `${value}%`,
                                    "Blast radius"
                                ]}
                            />

                            <Bar isAnimationActive={false}
                                dataKey="blastRadius"
                                radius={[0, 4, 4, 0]}
                                maxBarSize={18}
                            >
                                {ranking.map(item => (
                                    <Cell
                                        key={item.nodeId}
                                        fill={
                                            COLORS[item.riskLevel]
                                        }
                                    />
                                ))}
                            </Bar>

                        </BarChart>
                    </ResponsiveContainer>
                )}

                {ranking.length > 0 && (
                    <details className="mt-3 text-sm">
                        <summary>View blast radius by component</summary>
                        <ol>{ranking.map(item => (
                            <li key={item.nodeId}>{item.label}: {item.blastRadius}% ({item.riskLevel})</li>
                        ))}</ol>
                    </details>
                )}
            </section>

            <div className="analytics-two-columns">

                <DistributionChart
                    title="Dependency distribution"
                    distribution={
                        analytics.dependencyDistribution
                    }
                />

                <DistributionChart
                    title="Component risk distribution"
                    distribution={
                        analytics.riskDistribution
                    }
                />

            </div>
        </>
    );
}