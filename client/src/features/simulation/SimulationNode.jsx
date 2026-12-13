import { memo } from "react";

import {
    Handle,
    Position
} from "@xyflow/react";

import {
    COMPONENT_TYPES
} from "../infrastructure/componentTypes";

import {
    STATUS_CONFIG
} from "./simulation.utils";

function SimulationNode({ data }) {
    const component =
        COMPONENT_TYPES[data.componentType] ||
        COMPONENT_TYPES.custom;

    const Icon = component.icon;

    const status =
        STATUS_CONFIG[data.status] ||
        STATUS_CONFIG.operational;

    return (
        <div
            className="simulation-node"
            style={{
                borderColor: status.color
            }}
        >
            <Handle
                type="target"
                position={Position.Top}
                isConnectable={false}
            />

            <div className="flex items-center gap-3">

                <div
                    className="node-icon"
                    style={{
                        color: status.color,
                        backgroundColor: `${status.color}15`
                    }}
                >
                    <Icon aria-hidden="true" size={20} />
                </div>

                <div className="min-w-0">

                    <p className="node-label">
                        {data.label}
                    </p>

                    <p
                        className="text-xs mt-1"
                        style={{ color: status.color }}
                    >
                        {status.label}
                    </p>

                </div>

            </div>

            {data.pendingFailure && (
                <span className="simulation-selected-label">
                    Selected for failure
                </span>
            )}

            <Handle
                type="source"
                position={Position.Bottom}
                isConnectable={false}
            />

        </div>
    );
}

export default memo(SimulationNode);