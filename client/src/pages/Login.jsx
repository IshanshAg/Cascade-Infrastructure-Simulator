import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import useAuthStore from "../store/auth.store";

export default function Login() {
    const navigate = useNavigate();

    const login = useAuthStore(state => state.login);
    const user = useAuthStore(state => state.user);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async event => {
        event.preventDefault();

        setError("");
        setLoading(true);

        try {
            await login({ email, password });

            navigate("/dashboard", { replace: true });
        } catch (error) {
            setError(
                error.response?.data?.error?.message ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    if (user) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
        <AuthLayout
            title="Sign in to Cascade"
            subtitle="Access your infrastructure workspace."
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <FormField
                    id="email"
                    label="Email address"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    required
                />

                <FormField
                    id="password"
                    label="Password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                />

                {error && (
                    <p role="alert" className="text-sm text-red-400">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    aria-busy={loading} disabled={loading}
                    className="w-full rounded-md bg-blue-700 text-white
                               py-2.5 text-sm font-medium
                               hover:bg-blue-600
                               disabled:opacity-50"
                >
                    {loading ? "Signing in..." : "Sign in"}
                </button>

                <span className="sr-only" role="status">{loading && "Submitting form…"}</span>
            </form>

            <p className="text-sm text-slate-400 mt-6">
                Don't have an account?{" "}
                <Link
                    to="/register"
                    className="text-blue-400 hover:underline"
                >
                    Create account
                </Link>
            </p>

        </AuthLayout>
    );
}