import {
    Monitor,
    Route,
    Server,
    Database,
    ShieldCheck,
    Zap,
    Network,
    ListOrdered,
    HardDrive,
    Globe,
    CreditCard,
    Box
} from "lucide-react";

export const COMPONENT_TYPES = {
    frontend: {
        label: "Frontend",
        icon: Monitor,
        color: "#60a5fa"
    },
    apiGateway: {
        label: "API Gateway",
        icon: Route,
        color: "#a78bfa"
    },
    backend: {
        label: "Backend Service",
        icon: Server,
        color: "#38bdf8"
    },
    database: {
        label: "Database",
        icon: Database,
        color: "#34d399"
    },
    authentication: {
        label: "Authentication",
        icon: ShieldCheck,
        color: "#fbbf24"
    },
    cache: {
        label: "Cache",
        icon: Zap,
        color: "#fb923c"
    },
    loadBalancer: {
        label: "Load Balancer",
        icon: Network,
        color: "#818cf8"
    },
    messageQueue: {
        label: "Message Queue",
        icon: ListOrdered,
        color: "#f472b6"
    },
    objectStorage: {
        label: "Object Storage",
        icon: HardDrive,
        color: "#2dd4bf"
    },
    externalApi: {
        label: "External API",
        icon: Globe,
        color: "#94a3b8"
    },
    payment: {
        label: "Payment Service",
        icon: CreditCard,
        color: "#4ade80"
    },
    custom: {
        label: "Custom Component",
        icon: Box,
        color: "#cbd5e1"
    }
};

export const DEPENDENCY_TYPES = {
    mandatory: {
        label: "Mandatory",
        color: "#94a3b8",
        dash: undefined
    },
    optional: {
        label: "Optional",
        color: "#fbbf24",
        dash: "6 4"
    },
    redundant: {
        label: "Redundant",
        color: "#34d399",
        dash: "3 3"
    }
};