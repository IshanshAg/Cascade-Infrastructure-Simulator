import { useState } from "react";
import useGraphStore from "../../store/graph.store";
import { validateConnection } from "./graph.utils";

export default function GraphControls() {
    const nodes = useGraphStore(s => s.nodes);
    const edges = useGraphStore(s => s.edges);
    const [message, setMessage] = useState("");
    const labels = new Map(nodes.map((n, i) => [n.id, `${i+1}. ${n.data.label}`]));
    const options = nodes.map(n => <option key={n.id} value={n.id}>{labels.get(n.id)}</option>);

    function edit(event) {
        const id = event.target.value;
        if (!id) return;
        const store = useGraphStore.getState();
        if (event.target.name === "component") store.selectNode(id);
        else store.selectEdge(id);
        event.target.value = "";
        focusField();
    }

    function focusField() {
        requestAnimationFrame(() => document.querySelector("#node-label, #dependency-type")?.focus());
    }

    function connect(event) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const pair = { source: data.get("source"), target: data.get("target") };
        if (!validateConnection(pair, nodes, edges)) {
            setMessage("Choose two different components without an existing connection. Check the dependency limit.");
            return;
        }
        useGraphStore.getState().onConnect(pair);
        setMessage("Dependency added. Save the graph to keep changes.");
        focusField();
    }

    if (!nodes.length) return null;
    return (
        <details className="px-4 py-3 text-sm">
            <summary className="cursor-pointer">Edit graph by keyboard</summary>
            <label className="block mt-3">Edit component
                <select className="studio-input" name="component" onChange={edit}>
                    <option value="">Choose component</option>{options}
                </select>
            </label>
            {edges.length > 0 && (
                <label className="block mt-3">Edit dependency
                    <select className="studio-input" name="edge" onChange={edit}>
                        <option value="">Choose dependency</option>
                        {edges.map(e => <option key={e.id} value={e.id}>
                            {labels.get(e.source)} depends on {labels.get(e.target)}
                        </option>)}
                    </select>
                </label>
            )}
            {nodes.length > 1 && (
                <form onSubmit={connect} className="mt-4 space-y-3">
                    <label className="block">Component
                        <select name="source" required className="studio-input">
                            <option value="">Select source</option>{options}
                        </select>
                    </label>
                    <label className="block">Depends on
                        <select name="target" required className="studio-input">
                            <option value="">Select target</option>{options}
                        </select>
                    </label>
                    <button className="studio-secondary-button" type="submit">Add dependency</button>
                    <p role="status">{message}</p>
                </form>
            )}
        </details>
    );
}
