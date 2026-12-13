import { useEffect } from "react";

import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    useParams
} from "react-router-dom";


// ============================================
// PAGE IMPORTS
// ============================================

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Studio from "./pages/Studio";
import Simulation from "./pages/Simulation";
import Analytics from "./pages/Analytics";
import History from "./pages/History";


// ============================================
// COMPONENTS AND STORE
// ============================================

import ProtectedRoute from "./components/ProtectedRoute";

import useAuthStore from "./store/auth.store";


// ============================================
// PROJECT HISTORY ROUTE WRAPPER
// ============================================

function ProjectHistoryRoute() {

    const { id } = useParams();

    return <History key={id} />;
}


// ============================================
// MAIN APPLICATION
// ============================================

function App() {

    const initialize = useAuthStore(
        state => state.initialize
    );

    const initializing = useAuthStore(
        state => state.initializing
    );


    // ============================================
    // INITIALIZE AUTHENTICATION
    // ============================================

    useEffect(() => {

        initialize();

    }, [initialize]);


    // ============================================
    // APPLICATION LOADING STATE
    // ============================================

    if (initializing) {

        return (
            <div
                className="min-h-screen flex items-center
                           justify-center text-sm text-slate-400"
            >
                Loading Cascade...
            </div>
        );
    }


    // ============================================
    // APPLICATION ROUTES
    // ============================================

    return (
        <BrowserRouter>

            <Routes>

                {/* Default Route */}

                <Route
                    path="/"
                    element={
                        <Navigate to="/dashboard" replace />
                    }
                />


                {/* Public Routes */}

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />


                {/* Protected Routes */}

                <Route element={<ProtectedRoute />}>

                    {/* Dashboard */}

                    <Route
                        path="/dashboard"
                        element={<Dashboard />}
                    />


                    {/* Infrastructure Studio */}

                    <Route
                        path="/projects/:id/studio"
                        element={<Studio />}
                    />


                    {/* Simulation Lab */}

                    <Route
                        path="/projects/:id/simulation"
                        element={<Simulation />}
                    />


                    {/* Project Analytics */}

                    <Route
                        path="/projects/:id/analytics"
                        element={<Analytics />}
                    />


                    {/* Simulation History */}

                    <Route
                        path="/projects/:id/history"
                        element={<ProjectHistoryRoute />}
                    />

                </Route>


                {/* Fallback Route */}

                <Route
                    path="*"
                    element={
                        <Navigate to="/" replace />
                    }
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;