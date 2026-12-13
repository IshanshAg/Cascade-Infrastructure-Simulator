import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Plus,
    Search,
    FolderOpen,
    Network,
    GitBranch,
    Folder
} from "lucide-react";

import DashboardHeader from "../components/DashboardHeader";
import ProjectCard from "../components/ProjectCard";
import ProjectDialog from "../components/ProjectDialog";
import DeleteProjectDialog from "../components/DeleteProjectDialog";

import useProjectStore from "../store/project.store";

export default function Dashboard() {
    const navigate = useNavigate();

    const projects = useProjectStore(state => state.projects);
    const loading = useProjectStore(state => state.loading);
    const error = useProjectStore(state => state.error);

    const fetchProjects = useProjectStore(
        state => state.fetchProjects
    );

    const createProject = useProjectStore(
        state => state.createProject
    );

    const updateProject = useProjectStore(
        state => state.updateProject
    );

    const deleteProject = useProjectStore(
        state => state.deleteProject
    );

    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("recent");

    const [showCreate, setShowCreate] = useState(false);
    const [editingProject, setEditingProject] = useState(null);
    const [deletingProject, setDeletingProject] = useState(null);

    useEffect(() => {
        fetchProjects();
    }, [fetchProjects]);

    const query = search.trim().toLowerCase();

    const filteredProjects = projects
        .filter(project =>
            project.name.toLowerCase().includes(query) ||
            project.description?.toLowerCase().includes(query)
        )
        .sort((a, b) => {
            if (sort === "name") {
                return a.name.localeCompare(b.name);
            }

            return new Date(b.updatedAt) -
                new Date(a.updatedAt);
        });

    const totalNodes = projects.reduce(
        (sum, project) => sum + project.nodeCount,
        0
    );

    const totalEdges = projects.reduce(
        (sum, project) => sum + project.edgeCount,
        0
    );

    const stats = [
        {
            label: "Projects",
            value: projects.length,
            icon: Folder
        },
        {
            label: "Components",
            value: totalNodes,
            icon: Network
        },
        {
            label: "Dependencies",
            value: totalEdges,
            icon: GitBranch
        }
    ];

    const openProject = project => {
        navigate(`/projects/${project._id}/studio`);
    };

    return (
        <div className="min-h-screen bg-[#0d1117]">

            <DashboardHeader />

            <main className="max-w-7xl mx-auto px-6 py-10">

                <div className="flex flex-wrap items-center
                                justify-between gap-4">

                    <div>
                        <h1 id="projects-heading" tabIndex={-1} className="text-2xl font-semibold
                                       tracking-tight">
                            Projects
                        </h1>

                        <p className="text-sm text-slate-400 mt-2">
                            Model and manage your infrastructure.
                        </p>
                    </div>

                    <button
                        aria-haspopup="dialog" onClick={() => setShowCreate(true)}
                        className="flex items-center gap-2
                                   bg-blue-700 text-white hover:bg-blue-600
                                   px-4 py-2.5 rounded-md text-sm"
                    >
                        <Plus aria-hidden="true" size={17} />
                        New project
                    </button>

                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3
                                gap-4 mt-8">

                    {stats.map(stat => (
                        <div
                            key={stat.label}
                            className="border border-slate-800
                                       rounded-lg p-5
                                       bg-[#161b22]"
                        >

                            <div className="flex items-center
                                            justify-between">

                                <span className="text-sm text-slate-400">
                                    {stat.label}
                                </span>

                                <stat.icon
                                    size={18}
                                    className="text-slate-400"
                                />

                            </div>

                            <p className="text-3xl font-semibold mt-3">
                                {stat.value}
                            </p>

                        </div>
                    ))}

                </div>

                <div className="flex flex-wrap items-center
                                justify-between gap-3 mt-9 mb-5">

                    <div className="relative w-full sm:w-72">

                        <Search aria-hidden="true"
                            size={16}
                            className="absolute left-3 top-3
                                       text-slate-400"
                        />

                        <input
                            type="search"
                            aria-label="Search projects"
                            placeholder="Search projects..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full pl-9 pr-3 py-2.5
                                       text-sm rounded-md
                                       border border-slate-800
                                       bg-[#161b22] outline-none
                                       focus:border-blue-500"
                        />

                    </div>

                    <select
                        value={sort}
                        onChange={e => setSort(e.target.value)}
                        aria-label="Sort projects"
                        className="bg-[#161b22] border
                                   border-slate-800 rounded-md
                                   px-3 py-2.5 text-sm"
                    >
                        <option value="recent">Recently updated</option>
                        <option value="name">Name A-Z</option>
                    </select>

                </div>

                {error ? (
                    <div className="border border-slate-800
                                    rounded-lg p-8 text-center">

                        <p role="alert" className="text-red-400 text-sm">
                            {error}
                        </p>

                        <button
                            onClick={fetchProjects}
                            className="text-blue-400 text-sm mt-4"
                        >
                            Try again
                        </button>

                    </div>
                ) : loading ? (
                    <p role="status" className="py-16 text-center text-slate-400
                                  text-sm">
                        Loading projects...
                    </p>
                ) : filteredProjects.length === 0 ? (
                    <div className="border border-dashed
                                    border-slate-800 rounded-lg
                                    py-20 text-center flex
                                    flex-col items-center">

                        <FolderOpen aria-hidden="true"
                            size={36}
                            className="text-slate-400 mb-4"
                        />

                        <h2 className="font-medium">
                            {search
                                ? "No matching projects"
                                : "No projects yet"}
                        </h2>

                        <p className="text-sm text-slate-400 mt-2">
                            {search
                                ? "Try a different search."
                                : "Create your first infrastructure model."}
                        </p>

                        {!search && (
                            <button
                                aria-haspopup="dialog" onClick={() => setShowCreate(true)}
                                className="mt-5 text-sm text-blue-400"
                            >
                                Create a project
                            </button>
                        )}

                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2
                                    xl:grid-cols-3 gap-5">

                        {filteredProjects.map(project => (
                            <ProjectCard
                                key={project._id}
                                project={project}
                                onOpen={openProject}
                                onEdit={setEditingProject}
                                onDelete={setDeletingProject}
                            />
                        ))}

                    </div>
                )}

            </main>

            {showCreate && (
                <ProjectDialog
                    onClose={() => setShowCreate(false)}
                    onSubmit={createProject}
                />
            )}

            {editingProject && (
                <ProjectDialog
                    key={editingProject._id}
                    project={editingProject}
                    onClose={() => setEditingProject(null)}
                    onSubmit={data =>
                        updateProject(editingProject._id, data)
                    }
                />
            )}

            {deletingProject && (
                <DeleteProjectDialog
                    project={deletingProject}
                    onClose={() => setDeletingProject(null)}
                    onConfirm={deleteProject}
                />
            )}

        </div>
    );
}