import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import "./AdminDashboard.css";

function AdminDashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState({
        users: 0,
        skills: 0,
        learning: 0,
        requests: 0
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {

        if (
            localStorage.getItem(
                "adminLoggedIn"
            ) !== "true"
        ) {
            navigate("/admin-login");
            return;
        }

        loadStats();

    }, [navigate]);


    const loadStats = async () => {

        try {

            setLoading(true);

            const [
                usersResponse,
                skillsResponse,
                learningResponse,
                requestsResponse
            ] = await Promise.all([

                API.get("/auth/users"),

                API.get("/skills"),

                API.get("/learning"),

                API.get("/requests")

            ]);

            setStats({
                users:
                    usersResponse.data.length,

                skills:
                    skillsResponse.data.length,

                learning:
                    learningResponse.data.length,

                requests:
                    requestsResponse.data.length
            });

        } catch (error) {

            console.log(
                "Admin Dashboard Error:",
                error
            );

        } finally {

            setLoading(false);
        }
    };


    const handleLogout = () => {

        localStorage.removeItem(
            "adminLoggedIn"
        );

        navigate("/admin-login");
    };


    return (

        <div className="admin-dashboard">

            {/* =========================
                ADMIN SIDEBAR
            ========================= */}

            <aside className="admin-sidebar">

                <div className="admin-logo">
                    SkillExchange
                </div>

                <div className="admin-sidebar-title">
                    ADMIN PANEL
                </div>


                <nav className="admin-menu">

                    <button
                        className="admin-menu-item active"
                        onClick={() =>
                            navigate(
                                "/admin-dashboard"
                            )
                        }
                    >
                        <span>
                            📊
                        </span>

                        Dashboard
                    </button>


                    <button
                        className="admin-menu-item"
                        onClick={() =>
                            navigate(
                                "/admin-users"
                            )
                        }
                    >
                        <span>
                            👥
                        </span>

                        Users
                    </button>


                    <button
                        className="admin-menu-item"
                        onClick={() =>
                            navigate(
                                "/admin-skills"
                            )
                        }
                    >
                        <span>
                            🛠️
                        </span>

                        Skills
                    </button>


                    <button
                        className="admin-menu-item"
                        onClick={() =>
                            navigate(
                                "/admin-learning"
                            )
                        }
                    >
                        <span>
                            📚
                        </span>

                        Learning
                    </button>


                    <button
                        className="admin-menu-item"
                        onClick={() =>
                            navigate(
                                "/admin-requests"
                            )
                        }
                    >
                        <span>
                            🔄
                        </span>

                        Requests
                    </button>


                    {/* NEW UNBLOCK REQUESTS BUTTON */}

                    <button
                        className="admin-menu-item"
                        onClick={() =>
                            navigate(
                                "/admin-unblock-requests"
                            )
                        }
                    >
                        <span>
                            📨
                        </span>

                        Unblock Requests
                    </button>

                </nav>


                {/* =========================
                    SIDEBAR BOTTOM
                ========================= */}

                <div className="admin-sidebar-bottom">

                    <button
                        className="admin-website-link"
                        onClick={() =>
                            navigate("/")
                        }
                    >
                        ← Back to Website
                    </button>


                    <button
                        className="admin-logout-button"
                        onClick={
                            handleLogout
                        }
                    >
                        🚪 Logout
                    </button>

                </div>

            </aside>


            {/* =========================
                ADMIN MAIN CONTENT
            ========================= */}

            <main className="admin-main">

                <div className="admin-topbar">

                    <div>

                        <p className="admin-welcome">
                            ADMINISTRATION
                        </p>

                        <h1>
                            Admin Dashboard
                        </h1>

                        <p>
                            Manage the Skill Exchange
                            Platform from one place.
                        </p>

                    </div>


                    <div className="admin-profile">

                        <div className="admin-profile-icon">
                            A
                        </div>

                        <div>

                            <strong>
                                Administrator
                            </strong>

                            <span>
                                admin@skillexchange.com
                            </span>

                        </div>

                    </div>

                </div>


                {/* =========================
                    DASHBOARD STAT CARDS
                ========================= */}

                <div className="admin-dashboard-cards">

                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            👥
                        </div>

                        <span>
                            Total Users
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : stats.users}
                        </strong>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            🛠️
                        </div>

                        <span>
                            Total Skills
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : stats.skills}
                        </strong>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            📚
                        </div>

                        <span>
                            Learning Content
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : stats.learning}
                        </strong>

                    </div>


                    <div className="admin-stat-card">

                        <div className="admin-stat-icon">
                            🔄
                        </div>

                        <span>
                            Skill Requests
                        </span>

                        <strong>
                            {loading
                                ? "..."
                                : stats.requests}
                        </strong>

                    </div>

                </div>


                {/* =========================
                    WELCOME SECTION
                ========================= */}

                <div className="admin-dashboard-welcome">

                    <div>

                        <p>
                            PLATFORM OVERVIEW
                        </p>

                        <h2>
                            Welcome to the
                            Administration Panel
                        </h2>

                        <span>
                            Manage users, skills,
                            learning content and
                            skill exchange requests
                            from the sidebar.
                        </span>

                    </div>

                </div>


                {/* =========================
                    QUICK ACTIONS
                ========================= */}

                <div className="admin-quick-section">

                    <h2>
                        Quick Management
                    </h2>


                    <div className="admin-quick-grid">

                        <button
                            onClick={() =>
                                navigate(
                                    "/admin-users"
                                )
                            }
                        >

                            <span>
                                👥
                            </span>

                            <div>

                                <strong>
                                    Manage Users
                                </strong>

                                <p>
                                    View, block and
                                    unblock users.
                                </p>

                            </div>

                        </button>


                        <button
                            onClick={() =>
                                navigate(
                                    "/admin-skills"
                                )
                            }
                        >

                            <span>
                                🛠️
                            </span>

                            <div>

                                <strong>
                                    Manage Skills
                                </strong>

                                <p>
                                    Add and manage
                                    platform skills.
                                </p>

                            </div>

                        </button>


                        <button
                            onClick={() =>
                                navigate(
                                    "/admin-learning"
                                )
                            }
                        >

                            <span>
                                📚
                            </span>

                            <div>

                                <strong>
                                    Learning Content
                                </strong>

                                <p>
                                    Manage learning
                                    resources.
                                </p>

                            </div>

                        </button>


                        <button
                            onClick={() =>
                                navigate(
                                    "/admin-requests"
                                )
                            }
                        >

                            <span>
                                🔄
                            </span>

                            <div>

                                <strong>
                                    Skill Requests
                                </strong>

                                <p>
                                    View skill exchange
                                    requests.
                                </p>

                            </div>

                        </button>


                        {/* NEW QUICK ACTION */}

                        <button
                            onClick={() =>
                                navigate(
                                    "/admin-unblock-requests"
                                )
                            }
                        >

                            <span>
                                📨
                            </span>

                            <div>

                                <strong>
                                    Unblock Requests
                                </strong>

                                <p>
                                    View messages from
                                    blocked users.
                                </p>

                            </div>

                        </button>

                    </div>

                </div>

            </main>

        </div>
    );
}

export default AdminDashboard;