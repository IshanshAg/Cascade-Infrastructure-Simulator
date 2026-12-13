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
// COMPONENT IMPORTS
// ============================================

import NotFound from "./components/NotFound";

import ProtectedRoute from "./components/ProtectedRoute";


// ============================================
// STORE IMPORTS
// ============================================

import useAuthStore from "./store/auth.store";

import useProjectStore from "./store/project.store";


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
    // SESSION EXPIRATION EVENT LISTENER
    // ============================================

    useEffect(() => {

        function handleSessionExpired() {

            // Clear authentication state

            useAuthStore
                .getState()
                .clearSession();


            // Reset project store

            useProjectStore
                .getState()
                .reset();
        }


        // Register session expiration listener

        window.addEventListener(
            "cascade:session-expired",
            handleSessionExpired
        );


        // Remove listener when component unmounts

        return () => {

            window.removeEventListener(
                "cascade:session-expired",
                handleSessionExpired
            );
        };

    }, []);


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
            <div role="status"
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


                {/* 404 Not Found Route */}

                <Route
                    path="*"
                    element={<NotFound />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;