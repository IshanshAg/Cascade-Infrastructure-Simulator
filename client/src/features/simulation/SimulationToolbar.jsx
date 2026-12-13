import {
    ArrowLeft,
    Play,
    Maximize,
    FlaskConical,
    BarChart3,
    History,
    Save
} from "lucide-react";

import { useReactFlow } from "@xyflow/react";

import useSimulationStore from "../../store/simulation.store";


export default function SimulationToolbar({
    onBack,
    onAnalytics,
    onHistory,
    onSave,
    canSave
}) {

    const { fitView } = useReactFlow();


    // ============================================
    // SIMULATION STORE STATE
    // ============================================

    const project = useSimulationStore(
        state => state.project
    );

    const running = useSimulationStore(
        state => state.running
    );

    const executeSimulation = useSimulationStore(
        state => state.executeSimulation
    );


    // ============================================
    // SIMULATION TOOLBAR
    // ============================================

    return (
        <header className="studio-toolbar">

            {/* Left Section */}

            <div className="flex items-center gap-3 min-w-0">

                {/* Back to Infrastructure Editor */}

                <button
                    onClick={onBack}
                    title="Back to infrastructure editor"
                    aria-label="Back to infrastructure editor"
                    className="studio-icon-button"
                >
                    <ArrowLeft size={19} />
                </button>

                <div className="h-6 w-px bg-slate-700" />

                {/* Simulation Icon */}

                <FlaskConical
                    size={21}
                    className="text-blue-400 shrink-0"
                />

                {/* Project Information */}

                <div className="min-w-0">

                    <h1 className="text-sm font-medium truncate">
                        {project?.name}
                    </h1>

                    <p className="text-xs text-slate-500">
                        Simulation Lab
                    </p>

                </div>

            </div>


            {/* Right Section */}

            <div className="flex items-center gap-3">

                {/* Fit View Button */}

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


                {/* Analytics Button */}

                <button
                    onClick={onAnalytics}
                    className="studio-secondary-button"
                >
                    <BarChart3 size={15} />
                    Analytics
                </button>


                {/* Simulation History Button */}

                <button
                    onClick={onHistory}
                    className="studio-secondary-button"
                >
                    <History size={15} />
                    History
                </button>


                {/* Save Scenario Button */}

                <button
                    onClick={onSave}
                    disabled={!canSave}
                    className="studio-secondary-button"
                >
                    <Save size={15} />
                    Save scenario
                </button>


                {/* Run Simulation Button */}

                <button
                    disabled={running || !project?.nodes?.length}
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