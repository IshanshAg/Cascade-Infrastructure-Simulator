import { useState } from "react";
import { X } from "lucide-react";

import FormField from "./FormField";

export default function ProjectDialog({
    project,
    onClose,
    onSubmit
}) {
    const editing = Boolean(project);

    const [name, setName] = useState(project?.name || "");
    const [description, setDescription] = useState(
        project?.description || ""
    );

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async event => {
        event.preventDefault();

        setError("");

        if (!name.trim()) {
            setError("Project name is required.");
            return;
        }

        setLoading(true);

        try {
            await onSubmit({
                name: name.trim(),
                description: description.trim()
            });

            onClose();
        } catch (error) {
            setError(
                error.response?.data?.error?.message ||
                "Unable to save project."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/60
                        flex items-center justify-center p-4">

            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-dialog-title"
                className="w-full max-w-md rounded-lg
                           border border-slate-700
                           bg-[#161b22] p-6"
            >

                <div className="flex justify-between
                                items-center mb-6">

                    <h2
                        id="project-dialog-title"
                        className="text-lg font-semibold"
                    >
                        {editing ? "Edit project" : "New project"}
                    </h2>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close dialog"
                        className="text-slate-400 hover:text-white"
                    >
                        <X size={20} />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5"
                >

                    <FormField
                        id="project-name"
                        label="Project name"
                        placeholder="e.g. E-Commerce Platform"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        maxLength={100}
                        autoFocus
                        required
                    />

                    <div className="space-y-2">

                        <label
                            htmlFor="project-description"
                            className="text-sm font-medium"
                        >
                            Description
                        </label>

                        <textarea
                            id="project-description"
                            value={description}
                            onChange={e =>
                                setDescription(e.target.value)
                            }
                            maxLength={500}
                            rows={4}
                            placeholder="Describe your infrastructure"
                            className="w-full rounded-md
                                       border border-slate-700
                                       bg-[#0d1117] px-3 py-2
                                       text-sm outline-none
                                       focus:border-blue-500
                                       resize-none"
                        />

                        <p className="text-xs text-slate-500
                                      text-right">
                            {description.length}/500
                        </p>

                    </div>

                    {error && (
                        <p role="alert" className="text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-4 py-2 text-sm
                                       border border-slate-700
                                       rounded-md"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 text-sm
                                       bg-blue-600 hover:bg-blue-500
                                       rounded-md disabled:opacity-50"
                        >
                            {loading
                                ? "Saving..."
                                : editing
                                    ? "Save changes"
                                    : "Create project"}
                        </button>

                    </div>

                </form>

            </section>

        </div>
    );
}