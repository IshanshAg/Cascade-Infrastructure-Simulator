const LEVEL_COLORS = {
    strong: "#22c55e",
    moderate: "#eab308",
    weak: "#f97316",
    critical: "#ef4444",
    not_applicable: "#64748b"
};

export default function ResilienceScore({ resilience }) {
    const score = resilience.score;

    const color =
        LEVEL_COLORS[resilience.level];

    const radius = 72;
    const circumference = 2 * Math.PI * radius;

    const progress =
        circumference * ((score ?? 0) / 100);

    return (
        <section className="analytics-card">

            <h2 className="analytics-card-title">
                Infrastructure resilience
            </h2>

            <div className="flex justify-center py-4">

                <svg
                    viewBox="0 0 180 180"
                    className="w-48"
                    role="img"
                    aria-label={
                        score === null
                            ? "Resilience not applicable"
                            : `Resilience score ${score} out of 100`
                    }
                >
                    <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="none"
                        stroke="#30363d"
                        strokeWidth="12"
                    />

                    <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="none"
                        stroke={color}
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={
                            `${progress} ${circumference}`
                        }
                        transform="rotate(-90 90 90)"
                    />

                    <text
                        x="90"
                        y="88"
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="32"
                        fontWeight="600"
                    >
                        {score ?? "N/A"}
                    </text>

                    <text
                        x="90"
                        y="108"
                        textAnchor="middle"
                        fill={color}
                        fontSize="12"
                    >
                        {resilience.level
                            .replaceAll("_", " ")
                            .toUpperCase()}
                    </text>

                </svg>

            </div>

            <div className="space-y-3 text-xs">

                <div className="flex justify-between">
                    <span className="text-slate-400">
                        Average blast radius
                    </span>

                    <span>
                        {resilience.averageBlastRadius}%
                    </span>
                </div>

                <div className="flex justify-between">
                    <span className="text-slate-400">
                        Worst-case single failure
                    </span>

                    <span>
                        {resilience.worstCaseBlastRadius}%
                    </span>
                </div>

                <div className="flex justify-between">
                    <span className="text-slate-400">
                        Single points of failure
                    </span>

                    <span>
                        {resilience.singlePointsOfFailure}
                    </span>
                </div>

            </div>

            <p className="text-xs text-slate-400 mt-4">
                Based on individual component failure
                simulations, not measured production uptime.
            </p>

        </section>
    );
}