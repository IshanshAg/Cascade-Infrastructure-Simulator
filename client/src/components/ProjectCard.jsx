import {
    Workflow,
    Network,
    GitBranch,
    Pencil,
    Trash2,
    ArrowUpRight
} from "lucide-react";

export default function ProjectCard({
    project,
    onOpen,
    onEdit,
    onDelete
}) {
    const updatedAt = new Date(
        project.updatedAt
    ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

    return (
        <article className="border border-slate-800
                            rounded-lg bg-[#161b22]
                            hover:border-slate-600
                            transition-colors">

            <div className="p-5">

                <div className="flex items-center
                                justify-between mb-4">

                    <div className="p-2.5 rounded-md
                                    bg-slate-800 text-blue-400">
                        <Workflow aria-hidden="true" size={21} />
                    </div>

                    <div className="flex items-center gap-1">

                        <button
                            onClick={() => onEdit(project)}
                            title="Edit project"
                            aria-haspopup="dialog" aria-label={`Edit ${project.name}`}
                            className="p-2 text-slate-400
                                       hover:text-white"
                        >
                            <Pencil aria-hidden="true" size={15} />
                        </button>

                        <button
                            onClick={() => onDelete(project)}
                            title="Delete project"
                            aria-haspopup="dialog" aria-label={`Delete ${project.name}`}
                            className="p-2 text-slate-400
                                       hover:text-red-400"
                        >
                            <Trash2 aria-hidden="true" size={15} />
                        </button>

                    </div>

                </div>

                <h2 className="font-medium truncate">
                    {project.name}
                </h2>

                <p className="text-sm text-slate-400
                              mt-2 min-h-10 line-clamp-2">
                    {project.description || "No description"}
                </p>

                <div className="flex items-center gap-5
                                mt-5 text-xs text-slate-400">

                    <span className="flex items-center gap-2">
                        <Network aria-hidden="true" size={14} />
                        {project.nodeCount} components
                    </span>

                    <span className="flex items-center gap-2">
                        <GitBranch aria-hidden="true" size={14} />
                        {project.edgeCount} dependencies
                    </span>

                </div>

            </div>

            <div className="border-t border-slate-800
                            px-5 py-3 flex items-center
                            justify-between gap-2">

                <span className="text-xs text-slate-400">
                    Updated {updatedAt}
                </span>

                <button
                    aria-label={`Open ${project.name}`} onClick={() => onOpen(project)}
                    className="flex items-center gap-1
                               text-sm text-blue-400
                               hover:text-blue-300"
                >
                    Open
                    <ArrowUpRight aria-hidden="true" size={15} />
                </button>

            </div>

        </article>
    );
}