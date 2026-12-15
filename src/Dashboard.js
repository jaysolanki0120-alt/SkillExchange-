import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "./api";
import SkillExchangeAI from "./SkillExchangeAI";
import "./Dashboard.css";

function Dashboard() {

    const navigate = useNavigate();

    const [user, setUser] = useState(
        JSON.parse(localStorage.getItem("user"))
    );

    const [requestCount, setRequestCount] = useState(0);
    const [skillCount, setSkillCount] = useState(0);


    useEffect(() => {

        if (!user) {
            navigate("/login");
        }

    }, [user, navigate]);


    useEffect(() => {

        const fetchDashboardData = async () => {

            if (!user?.email) {
                return;
            }


            /* ==========================
               GET USER PROFILE
            ========================== */

            try {

                const userResponse =
                    await API.get(
                        `/auth/profile/${user.email}`
                    );

                if (userResponse.data.user) {

                    const latestUser =
                        userResponse.data.user;

                    setUser(latestUser);

                    localStorage.setItem(
                        "user",
                        JSON.stringify(latestUser)
                    );
                }

            } catch (error) {

                console.log(
                    "Failed to load profile information"
                );

            }


            /* ==========================
               GET REQUEST COUNT
            ========================== */

            try {

                const requestResponse =
                    await API.get("/requests");

                const userRequests =
                    requestResponse.data.filter(
                        (request) =>
                            request.fromEmail === user.email ||
                            request.toEmail === user.email
                    );

                setRequestCount(
                    userRequests.length
                );

            } catch (error) {

                console.log(
                    "Failed to load requests"
                );

            }


            /* ==========================
               GET MY SKILLS COUNT
            ========================== */

            try {

                const skillResponse =
                    await API.get("/skills");

                const userSkills =
                    skillResponse.data.filter(
                        (skill) =>
                            skill.ownerEmail === user.email
                    );

                setSkillCount(
                    userSkills.length
                );

            } catch (error) {

                console.log(
                    "Failed to load skills"
                );

            }

        };

        fetchDashboardData();

    }, [user?.email]);


    /* ==========================
       LOGOUT
    ========================== */

    const handleLogout = () => {

        localStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("adminLoggedIn");

        window.location.href = "/login";

    };


    if (!user) {
        return null;
    }


    return (

        <div className="dashboard-page">


            {/* =================================
                SIDEBAR
            ================================= */}

            <aside className="dashboard-sidebar">


                <div className="sidebar-logo">
                    SkillExchange
                </div>


                <div className="sidebar-title">
                    STUDENT PANEL
                </div>


                <nav className="sidebar-menu">


                    {/* DASHBOARD */}

                    <Link
                        to="/dashboard"
                        className="sidebar-link active"
                    >
                        <span className="sidebar-icon">
                            🏠
                        </span>

                        Dashboard
                    </Link>


                    {/* MY SKILLS */}

                    <Link
                        to="/my-skills"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            🛠️
                        </span>

                        My Skills
                    </Link>


                    {/* EXPLORE SKILLS */}

                    <Link
                        to="/explore-skills"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            🔎
                        </span>

                        Explore Skills
                    </Link>


                    {/* ADD SKILL */}

                    <Link
                        to="/add-skill"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            ➕
                        </span>

                        Add Skill
                    </Link>


                    {/* REQUESTS */}

                    <Link
                        to="/requests"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            🔄
                        </span>

                        My Requests
                    </Link>


                    {/* LEARNING */}

                    <Link
                        to="/learning"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            📚
                        </span>

                        My Learning
                    </Link>


                    {/* PROFILE */}

                    <Link
                        to="/profile"
                        className="sidebar-link"
                    >
                        <span className="sidebar-icon">
                            👤
                        </span>

                        My Profile
                    </Link>


                </nav>


                {/* =================================
                    SIDEBAR BOTTOM
                ================================= */}

                <div className="sidebar-bottom">


                    <Link
                        to="/"
                        className="website-link"
                    >
                        ← Back to Website
                    </Link>


                    <button
                        className="logout-button"
                        onClick={handleLogout}
                    >
                        🚪 Logout
                    </button>


                </div>


            </aside>


            {/* =================================
                MAIN CONTENT
            ================================= */}

            <main className="dashboard-main">


                {/* =================================
                    TOP AREA
                ================================= */}

                <div className="dashboard-top">


                    <div className="welcome-area">

                        <p className="dashboard-label">
                            STUDENT DASHBOARD
                        </p>


                        <h1>
                            Welcome back,{" "}
                            {user.name}
                        </h1>


                        <p>
                            Manage your skills, discover
                            new knowledge and connect
                            with fellow students.
                        </p>

                    </div>


                    {/* PROFILE */}

                    <div className="profile-mini">


                        <div className="profile-avatar">

                            {user.name
                                ? user.name
                                    .charAt(0)
                                    .toUpperCase()
                                : "U"}

                        </div>


                        <span>
                            {user.name}
                        </span>

                    </div>


                </div>


                {/* =================================
                    STAT CARDS
                ================================= */}

                <div className="dashboard-stats">


                    {/* MY SKILLS */}

                    <Link
                        to="/my-skills"
                        className="stat-card"
                    >

                        <div className="stat-icon">
                            🛠️
                        </div>

                        <h3>
                            {skillCount}
                        </h3>

                        <p>
                            My Skills
                        </p>

                    </Link>


                    {/* REQUESTS */}

                    <Link
                        to="/requests"
                        className="stat-card"
                    >

                        <div className="stat-icon">
                            🔄
                        </div>

                        <h3>
                            {requestCount}
                        </h3>

                        <p>
                            Exchange Requests
                        </p>

                    </Link>


                    {/* MEMBERSHIP */}

                    <div className="stat-card">

                        <div className="stat-icon">
                            ⭐
                        </div>

                        <h3 className="membership-status">
                            ACTIVE
                        </h3>

                        <p>
                            Student Account
                        </p>

                    </div>


                </div>


                {/* =================================
                    ACTION SECTION
                ================================= */}

                <section className="dashboard-actions">


                    <p className="dashboard-label">
                        GET STARTED
                    </p>


                    <h2>
                        What would you like to do?
                    </h2>


                    <p>
                        Choose an option to continue
                        exploring the Skill Exchange
                        Platform.
                    </p>


                    <div className="action-grid">


                        {/* MY SKILLS */}

                        <div className="action-card">


                            <span className="action-number">
                                01
                            </span>


                            <div className="action-icon">
                                🛠️
                            </div>


                            <h3>
                                My Skills
                            </h3>


                            <p>
                                View and manage the skills
                                you have shared with other
                                students.
                            </p>


                            <Link to="/my-skills">
                                View My Skills →
                            </Link>


                        </div>


                        {/* EXPLORE */}

                        <div className="action-card">


                            <span className="action-number">
                                02
                            </span>


                            <div className="action-icon">
                                🔎
                            </div>


                            <h3>
                                Explore Skills
                            </h3>


                            <p>
                                Discover skills shared by
                                other students and find
                                something new to learn.
                            </p>


                            <Link to="/explore-skills">
                                Explore Skills →
                            </Link>


                        </div>


                        {/* EXCHANGE */}

                        <div className="action-card">


                            <span className="action-number">
                                03
                            </span>


                            <div className="action-icon">
                                🔄
                            </div>


                            <h3>
                                Skill Exchange
                            </h3>


                            <p>
                                Connect with students and
                                exchange your knowledge
                                and skills.
                            </p>


                            <Link to="/requests">
                                Exchange →
                            </Link>


                        </div>


                    </div>


                </section>


            </main>


            {/* =================================
                SKILLEXCHANGE AI
            ================================= */}

            <SkillExchangeAI />


        </div>

    );
}

export default Dashboard;