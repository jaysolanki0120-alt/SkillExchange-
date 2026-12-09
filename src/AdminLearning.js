
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "./api";
import AdminSidebar from "./AdminSidebar";
import "./AdminLearning.css";

function AdminLearning() {
    const navigate = useNavigate();

    const [contents, setContents] = useState([]);
    const [skills, setSkills] = useState([]);
    const [studentNames, setStudentNames] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const adminLoggedIn =
            localStorage.getItem("adminLoggedIn");

        if (adminLoggedIn !== "true") {
            navigate("/admin-login");
            return;
        }

        loadContent();
    }, [navigate]);

    // LOAD LEARNING CONTENT AND STUDENT SKILLS
    const loadContent = async () => {
        try {
            setLoading(true);

            const [contentResponse, skillResponse] =
                await Promise.all([
                    API.get("/learning"),
                    API.get("/skills")
                ]);

            const allContents = contentResponse.data || [];
            const allSkills = skillResponse.data || [];

            setContents(allContents);
            setSkills(allSkills);

            // GET UNIQUE STUDENT EMAILS
            const studentEmails = [
                ...new Set(
                    allSkills
                        .map((skill) => skill.ownerEmail)
                        .filter(Boolean)
                        .map((email) => email.toLowerCase())
                )
            ];

            // GET STUDENT NAMES USING EXISTING PROFILE API
            const names = {};

            await Promise.all(
                studentEmails.map(async (email) => {
                    try {
                        const response = await API.get(
                            `/auth/profile/${encodeURIComponent(email)}`
                        );

                        names[email] =
                            response.data.name || email;

                    } catch (error) {
                        console.log(
                            "Unable to fetch student profile:",
                            email,
                            error
                        );

                        names[email] = email;
                    }
                })
            );

            setStudentNames(names);

        } catch (error) {
            console.log(
                "Error loading learning content:",
                error
            );
        } finally {
            setLoading(false);
        }
    };

    // FIND WHETHER THE CONTENT BELONGS TO A STUDENT SKILL
    const getStudentSkill = (content) => {
        return skills.find(
            (skill) =>
                skill.name?.trim().toLowerCase() ===
                content.skillName?.trim().toLowerCase()
        );
    };

    // GET STUDENT NAME
    const getStudentName = (skill) => {
        if (!skill?.ownerEmail) {
            return "Unknown User";
        }

        const email = skill.ownerEmail.toLowerCase();

        return studentNames[email] || skill.ownerEmail;
    };

    // DELETE ADMIN CONTENT
    const handleDelete = async (id) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this learning content?"
        );

        if (!confirmDelete) {
            return;
        }

        try {
            await API.delete(`/learning/${id}`);

            alert(
                "Learning content deleted successfully!"
            );

            loadContent();

        } catch (error) {
            console.log(
                "Error deleting learning content:",
                error
            );

            alert(
                error.response?.data?.message ||
                "Unable to delete learning content."
            );
        }
    };

    return (
        <div className="admin-learning-page">

            <AdminSidebar activePage="learning" />

            <main className="admin-learning-main">

                {/* HEADER */}

                <div className="admin-learning-header">

                    <div>
                        <p>ADMINISTRATION</p>

                        <h1>Learning Content</h1>

                        <span>
                            Manage learning resources available to students.
                        </span>
                    </div>

                    <button
                        className="admin-learning-add"
                        onClick={() =>
                            navigate("/admin-learning/add")
                        }
                    >
                        + Add Learning Content
                    </button>

                </div>

                {/* LOADING */}

                {loading && (
                    <div className="admin-learning-message">

                        <div>📚</div>

                        <h2>
                            Loading Learning Content
                        </h2>

                        <p>Please wait...</p>

                    </div>
                )}

                {/* EMPTY */}

                {!loading && contents.length === 0 && (
                    <div className="admin-learning-message">

                        <div>📚</div>

                        <h2>No Learning Content</h2>

                        <p>
                            Add your first learning resource.
                        </p>

                    </div>
                )}

                {/* CONTENT CARDS */}

                {!loading && contents.length > 0 && (
                    <div className="admin-learning-grid">

                        {contents.map((content) => {

                            const studentSkill =
                                getStudentSkill(content);

                            const addedByStudent =
                                Boolean(studentSkill);

                            return (
                                <div
                                    className="admin-learning-card"
                                    key={content._id}
                                >

                                    <div className="admin-learning-card-top">

                                        <div className="admin-learning-icon">
                                            📚
                                        </div>

                                        <span>
                                            {content.difficulty}
                                        </span>

                                    </div>

                                    <h2>
                                        {content.skillName}
                                    </h2>

                                    <p>
                                        {content.description}
                                    </p>

                                    {content.topics &&
                                        content.topics.length > 0 && (
                                        <div className="admin-learning-topics">

                                            {content.topics.map(
                                                (topic, index) => (
                                                    <span key={index}>
                                                        {topic}
                                                    </span>
                                                )
                                            )}

                                        </div>
                                    )}

                                    <div className="admin-learning-info">

                                        <span>
                                            🎥{" "}
                                            {content.videos
                                                ? content.videos.length
                                                : 0}
                                            {" "}Videos
                                        </span>

                                        <span>
                                            🔗{" "}
                                            {content.resources
                                                ? content.resources.length
                                                : 0}
                                            {" "}Resources
                                        </span>

                                    </div>

                                    {/* STUDENT-ADDED SKILL */}

                                    {addedByStudent ? (

                                        <div
                                            style={{
                                                marginTop: "16px",
                                                padding: "12px",
                                                background: "#EAF0FF",
                                                borderRadius: "8px",
                                                color: "#172033",
                                                fontSize: "14px"
                                            }}
                                        >
                                            <span
                                                style={{
                                                    display: "block",
                                                    color: "#667085",
                                                    marginBottom: "5px"
                                                }}
                                            >
                                                Added by
                                            </span>

                                            <strong>
                                                {getStudentName(studentSkill)}
                                            </strong>
                                        </div>

                                    ) : (

                                        /* ADMIN-ADDED CONTENT */

                                        <div className="admin-learning-actions">

                                            <button
                                                onClick={() =>
                                                    navigate(
                                                        `/admin-learning/edit/${content._id}`
                                                    )
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleDelete(content._id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    )}

                                </div>
                            );
                        })}

                    </div>
                )}

            </main>
        </div>
    );
}

export default AdminLearning;
