import {
    AlertCircle,
    RefreshCw
} from "lucide-react";

export default function ErrorState({
    message = "Unable to load data.",
    onRetry
}) {
    return (
        <section
            role="alert"
            className="border border-slate-700
                       bg-[#161b22] rounded-md
                       p-6 text-center"
        >
            <AlertCircle aria-hidden="true"
                size={24}
                className="text-red-400 mx-auto"
            />

            <p className="text-sm text-slate-300 mt-3">
                {message}
            </p>

            {onRetry && (
                <button
                    onClick={onRetry}
                    className="inline-flex items-center
                               gap-2 border border-slate-600
                               rounded-md px-3 py-2 mt-4
                               text-sm"
                >
                    <RefreshCw aria-hidden="true" size={14} />
                    Try again
                </button>
            )}
        </section>
    );
}