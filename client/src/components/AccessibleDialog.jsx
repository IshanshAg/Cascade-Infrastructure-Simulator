import { useLayoutEffect, useRef } from "react";
import { openModal } from "./modalFocus";

export default function AccessibleDialog({ titleId, onClose, busy, children }) {
    const ref = useRef(null);
    useLayoutEffect(() => openModal(ref.current), []);
    return (
        <dialog ref={ref} className="cascade-modal" aria-modal="true"
            aria-labelledby={titleId}
            onCancel={event => {
                event.preventDefault();
                onClose();
            }}>
            {children}
            <p role="status" className="mt-2 text-sm text-slate-300">
                {busy && "Working… Closing this dialog will not cancel the request."}
            </p>
        </dialog>
    );
}
