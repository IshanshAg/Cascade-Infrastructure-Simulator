import AccessibleDialog from "./AccessibleDialog";
import { useRef, useState } from "react";
import { AlertTriangle } from "lucide-react";

export default function DeleteProjectDialog({
    project,
    onClose,
    onConfirm
}) {
    const [loading, setLoading] = useState(false);
    const dismissed = useRef(false);
    function dismiss() {
        dismissed.current = true;
        onClose();
    }

    const [error, setError] = useState("");

    const handleDelete = async () => {
        setLoading(true);
        setError("");

        try {
            await onConfirm(project._id);

            if (!dismissed.current) onClose();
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
        <AccessibleDialog titleId="delete-dialog-title" onClose={dismiss} busy={loading}>

                <AlertTriangle aria-hidden="true"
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
                        onClick={dismiss}
                        
                        data-initial-focus
                        className="px-4 py-2 text-sm
                                   border border-slate-700
                                   rounded-md"
                    >
                        {loading ? "Close" : "Cancel"}
                    </button>

                    <button
                        onClick={handleDelete}
                        disabled={loading}
                        className="px-4 py-2 text-sm
                                   bg-red-700 text-white hover:bg-red-600
                                   rounded-md disabled:opacity-50"
                    >
                        {loading ? "Deleting..." : "Delete project"}
                    </button>

                </div>

            </AccessibleDialog>
    );
}