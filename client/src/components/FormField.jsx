export default function FormField({
    label,
    id,
    ...props
}) {
    return (
        <div className="space-y-2">

            <label
                htmlFor={id}
                className="block text-sm font-medium"
            >
                {label}
            </label>

            <input
                id={id}
                {...props}
                className="w-full rounded-md border
                           border-slate-700 bg-[#161b22]
                           px-3 py-2.5 text-sm outline-none
                           focus:border-blue-500
                           placeholder:text-slate-600"
            />

        </div>
    );
}