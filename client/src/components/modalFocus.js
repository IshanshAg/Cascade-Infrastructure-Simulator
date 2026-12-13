// For ordinary forms with natural tab order. Use no positive tabIndex values.
export function openModal(dialog) {
    const opener = document.activeElement;
    dialog.showModal();

    function controls() {
        return Array.from(dialog.querySelectorAll(
            'a[href],button,input,select,textarea,[tabindex],[contenteditable="true"]'
        )).filter(el =>
            el.tabIndex >= 0 && !el.matches(':disabled') &&
            !el.closest('[inert]') && el.getClientRects().length &&
            getComputedStyle(el).visibility === 'visible'
        );
    }

    const items = controls();
    const first = items.find(el => el.hasAttribute('data-initial-focus')) || items[0];
    first?.focus();

    function trap(event) {
        if (event.key !== "Tab") return;
        const list = controls();
        const index = list.indexOf(document.activeElement);
        if (!list.length) {
            event.preventDefault();
            dialog.focus();
        } else if (index < 0 || (event.shiftKey ? index === 0 : index === list.length - 1)) {
            event.preventDefault();
            list[event.shiftKey ? list.length - 1 : 0].focus();
        }
    }

    dialog.addEventListener("keydown", trap);
    return () => {
        dialog.removeEventListener("keydown", trap);
        if (dialog.open) dialog.close();
        requestAnimationFrame(() => {
            if (document.querySelector("dialog[open]")) return;
            if (opener?.isConnected && !opener.matches(":disabled")) opener.focus();
            else document.getElementById("projects-heading")?.focus();
        });
    };
}
