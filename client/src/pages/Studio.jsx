import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Workflow, Network, GitBranch } from "lucide-react";

import { getProject } from "../services/project.service";

export default function Studio() {
    const { id } = useParams();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        const loadProject = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await getProject(id);

                if (active) {
                    setProject(data);
                }
            } catch (error) {
                if (active) {
                    setError(
                        error.response?.data?.error?.message ||
                        "Unable to load project."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadProject();

        return () => {
            active = false;
        };
    }, [id]);

    return (
        <div className="min-h-screen bg-[#0d1117]">

            <header className="border-b border-slate-800
                               px-6 py-4 flex items-center gap-4">

                <Link
                    to="/dashboard"
                    aria-label="Back to dashboard"
                    className="text-slate-400 hover:text-white"
                >
                    <ArrowLeft size={20} />
                </Link>

                <Workflow size={22} className="text-blue-400" />

                <h1 className="font-medium">
                    {loading
                        ? "Loading project..."
                        : project?.name || "Infrastructure Studio"}
                </h1>

            </header>

            <main className="max-w-5xl mx-auto px-6 py-10">

                {loading ? (
                    <p className="text-sm text-slate-400">
                        Loading infrastructure...
                    </p>
                ) : error ? (
                    <p role="alert" className="text-red-400 text-sm">
                        {error}
                    </p>
                ) : project && (
                    <>
                        <h2 className="text-2xl font-semibold">
                            Infrastructure Studio
                        </h2>

                        <p className="text-sm text-slate-400 mt-2">
                            {project.description || "No description"}
                        </p>

                        <div className="flex gap-6 mt-6
                                        text-sm text-slate-400">

                            <span className="flex items-center gap-2">
                                <Network size={17} />
                                {project.nodes.length} components
                            </span>

                            <span className="flex items-center gap-2">
                                <GitBranch size={17} />
                                {project.edges.length} dependencies
                            </span>

                        </div>

                        <div className="mt-8 rounded-lg
                                        border border-dashed
                                        border-slate-700
                                        py-28 text-center">

                            <Workflow
                                size={40}
                                className="mx-auto text-slate-600"
                            />

                            <p className="mt-4 text-slate-400 text-sm">
                                Infrastructure editor coming next.
                            </p>

                        </div>
                    </>
                )}

            </main>

        </div>
    );
}