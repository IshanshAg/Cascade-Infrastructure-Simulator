import { Link } from "react-router-dom";

import {
    Workflow,
    ArrowLeft
} from "lucide-react";

export default function NotFound() {
    return (
        <main className="min-h-screen bg-[#0d1117]
                         flex items-center justify-center
                         p-6 text-slate-200">

            <div className="text-center max-w-md">

                <Workflow aria-hidden="true"
                    size={36}
                    className="mx-auto text-blue-400 mb-6"
                />

                <p className="text-6xl font-semibold
                              text-slate-400">
                    404
                </p>

                <h1 className="text-xl font-semibold mt-4">
                    Page not found
                </h1>

                <p className="text-sm text-slate-400 mt-3">
                    The requested Cascade page does not exist.
                </p>

                <Link
                    to="/dashboard"
                    className="inline-flex items-center
                               gap-2 bg-blue-700 text-white rounded-md
                               px-4 py-2 mt-6"
                >
                    <ArrowLeft aria-hidden="true" size={16} />
                    Return to dashboard
                </Link>

            </div>

        </main>
    );
}