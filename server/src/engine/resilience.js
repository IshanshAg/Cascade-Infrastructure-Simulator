function getResilienceLevel(score) {
    if (score >= 80) return "strong";
    if (score >= 60) return "moderate";
    if (score >= 40) return "weak";

    return "critical";
}

export function calculateResilience(criticalNodes) {
    if (criticalNodes.length === 0) {
        return {
            score: null,
            level: "not_applicable",
            averageBlastRadius: 0,
            worstCaseBlastRadius: 0,
            singlePointsOfFailure: 0,
            analyzedComponents: 0
        };
    }

    const totalBlastRadius = criticalNodes.reduce(
        (sum, node) => sum + node.blastRadius,
        0
    );

    const average =
        totalBlastRadius / criticalNodes.length;

    const score = Number(
        (100 - average).toFixed(2)
    );

    return {
        score,

        level: getResilienceLevel(score),

        averageBlastRadius:
            Number(average.toFixed(2)),

        worstCaseBlastRadius: Math.max(
            ...criticalNodes.map(
                node => node.blastRadius
            )
        ),

        singlePointsOfFailure:
            criticalNodes.filter(
                node => node.isSinglePointOfFailure
            ).length,

        analyzedComponents: criticalNodes.length
    };
}