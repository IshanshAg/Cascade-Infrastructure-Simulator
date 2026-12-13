import { Navigate, Outlet } from "react-router-dom";
import useAuthStore from "../store/auth.store";

export default function ProtectedRoute() {
    const user = useAuthStore(state => state.user);

    const initializing = useAuthStore(
        state => state.initializing
    );

    if (initializing) {
        return (
            <div role="status" className="min-h-screen flex
                            items-center justify-center
                            text-sm text-slate-400">
                Loading...
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
}