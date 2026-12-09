import { BrowserRouter, Routes, Route } from "react-router-dom";

// Student Pages
import Home from "./Home";
import Login from "./Login";
import Register from "./Register";
import Dashboard from "./Dashboard";
import MySkills from "./MySkills";
import AddSkill from "./AddSkill";
import Learning from "./Learning";
import Requests from "./Requests";
import Profile from "./Profile";
import ExploreSkills from "./ExploreSkills";

// Admin Pages
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import AdminLearning from "./AdminLearning";
import AdminAddLearning from "./AdminAddLearning";
import AdminEditLearning from "./AdminEditLearning";
import AdminSkills from "./AdminSkills";
import AdminUsers from "./AdminUsers";
import AdminRequests from "./AdminRequests";
import AdminUnblockRequests from "./AdminUnblockRequests";

function App() {

    return (

        <BrowserRouter>

            <Routes>

                {/* =========================
                    STUDENT / CLIENT PAGES
                ========================= */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/register"
                    element={<Register />}
                />

                <Route
                    path="/dashboard"
                    element={<Dashboard />}
                />

                <Route
                    path="/my-skills"
                    element={<MySkills />}
                />

                <Route
                    path="/add-skill"
                    element={<AddSkill />}
                />

                <Route
                    path="/explore-skills"
                    element={<ExploreSkills />}
                />

                <Route
                    path="/requests"
                    element={<Requests />}
                />

                <Route
                    path="/learning"
                    element={<Learning />}
                />

                <Route
                    path="/profile"
                    element={<Profile />}
                />


                {/* =========================
                    ADMIN PANEL
                ========================= */}

                <Route
                    path="/admin-login"
                    element={<AdminLogin />}
                />

                <Route
                    path="/admin-dashboard"
                    element={<AdminDashboard />}
                />

                <Route
                    path="/admin-learning"
                    element={<AdminLearning />}
                />

                <Route
                    path="/admin-learning/add"
                    element={<AdminAddLearning />}
                />

                <Route
                    path="/admin-learning/edit/:id"
                    element={<AdminEditLearning />}
                />

                <Route
                    path="/admin-skills"
                    element={<AdminSkills />}
                />

                <Route
                    path="/admin-users"
                    element={<AdminUsers />}
                />

                <Route
                    path="/admin-requests"
                    element={<AdminRequests />}
                />

                {/* NEW: Admin Unblock Requests */}
                <Route
                    path="/admin-unblock-requests"
                    element={<AdminUnblockRequests />}
                />

            </Routes>

        </BrowserRouter>
    );
}

export default App;