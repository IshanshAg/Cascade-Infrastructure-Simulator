import { Workflow } from "lucide-react";

export default function AuthLayout({
    title,
    subtitle,
    children
}) {
    return (
        <main className="min-h-screen flex items-center
                         justify-center px-6 bg-[#0d1117]">

            <div className="w-full max-w-sm">

                <div className="flex items-center gap-3 mb-10">
                    <Workflow aria-hidden="true" size={28} className="text-blue-400" />

                    <span className="text-xl font-semibold
                                     tracking-tight">
                        Cascade
                    </span>
                </div>

                <h1 className="text-2xl font-semibold">
                    {title}
                </h1>

                <p className="text-sm text-slate-400 mt-2 mb-7">
                    {subtitle}
                </p>

                {children}

                <p className="text-xs text-slate-400 mt-10">
                    Infrastructure dependency simulator
                </p>

            </div>

        </main>
    );
}