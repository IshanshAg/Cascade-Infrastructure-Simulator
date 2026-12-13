import { memo } from "react";

import {
    Handle,
    Position
} from "@xyflow/react";

import { COMPONENT_TYPES } from "./componentTypes";

function InfrastructureNode({
    data,
    type,
    selected
}) {
    const component =
        COMPONENT_TYPES[type] ||
        COMPONENT_TYPES.custom;

    const Icon = component.icon;

    return (
        <div
            className={`infrastructure-node ${
                selected ? "node-selected" : ""
            }`}
        >
            <Handle
                type="target"
                position={Position.Top}
            />

            <div className="flex items-center gap-3">

                <div
                    className="node-icon"
                    style={{
                        color: component.color,
                        backgroundColor: `${component.color}15`
                    }}
                >
                    <Icon aria-hidden="true" size={20} />
                </div>

                <div className="min-w-0">

                    <p className="node-label">
                        {data.label || "Unnamed component"}
                    </p>

                    <p className="node-type">
                        {component.label}
                    </p>

                </div>

            </div>

            <Handle
                type="source"
                position={Position.Bottom}
            />

        </div>
    );
}

export default memo(InfrastructureNode);