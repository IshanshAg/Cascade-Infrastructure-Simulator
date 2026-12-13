import { Component } from "react";

import {
    AlertTriangle,
    RefreshCw
} from "lucide-react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);

        this.state = {
            hasError: false
        };
    }

    static getDerivedStateFromError() {
        return {
            hasError: true
        };
    }

    componentDidCatch(error) {
        if (import.meta.env.DEV) {
            console.error(
                "Cascade rendering error:",
                error
            );
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <main className="min-h-screen bg-[#0d1117]
                                 flex items-center justify-center
                                 p-6 text-slate-200">

                    <div className="max-w-md text-center">

                        <AlertTriangle aria-hidden="true"
                            size={40}
                            className="text-amber-400 mx-auto mb-5"
                        />

                        <h1 className="text-xl font-semibold">
                            Something went wrong
                        </h1>

                        <p className="text-sm text-slate-400 mt-3">
                            Cascade encountered an unexpected
                            interface error.
                        </p>

                        <button
                            onClick={() =>
                                window.location.reload()
                            }
                            className="inline-flex items-center
                                       gap-2 bg-blue-700 text-white
                                       px-4 py-2 rounded-md mt-6"
                        >
                            <RefreshCw aria-hidden="true" size={16} />
                            Reload application
                        </button>

                    </div>

                </main>
            );
        }

        return this.props.children;
    }
}