import { NavLink, Link } from "react-router-dom";

function Sidebar() {

    return (

        <aside className="dashboard-sidebar">

            {/* LOGO */}

            <div className="sidebar-logo">
                SkillExchange
            </div>


            {/* TITLE */}

            <div className="sidebar-title">
                STUDENT PANEL
            </div>


            {/* NAVIGATION */}

            <nav className="sidebar-menu">


                {/* DASHBOARD */}

                <NavLink
                    to="/dashboard"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        🏠
                    </span>

                    Dashboard
                </NavLink>


                {/* MY SKILLS */}

                <NavLink
                    to="/my-skills"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        🛠️
                    </span>

                    My Skills
                </NavLink>


                {/* EXPLORE SKILLS */}

                <NavLink
                    to="/explore-skills"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        🔎
                    </span>

                    Explore Skills
                </NavLink>


                {/* ADD SKILL */}

                <NavLink
                    to="/add-skill"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        ➕
                    </span>

                    Add Skill
                </NavLink>


                {/* REQUESTS */}

                <NavLink
                    to="/requests"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        🔄
                    </span>

                    My Requests
                </NavLink>


                {/* LEARNING */}

                <NavLink
                    to="/learning"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        📚
                    </span>

                    My Learning
                </NavLink>


                {/* PROFILE */}

                <NavLink
                    to="/profile"
                    className="sidebar-link"
                >
                    <span className="sidebar-icon">
                        👤
                    </span>

                    My Profile
                </NavLink>


            </nav>


            {/* BOTTOM */}

            <div className="sidebar-bottom">


                {/* BACK TO WEBSITE */}

                <Link
                    to="/"
                    className="website-link"
                >
                    ← Back to Website
                </Link>


                {/* LOGOUT */}

                <button
                    className="logout-button"
                    onClick={() => {

                        localStorage.removeItem("user");
                        localStorage.removeItem("token");
                        localStorage.removeItem("adminLoggedIn");

                        window.location.href = "/login";

                    }}
                >
                    🚪 Logout
                </button>


            </div>

        </aside>

    );

}

export default Sidebar;