import {
    ArrowLeft,
    Play,
    Maximize,
    FlaskConical
} from "lucide-react";

import { useReactFlow } from "@xyflow/react";

import useSimulationStore from "../../store/simulation.store";

export default function SimulationToolbar({ onBack }) {
    const { fitView } = useReactFlow();

    const project = useSimulationStore(
        state => state.project
    );

    const running = useSimulationStore(
        state => state.running
    );

    const executeSimulation = useSimulationStore(
        state => state.executeSimulation
    );

    return (
        <header className="studio-toolbar">

            <div className="flex items-center gap-3 min-w-0">

                <button
                    onClick={onBack}
                    aria-label="Back to infrastructure editor"
                    className="studio-icon-button"
                >
                    <ArrowLeft size={19} />
                </button>

                <div className="h-6 w-px bg-slate-700" />

                <FlaskConical
                    size={21}
                    className="text-blue-400 shrink-0"
                />

                <div className="min-w-0">

                    <h1 className="text-sm font-medium truncate">
                        {project?.name}
                    </h1>

                    <p className="text-xs text-slate-500">
                        Simulation Lab
                    </p>

                </div>

            </div>

            <div className="flex items-center gap-3">

                <button
                    onClick={() =>
                        fitView({
                            padding: 0.2,
                            duration: 250
                        })
                    }
                    className="studio-secondary-button"
                >
                    <Maximize size={15} />
                    Fit view
                </button>

                <button
                    disabled={running || !project?.nodes.length}
                    onClick={() => executeSimulation()}
                    className="studio-primary-button"
                >
                    <Play size={15} />

                    {running
                        ? "Simulating..."
                        : "Run simulation"}

                </button>

            </div>

        </header>
    );
}