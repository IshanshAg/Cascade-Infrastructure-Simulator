import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import useAuthStore from "../store/auth.store";

export default function Register() {
    const navigate = useNavigate();

    const register = useAuthStore(state => state.register);
    const user = useAuthStore(state => state.user);

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const updateField = event => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const handleSubmit = async event => {
        event.preventDefault();

        setError("");

        if (form.password !== form.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            await register({
                name: form.name,
                email: form.email,
                password: form.password
            });

            navigate("/dashboard", { replace: true });
        } catch (error) {
            const responseError = error.response?.data?.error;

            setError(
                responseError?.details?.[0]?.message ||
                responseError?.message ||
                "Unable to create account."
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
            title="Create your account"
            subtitle="Start modelling your infrastructure."
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <FormField
                    id="name"
                    name="name"
                    label="Full name"
                    autoComplete="name"
                    value={form.name}
                    onChange={updateField}
                    minLength={2}
                    maxLength={80}
                    required
                />

                <FormField
                    id="email"
                    name="email"
                    label="Email address"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField}
                    required
                />

                <FormField
                    id="password"
                    name="password"
                    label="Password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={updateField}
                    minLength={8}
                    required
                />

                <FormField
                    id="confirmPassword"
                    name="confirmPassword"
                    label="Confirm password"
                    type="password"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={updateField}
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
                    {loading
                        ? "Creating account..."
                        : "Create account"}
                </button>

                <span className="sr-only" role="status">{loading && "Submitting form…"}</span>
            </form>

            <p className="text-sm text-slate-400 mt-6">
                Already have an account?{" "}
                <Link
                    to="/login"
                    className="text-blue-400 hover:underline"
                >
                    Sign in
                </Link>
            </p>

        </AuthLayout>
    );
}