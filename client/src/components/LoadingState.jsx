import { LoaderCircle } from "lucide-react";

export default function LoadingState({
    message = "Loading..."
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-center
                       gap-3 py-16 text-slate-400"
        >
            <LoaderCircle
                size={20}
                className="animate-spin"
                aria-hidden="true"
            />

            <span className="text-sm">
                {message}
            </span>
        </div>
    );
}