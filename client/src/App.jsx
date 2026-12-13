import { useEffect } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import useAuthStore from "./store/auth.store";
import Studio from "./pages/Studio";
import Simulation from "./pages/Simulation";

function App() {
    const initialize = useAuthStore(
        state => state.initialize
    );

    const initializing = useAuthStore(
        state => state.initializing
    );

    useEffect(() => {
        initialize();
    }, [initialize]);

    if (initializing) {
        return (
            <div className="min-h-screen flex items-center
                            justify-center text-sm text-slate-400">
                Loading Cascade...
            </div>
        );
    }

    return (
        <BrowserRouter>

            <Routes>

                <Route
                    path="/"
                    element={<Navigate to="/dashboard" replace />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route element={<ProtectedRoute />}>

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />

                     <Route
                        path="/projects/:id/studio"
                        element={<Studio />}
                    />

                    <Route
                        path="/projects/:id/simulation"
                        element={<Simulation />}
                    />

                </Route>

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;