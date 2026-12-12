import { useState } from "react";
import { AlertTriangle } from "lucide-react";

export default function DeleteProjectDialog({
    project,
    onClose,
    onConfirm
}) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleDelete = async () => {
        setLoading(true);
        setError("");

        try {
            await onConfirm(project._id);

            onClose();
        } catch (error) {
            setError(
                error.response?.data?.error?.message ||
                "Unable to delete project."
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
                aria-labelledby="delete-dialog-title"
                className="w-full max-w-md rounded-lg
                           border border-slate-700
                           bg-[#161b22] p-6"
            >

                <AlertTriangle
                    size={28}
                    className="text-red-400 mb-4"
                />

                <h2
                    id="delete-dialog-title"
                    className="text-lg font-semibold"
                >
                    Delete project?
                </h2>

                <p className="text-sm text-slate-400 mt-3">
                    This will permanently delete
                    {" "}<strong>{project.name}</strong>
                    {" "}and its simulation history.
                    This action cannot be undone.
                </p>

                {error && (
                    <p role="alert" className="text-red-400 text-sm mt-4">
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3 mt-6">

                    <button
                        onClick={onClose}
                        disabled={loading}
                        autoFocus
                        className="px-4 py-2 text-sm
                                   border border-slate-700
                                   rounded-md"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="px-4 py-2 text-sm
                                   bg-red-600 hover:bg-red-500
                                   rounded-md disabled:opacity-50"
                    >
                        {loading ? "Deleting..." : "Delete project"}
                    </button>

                </div>

            </section>

        </div>
    );
}