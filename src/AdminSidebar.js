
import { Link, useNavigate } from "react-router-dom";
import "./AdminSidebar.css";

function AdminSidebar({ activePage }) {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("adminLoggedIn");
        navigate("/admin-login");
    };

    return (
        <aside className="shared-admin-sidebar">

            <div className="shared-admin-logo">
                SkillExchange
            </div>

            <div className="shared-admin-title">
                ADMIN PANEL
            </div>

            <nav className="shared-admin-menu">

                <Link
                    to="/admin-dashboard"
                    className={activePage === "dashboard" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>📊</span> Dashboard
                </Link>

                <Link
                    to="/admin-users"
                    className={activePage === "users" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>👥</span> Users
                </Link>

                <Link
                    to="/admin-skills"
                    className={activePage === "skills" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>🛠️</span> Skills
                </Link>

                <Link
                    to="/admin-learning"
                    className={activePage === "learning" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>📚</span> Learning
                </Link>

                <Link
                    to="/admin-requests"
                    className={activePage === "requests" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>🔄</span> Requests
                </Link>

                <Link
                    to="/admin-unblock-requests"
                    className={activePage === "unblock" ? "shared-admin-link active" : "shared-admin-link"}
                >
                    <span>🔓</span> Unblock Requests
                </Link>

            </nav>

            <div className="shared-admin-bottom">

                <Link to="/" className="shared-admin-website">
                    ← Back to Website
                </Link>

                <button
                    className="shared-admin-logout"
                    onClick={handleLogout}
                >
                    🚪 Logout
                </button>

            </div>

        </aside>
    );
}

export default AdminSidebar;
