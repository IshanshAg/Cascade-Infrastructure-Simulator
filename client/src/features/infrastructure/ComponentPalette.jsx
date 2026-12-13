import GraphControls from "./GraphControls";
import { useState } from "react";
import { Search, GripVertical } from "lucide-react";

import { COMPONENT_TYPES } from "./componentTypes";

export default function ComponentPalette({ onAdd }) {
    const [search, setSearch] = useState("");

    const components = Object.entries(
        COMPONENT_TYPES
    ).filter(([, component]) =>
        component.label.toLowerCase().includes(
            search.trim().toLowerCase()
        )
    );

    const handleDragStart = (event, type) => {
        event.dataTransfer.setData(
            "application/cascade-component",
            type
        );

        event.dataTransfer.effectAllowed = "move";
    };

    return (
        <aside className="studio-palette">

            <div className="p-4 border-b border-slate-800">

                <h2 className="text-sm font-semibold">
                    Components
                </h2>

                <p className="text-xs text-slate-400 mt-1">
                    Drag or click to add
                </p>

                <div className="relative mt-4">

                    <Search aria-hidden="true"
                        size={14}
                        className="absolute left-2.5 top-2.5
                                   text-slate-400"
                    />

                    <input
                        type="search"
                        aria-label="Search components"
                        placeholder="Find component..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="studio-input pl-8"
                    />

                </div>

            </div>

            <GraphControls />

            <div className="p-3 space-y-2">

                {components.map(([type, component]) => {
                    const Icon = component.icon;

                    return (
                        <button
                            key={type}
                            type="button"
                            draggable
                            onDragStart={event =>
                                handleDragStart(event, type)
                            }
                            aria-label={`Add ${component.label}`} onClick={() => onAdd(type)}
                            className="palette-item"
                        >
                            <Icon aria-hidden="true"
                                size={17}
                                style={{ color: component.color }}
                            />

                            <span className="flex-1 text-left">
                                {component.label}
                            </span>

                            <GripVertical aria-hidden="true"
                                size={14}
                                className="text-slate-400"
                            />
                        </button>
                    );
                })}

                {components.length === 0 && (
                    <p className="text-xs text-slate-400 p-2">
                        No matching components.
                    </p>
                )}

            </div>

            <div className="p-4 border-t border-slate-800
                            text-xs text-slate-400">

                Connect components to define dependencies.

            </div>

        </aside>
    );
}